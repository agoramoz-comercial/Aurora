/**
 * AmbientField — the console stage light. Renders field.wgsl with WebGPU when
 * available, falls back to WebGL2 (field.glsl), then to the CSS gradient that
 * sits behind the canvas. Colours ease toward the active area's palette
 * (≈400 ms crossfade). Pauses when the tab is hidden; renders a single static
 * frame when motion or transparency is reduced. DPR capped at 1.5.
 */
import { useEffect, useRef, useState } from "react";
import wgsl from "./field.wgsl?raw";
import glslFrag from "./field.glsl?raw";

export type Rgb = [number, number, number];
export type Renderer = "webgpu" | "webgl2" | "css";

export interface FieldProps {
  /** Primary and secondary light colours, 0–1. */
  color: Rgb;
  color2: Rgb;
  /** Focus glow centre in viewport uv (0–1). */
  focus?: [number, number];
  /** 0 = flat stage, 1 = full light. */
  intensity?: number;
  /** Force a static frame (e.g. user preference). */
  still?: boolean;
  className?: string;
  onRenderer?: (r: Renderer) => void;
}

const VS_GLSL = `#version 300 es
out vec2 vUv;
void main() {
  vec2 p = vec2(gl_VertexID == 2 ? 3.0 : -1.0, gl_VertexID == 0 ? -3.0 : 1.0);
  vUv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5);
  gl_Position = vec4(p, 0.0, 1.0);
}`;

const prefersStill = () =>
  typeof window !== "undefined" &&
  (window.matchMedia("(prefers-reduced-motion: reduce)").matches ||
    window.matchMedia("(prefers-reduced-transparency: reduce)").matches ||
    document.documentElement.dataset.reduceMotion === "true");

interface Engine {
  draw: (u: Float32Array<ArrayBuffer>) => void;
  resize: (w: number, h: number) => void;
  destroy: () => void;
}

async function initWebGPU(canvas: HTMLCanvasElement): Promise<Engine | null> {
  const gpu = (navigator as Navigator & { gpu?: GPU }).gpu;
  if (!gpu) return null;
  const adapter = await gpu.requestAdapter({ powerPreference: "low-power" });
  if (!adapter) return null;
  const device = await adapter.requestDevice();
  const format = gpu.getPreferredCanvasFormat();
  const module = device.createShaderModule({ code: wgsl });
  const info = await module.getCompilationInfo();
  if (info.messages.some((m) => m.type === "error")) return null;
  const pipeline = device.createRenderPipeline({
    layout: "auto",
    vertex: { module, entryPoint: "vs" },
    fragment: { module, entryPoint: "fs", targets: [{ format }] },
    primitive: { topology: "triangle-list" },
  });
  // Ask for the context only once everything else succeeded, so a failure
  // leaves the canvas free for the WebGL2 fallback.
  const ctx = canvas.getContext("webgpu") as GPUCanvasContext | null;
  if (!ctx) return null;
  ctx.configure({ device, format, alphaMode: "opaque" });
  const ubo = device.createBuffer({
    size: 64,
    usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
  });
  const bind = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [{ binding: 0, resource: { buffer: ubo } }],
  });
  return {
    draw(u) {
      device.queue.writeBuffer(ubo, 0, u);
      const enc = device.createCommandEncoder();
      const pass = enc.beginRenderPass({
        colorAttachments: [
          {
            view: ctx.getCurrentTexture().createView(),
            loadOp: "clear",
            storeOp: "store",
            clearValue: { r: 0, g: 0, b: 0, a: 1 },
          },
        ],
      });
      pass.setPipeline(pipeline);
      pass.setBindGroup(0, bind);
      pass.draw(3);
      pass.end();
      device.queue.submit([enc.finish()]);
    },
    resize() {
      /* the swap chain follows canvas.width/height */
    },
    destroy() {
      ubo.destroy();
      device.destroy();
    },
  };
}

function initWebGL2(canvas: HTMLCanvasElement): Engine | null {
  const gl = canvas.getContext("webgl2", { antialias: false, premultipliedAlpha: false });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null;
  };
  const vs = sh(gl.VERTEX_SHADER, VS_GLSL);
  const fs = sh(gl.FRAGMENT_SHADER, glslFrag);
  if (!vs || !fs) return null;
  const prog = gl.createProgram()!;
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  const loc = ["uA", "uF", "uC1", "uC2"].map((n) => gl.getUniformLocation(prog, n));
  const vao = gl.createVertexArray();
  return {
    draw(u) {
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      loc.forEach((l, i) => gl.uniform4fv(l, u.subarray(i * 4, i * 4 + 4)));
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    resize(w, h) {
      gl.viewport(0, 0, w, h);
    },
    destroy() {
      gl.deleteProgram(prog);
    },
  };
}

export function AmbientField({
  color,
  color2,
  focus = [0.7, 0.3],
  intensity = 1,
  still,
  className,
  onRenderer,
}: FieldProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const target = useRef({ color, color2, focus, intensity });
  const [renderer, setRenderer] = useState<Renderer>("css");
  /** Redraws once when the field is frozen (still / slow) and the palette changes. */
  const kick = useRef<() => void>(() => undefined);
  target.current = { color, color2, focus, intensity };
  useEffect(() => kick.current(), [color, color2, focus, intensity]);

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    let engine: Engine | null = null;
    let raf = 0;
    let alive = true;
    const isStill = still || prefersStill();
    const cur = {
      c1: [...color] as Rgb,
      c2: [...color2] as Rgb,
      f: [...focus] as [number, number],
      k: intensity,
    };
    const u = new Float32Array(new ArrayBuffer(64));
    const t0 = performance.now();
    let last = t0;

    // Adaptive quality: internal resolution steps down when frames are slow
    // (> ~25 ms on average); at the floor the field freezes on a still frame.
    let scale = 1;
    let slow = false;
    let ema = 16;
    let frames = 0;
    const size = () => {
      const dpr = Math.min(1.5, window.devicePixelRatio || 1) * scale;
      const w = Math.max(1, Math.round(el.clientWidth * dpr));
      const h = Math.max(1, Math.round(el.clientHeight * dpr));
      if (el.width !== w || el.height !== h) {
        el.width = w;
        el.height = h;
        engine?.resize(w, h);
      }
    };
    const frame = (now: number) => {
      if (!alive || !engine) return;
      const dt = Math.min(0.1, (now - last) / 1000);
      ema = ema * 0.9 + (now - last) * 0.1;
      last = now;
      if (!isStill && ++frames % 20 === 0 && ema > 25) {
        if (scale > 0.5) scale = 0.5;
        else slow = true;
      }
      // Exponential ease ≈ 400 ms to the target palette.
      const e = isStill || slow ? 1 : 1 - Math.exp(-dt / 0.13);
      const tg = target.current;
      for (let i = 0; i < 3; i++) {
        cur.c1[i]! += (tg.color[i]! - cur.c1[i]!) * e;
        cur.c2[i]! += (tg.color2[i]! - cur.c2[i]!) * e;
      }
      cur.f[0] += (tg.focus[0] - cur.f[0]) * e;
      cur.f[1] += (tg.focus[1] - cur.f[1]) * e;
      cur.k += (tg.intensity - cur.k) * e;
      size();
      u.set([
        isStill ? 12 : (now - t0) / 1000,
        el.width / el.height,
        cur.k,
        0,
        cur.f[0],
        cur.f[1],
        0,
        0,
        ...cur.c1,
        1,
        ...cur.c2,
        1,
      ]);
      engine.draw(u);
      if (!isStill && !slow && !document.hidden) raf = requestAnimationFrame(frame);
      else if (slow) el.dataset.quality = "still";
    };
    const onVis = () => {
      if (!document.hidden && !isStill && !slow && engine) {
        cancelAnimationFrame(raf);
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const ro = new ResizeObserver(() => {
      size();
      if (isStill && engine) frame(performance.now());
    });

    (async () => {
      // ?field=webgl2|css forces a fallback (QA and comparison).
      const force = new URLSearchParams(window.location.search).get("field");
      try {
        engine = force ? null : await initWebGPU(el);
      } catch {
        engine = null;
      }
      let r: Renderer = engine ? "webgpu" : "css";
      if (!engine && force !== "css") {
        engine = initWebGL2(el);
        if (engine) r = "webgl2";
      }
      if (!alive) return engine?.destroy();
      setRenderer(r);
      onRenderer?.(r);
      if (!engine) return;
      size();
      kick.current = () => {
        if ((isStill || slow) && engine) frame(performance.now());
      };
      ro.observe(el);
      document.addEventListener("visibilitychange", onVis);
      raf = requestAnimationFrame(frame);
    })();

    return () => {
      alive = false;
      kick.current = () => undefined;
      cancelAnimationFrame(raf);
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      engine?.destroy();
    };
    // Re-init only when the still preference flips; colours flow through `target`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [still]);

  const css = `radial-gradient(1100px 620px at ${focus[0] * 100}% ${focus[1] * 100}%, rgba(${color.map((c) => Math.round(c * 255)).join(",")}, .30), transparent 62%), radial-gradient(900px 560px at 0% 100%, rgba(${color2.map((c) => Math.round(c * 255)).join(",")}, .16), transparent 60%), linear-gradient(180deg,#0a0f1c,#05070d)`;
  return (
    <div
      aria-hidden
      className={className}
      data-renderer={renderer}
      style={{ position: "absolute", inset: 0, background: css, transition: "background 400ms" }}
    >
      <canvas
        ref={canvas}
        style={{ width: "100%", height: "100%", display: renderer === "css" ? "none" : "block" }}
      />
    </div>
  );
}
