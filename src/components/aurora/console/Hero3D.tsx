/**
 * Hero3D — three.js / react-three-fiber allocation ring for the N1 stage.
 * Each segment is a torus arc sized by weight; the focused segment lifts and
 * glows. Slow idle rotation (off with reduced motion: frameloop "demand").
 * Loaded lazily; callers render an SVG fallback when WebGL is unavailable.
 */
import { useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import type { Group } from "three";

export interface RingSlice {
  id: string;
  label: string;
  weight: number;
  color: string;
}

function Ring({ slices, focus, still }: { slices: RingSlice[]; focus?: string; still: boolean }) {
  const group = useRef<Group>(null);
  const total = slices.reduce((a, s) => a + s.weight, 0) || 1;
  const gap = 0.035;
  const arcs = useMemo(() => {
    let start = 0;
    return slices.map((s) => {
      const len = (s.weight / total) * Math.PI * 2;
      const a = { ...s, start: start + gap / 2, len: Math.max(0.02, len - gap) };
      start += len;
      return a;
    });
  }, [slices, total]);
  useFrame((_, dt) => {
    if (!group.current || still) return;
    group.current.rotation.z += dt * 0.08;
  });
  return (
    <group rotation={[-1.05, 0, 0.3]}>
      <group ref={group}>
        {arcs.map((a) => {
          const on = a.id === focus;
          return (
            <mesh
              key={a.id}
              rotation={[0, 0, a.start]}
              position={[0, 0, on ? 0.18 : 0]}
              scale={on ? 1.04 : 1}
            >
              <torusGeometry args={[1.55, on ? 0.2 : 0.16, 32, 96, a.len]} />
              <meshStandardMaterial
                color={a.color}
                emissive={a.color}
                emissiveIntensity={on ? 0.75 : 0.28}
                metalness={0.35}
                roughness={0.32}
              />
            </mesh>
          );
        })}
        <mesh>
          <torusGeometry args={[1.55, 0.012, 8, 160]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.16} />
        </mesh>
      </group>
    </group>
  );
}

export default function Hero3D({
  slices,
  focus,
  still = false,
  accent = "#5b8cff",
}: {
  slices: RingSlice[];
  focus?: string;
  still?: boolean;
  accent?: string;
}) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={still ? "demand" : "always"}
      camera={{ position: [0, 0, 5.2], fov: 38 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ background: "transparent" }}
      aria-hidden
    >
      <ambientLight intensity={0.35} />
      <pointLight position={[3, 3, 4]} intensity={40} color="#ffffff" />
      <pointLight position={[-3, -2, 2]} intensity={25} color={accent} />
      <Ring slices={slices} focus={focus} still={still} />
    </Canvas>
  );
}
