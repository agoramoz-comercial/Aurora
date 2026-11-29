// Aurora Console — ambient light field (WebGPU / WGSL).
// Soft light ribbons over a dark stage, a glow that follows the focused card,
// slow haze and a vignette. Colours come from the active area and mode.
struct Uniforms {
  a: vec4f,  // x: time (s), y: aspect, z: intensity, w: unused
  f: vec4f,  // xy: focus point in uv (0..1)
  c1: vec4f, // primary area colour (linear-ish rgb)
  c2: vec4f, // secondary colour
};
@group(0) @binding(0) var<uniform> u: Uniforms;

struct VsOut {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f,
};

@vertex
fn vs(@builtin(vertex_index) i: u32) -> VsOut {
  var p = array<vec2f, 3>(vec2f(-1.0, -3.0), vec2f(-1.0, 1.0), vec2f(3.0, 1.0));
  var o: VsOut;
  o.pos = vec4f(p[i], 0.0, 1.0);
  o.uv = vec2f(p[i].x * 0.5 + 0.5, 0.5 - p[i].y * 0.5);
  return o;
}

fn hash(p: vec2f) -> f32 {
  return fract(sin(dot(p, vec2f(127.1, 311.7))) * 43758.5453);
}

fn vnoise(p: vec2f) -> f32 {
  let i = floor(p);
  let f = fract(p);
  let w = f * f * (3.0 - 2.0 * f);
  let a = mix(hash(i), hash(i + vec2f(1.0, 0.0)), w.x);
  let b = mix(hash(i + vec2f(0.0, 1.0)), hash(i + vec2f(1.0, 1.0)), w.x);
  return mix(a, b, w.y);
}

fn fbm(p0: vec2f) -> f32 {
  var p = p0;
  var s = 0.0;
  var amp = 0.5;
  for (var n = 0; n < 4; n++) {
    s += amp * vnoise(p);
    p = p * 2.03 + vec2f(1.7, 9.2);
    amp *= 0.5;
  }
  return s;
}

@fragment
fn fs(v: VsOut) -> @location(0) vec4f {
  let t = u.a.x;
  let asp = u.a.y;
  let k = u.a.z;
  var q = v.uv;
  q.x *= asp;

  let base = mix(vec3f(0.024, 0.034, 0.066), vec3f(0.016, 0.022, 0.042), v.uv.y);
  var col = base;

  // Three light ribbons, slow and offset in phase.
  for (var j = 0; j < 3; j++) {
    let fj = f32(j);
    let y = 0.64 + 0.07 * fj
      + 0.055 * sin(q.x * 1.5 + t * 0.13 * (1.0 + fj * 0.35) + fj * 2.1)
      + 0.05 * (fbm(vec2f(q.x * 1.1 + t * 0.045, fj * 3.1)) - 0.5);
    let d = abs(v.uv.y - y);
    let band = exp(-d * d * 900.0 / (1.0 + fj * 1.6)) * (0.34 - fj * 0.08) + exp(-d * d * 55.0) * 0.07;
    col += mix(u.c1.rgb, u.c2.rgb, fj * 0.5) * band;
  }

  // Glow behind the focused element.
  var fp = u.f.xy;
  fp.x *= asp;
  let dd = distance(q, fp);
  col += u.c1.rgb * exp(-dd * dd * 3.0) * 0.24;

  // Drifting haze.
  col += u.c2.rgb * (fbm(q * 1.4 + vec2f(t * 0.02, -t * 0.015)) - 0.45) * 0.09;

  // Vignette and a touch of grain (avoids gradient banding).
  let vig = smoothstep(1.25, 0.32, distance(v.uv, vec2f(0.5, 0.42)));
  col *= mix(0.5, 1.0, vig);
  col += (hash(v.uv * vec2f(1920.0, 1080.0) + vec2f(t, t)) - 0.5) * 0.012;

  return vec4f(mix(base, col, k), 1.0);
}
