#version 300 es
// Aurora Console — ambient light field, WebGL2 fallback (same maths as field.wgsl).
precision highp float;
uniform vec4 uA;  // time, aspect, intensity, -
uniform vec4 uF;  // focus uv
uniform vec4 uC1;
uniform vec4 uC2;
in vec2 vUv;
out vec4 outColor;

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float vnoise(vec2 p) {
  vec2 i = floor(p); vec2 f = fract(p); vec2 w = f * f * (3.0 - 2.0 * f);
  float a = mix(hash(i), hash(i + vec2(1.0, 0.0)), w.x);
  float b = mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), w.x);
  return mix(a, b, w.y);
}
float fbm(vec2 p) {
  float s = 0.0; float amp = 0.5;
  for (int n = 0; n < 4; n++) { s += amp * vnoise(p); p = p * 2.03 + vec2(1.7, 9.2); amp *= 0.5; }
  return s;
}
void main() {
  float t = uA.x; float asp = uA.y; float k = uA.z;
  vec2 q = vUv; q.x *= asp;
  vec3 base = mix(vec3(0.024, 0.034, 0.066), vec3(0.016, 0.022, 0.042), vUv.y);
  vec3 col = base;
  for (int j = 0; j < 3; j++) {
    float fj = float(j);
    float y = 0.64 + 0.07 * fj
      + 0.055 * sin(q.x * 1.5 + t * 0.13 * (1.0 + fj * 0.35) + fj * 2.1)
      + 0.05 * (fbm(vec2(q.x * 1.1 + t * 0.045, fj * 3.1)) - 0.5);
    float d = abs(vUv.y - y);
    float band = exp(-d * d * 900.0 / (1.0 + fj * 1.6)) * (0.34 - fj * 0.08) + exp(-d * d * 55.0) * 0.07;
    col += mix(uC1.rgb, uC2.rgb, fj * 0.5) * band;
  }
  vec2 fp = uF.xy; fp.x *= asp;
  float dd = distance(q, fp);
  col += uC1.rgb * exp(-dd * dd * 3.0) * 0.24;
  col += uC2.rgb * (fbm(q * 1.4 + vec2(t * 0.02, -t * 0.015)) - 0.45) * 0.09;
  float vig = smoothstep(1.25, 0.32, distance(vUv, vec2(0.5, 0.42)));
  col *= mix(0.5, 1.0, vig);
  col += (hash(vUv * vec2(1920.0, 1080.0) + vec2(t)) - 0.5) * 0.012;
  outColor = vec4(mix(base, col, k), 1.0);
}
