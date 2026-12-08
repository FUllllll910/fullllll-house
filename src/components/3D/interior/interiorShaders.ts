/** 屋内着色器：挂画、电视雪花屏、形变粒子 */

const noiseUtils = /* glsl */ `
float ihash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float inoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(ihash(i), ihash(i + vec2(1.0, 0.0)), u.x),
             mix(ihash(i + vec2(0.0, 1.0)), ihash(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * inoise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}
`

export const paintVertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}
`

/** 挂画 A：日落之海 —— 暖橙与深青的流动渐变 */
export const paintSeaFragment = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
${noiseUtils}
void main() {
  vec2 p = vUv * 3.0;
  float n = fbm(p + vec2(uTime * 0.06, uTime * 0.02));
  float n2 = fbm(p * 1.7 - vec2(uTime * 0.04, 0.0));
  vec3 teal = vec3(0.07, 0.35, 0.42);
  vec3 orange = vec3(1.0, 0.55, 0.28);
  vec3 pink = vec3(0.85, 0.42, 0.55);
  vec3 col = mix(teal, orange, smoothstep(0.25, 0.8, n));
  col = mix(col, pink, smoothstep(0.55, 0.95, n2) * 0.45);
  col += vec3(1.0, 0.85, 0.6) * pow(smoothstep(0.6, 0.95, n), 3.0) * 0.5;
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

/** 挂画 B：声波 —— 流动条纹 */
export const paintWaveFragment = /* glsl */ `
uniform float uTime;
varying vec2 vUv;
${noiseUtils}
void main() {
  vec2 p = vUv;
  float warp = fbm(p * 2.5 + uTime * 0.05) * 1.6;
  float band = sin((p.y + warp * 0.22) * 26.0 + uTime * 0.4);
  float t = smoothstep(-1.0, 1.0, band);
  vec3 deep = vec3(0.10, 0.16, 0.32);
  vec3 glow = vec3(1.0, 0.70, 0.40);
  vec3 cyan = vec3(0.17, 0.79, 1.0);
  vec3 col = mix(deep, glow, t);
  col = mix(col, cyan, smoothstep(0.7, 1.0, p.x) * 0.35);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

/** 电视雪花屏：uProgress 越大噪点越密（导览结尾揭示） */
export const tvNoiseFragment = /* glsl */ `
uniform float uTime;
uniform float uProgress;
varying vec2 vUv;
void main() {
  float e = fract(uTime * 0.35);
  vec2 coord = vUv * e * 90.0;
  float n = fract(sin(dot(coord, vec2(12.9898, 78.233))) * 43758.5453);
  n = step(1.0 - uProgress * 0.85, n);
  vec3 col = vec3(n) * 0.85 + vec3(0.02, 0.03, 0.05);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`

/** 形变粒子：position → aPositionTarget 交错过渡 */
export const morphVertex = /* glsl */ `
uniform float uProgress;
uniform float uSize;
attribute vec3 aPositionTarget;
varying float vMix;
${noiseUtils}
void main() {
  float n = inoise(position.xy * 3.0 + position.z);
  float delay = n * 0.4;
  float p = smoothstep(delay, delay + 0.6, uProgress);
  vec3 pos = mix(position, aPositionTarget, p);
  vMix = n;
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * 320.0 / -mv.z;
}
`

export const morphFragment = /* glsl */ `
uniform vec3 uColorA;
uniform vec3 uColorB;
varying float vMix;
void main() {
  float d = length(gl_PointCoord - 0.5);
  if (d > 0.5) discard;
  float alpha = smoothstep(0.5, 0.15, d);
  vec3 col = mix(uColorA, uColorB, vMix);
  gl_FragColor = vec4(col, alpha);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
