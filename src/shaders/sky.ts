/**
 * 天空穹顶着色器
 * 黄昏渐变（地平线暖橙 → 中层粉紫 → 天顶深青）
 * + 太阳光晕 + 高空星野（随时间微闪）
 */

export const skyVertex = /* glsl */ `
varying vec3 vDir;
void main() {
  vDir = (modelMatrix * vec4(position,1.0)).xyz - cameraPosition;
  vec4 pos = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  gl_Position = pos.xyww; // 深度推到最远，始终作为背景
}
`

export const skyFragment = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
uniform vec3 uHorizonColor;
uniform vec3 uMidColor;
uniform vec3 uPinkColor;
uniform vec3 uZenithColor;
uniform vec3 uSunColor;
uniform float uStarIntensity;

varying vec3 vDir;

float hash3(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.1, 0.2, 0.3));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

void main() {
  vec3 d = normalize(vDir);
  float h = clamp(d.y, -0.05, 1.0);

  // 三段渐变
  vec3 col = mix(uHorizonColor, uPinkColor, smoothstep(0.0, 0.14, h));
  col = mix(col, uMidColor, smoothstep(0.12, 0.4, h));
  col = mix(col, uZenithColor, smoothstep(0.35, 0.85, h));

  // 太阳：内盘 + 大范围光晕
  float sunD = max(dot(d, normalize(uSunDir)), 0.0);
  float disk = smoothstep(cos(.026), cos(.023), sunD);
  col += uSunColor * pow(sunD, 220.0) * .4;
  col += uSunColor * pow(sunD, 24.0) * .14;
  col = mix(col, uSunColor * 1.65, disk);

  // 星野：只在高空、远离太阳处出现
  float starMask = smoothstep(0.28, 0.7, h) * uStarIntensity;
  vec3 cell = floor(d * 140.0);
  float star = step(0.9975, hash3(cell));
  float twinkle = 0.6 + 0.4 * sin(uTime * 2.2 + hash3(cell + 1.0) * 40.0);
  col += vec3(0.9, 0.95, 1.0) * star * twinkle * starMask * (1.0 - pow(sunD, 3.0));

  // 地平线以下压暗，与海面相接
  col = mix(col, uHorizonColor * 0.8, 1.0 - smoothstep(-0.05, 0.0, d.y));

  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
