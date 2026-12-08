/**
 * 海面着色器
 * 顶点：多组正弦波叠加位移 + 解析法线
 * 片元：深水色 ↔ 天空色的菲涅尔混合、太阳高光、岸线泡沫
 */

export const oceanVertex = /* glsl */ `
uniform float uTime;
uniform float uWaveAmp;
uniform vec3 uBoatCenter;

varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vElevation;

// 叠加三组不同频率/方向的波
float waveHeight(vec2 p, float t) {
  float h = 0.0;
  h += sin(p.x * 0.22 + t * 0.9) * 0.42;
  h += sin((p.x * 0.6 + p.y * 0.5) * 0.35 + t * 1.25) * 0.24;
  h += sin(p.y * 0.85 - t * 1.6) * 0.12;
  h += sin((p.x - p.y) * 1.7 + t * 2.2) * 0.05;
  float harbor = mix(.16, 1.0, smoothstep(3.0, 8.0, distance(p, uBoatCenter.xz)));
  return h * uWaveAmp * harbor;
}

void main() {
  vec3 pos = position;
  vec4 world = modelMatrix * vec4(pos, 1.0);
  vec2 p = world.xz;
  float t = uTime;

  float h = waveHeight(p, t);
  world.y += h;
  vElevation = h;

  // 数值法线：对高度场采样求梯度
  float e = 0.6;
  float hx = waveHeight(p + vec2(e, 0.0), t) - h;
  float hz = waveHeight(p + vec2(0.0, e), t) - h;
  vNormal = normalize(vec3(-hx / e, 1.0, -hz / e));

  vWorldPos = world.xyz;
  gl_Position = projectionMatrix * viewMatrix * world;
}
`

export const oceanFragment = /* glsl */ `
uniform float uTime;
uniform vec3 uSunDir;
uniform mat4 uBoatInverse;
uniform vec3 uDeepColor;
uniform vec3 uShallowColor;
uniform vec3 uHorizonColor;
uniform vec3 uZenithColor;
uniform vec3 uFoamColor;
uniform float uIslandRadius;

varying vec3 vWorldPos;
varying vec3 vNormal;
varying float vElevation;

// 低成本二维噪声（岸线泡沫用）
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), u.x),
             mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x), u.y);
}

void main() {
  // Remove water only inside the moving hull cross-section, not a circular hole.
  vec3 boat = (uBoatInverse * vec4(vWorldPos, 1.0)).xyz;
  float bt = boat.x / 4.1 + .5;
  if (bt >= 0.0 && bt <= 1.0) {
    float sheer = .12 + .25 * pow(abs(bt - .5) * 2.0, 3.0);
    float width = .08 + .87 * pow(max(0.0, sin(3.14159265 * bt)), .68);
    float q = clamp((sheer - boat.y) / (.57 + sheer), 0.0, 1.0);
    float sectionWidth = width * sqrt(max(0.0, 1.0 - q*q));
    if (boat.y >= -.57 && boat.y <= sheer + .08 && abs(boat.z) < sectionWidth) discard;
  }
  vec3 viewDir = normalize(cameraPosition - vWorldPos);
  vec3 n = normalize(vNormal);

  // 菲涅尔：视线越平，反射越多
  float fresnel = pow(1.0 - max(dot(viewDir, n), 0.0), 3.0);
  fresnel = mix(0.08, 1.0, fresnel);

  // 水体基色：波峰更浅
  float crest = smoothstep(-0.3, 0.55, vElevation);
  vec3 water = mix(uDeepColor, uShallowColor, crest * .45);

  // 反射的天空色：反射向量越接近地平线越暖
  vec3 refl = reflect(-viewDir, n);
  float horizonness = 1.0 - clamp(refl.y, 0.0, 1.0);
  vec3 rose = mix(uZenithColor, vec3(.68,.36,.53), smoothstep(.25,.8,horizonness));
  vec3 skyRef = mix(rose, uHorizonColor, pow(horizonness, 4.0));

  vec3 col = mix(water, skyRef, fresnel * .68);

  // 太阳高光带
  vec3 sunRef = reflect(-uSunDir, n);
  float spec = pow(max(dot(viewDir, sunRef), 0.0), 220.0);
  float glitter = pow(max(dot(viewDir, sunRef), 0.0), 24.0) * 0.25;
  col += (spec * .9 + glitter * .7) * vec3(1.0,.57,.28);
  // A soft, broken sunset ribbon follows the actual reflected sun direction.
  float sunAzimuth = pow(max(dot(normalize(vWorldPos.xz-cameraPosition.xz), normalize(uSunDir.xz)),0.0), 90.0);
  float ripples = .4 + .6 * smoothstep(.25,.8,noise(vec2(vWorldPos.x*.7,vWorldPos.z*2.3-uTime*.45)));
  col += sunAzimuth * fresnel * ripples * vec3(.32,.15,.07);

  // Shallow turquoise shelf follows the same coastline as the terrain.
  float angle = atan(vWorldPos.z, vWorldPos.x);
  float wobble = 1.0 + .055*sin(angle*3.0+.6) + .035*sin(angle*7.0+2.1) + .018*sin(angle*11.0);
  float coastDistance = length(vWorldPos.xz) / wobble;
  col = mix(col, uShallowColor, (1.0-smoothstep(13.0,23.0,coastDistance))*.48);
  // 岸线泡沫环
  float r = length(vWorldPos.xz);
  float shore = (uIslandRadius + .8 + sin(uTime*.6)*.16) * wobble;
  float band = 1.0 - smoothstep(0.0, 2.6, abs(r - shore - sin(uTime*.65)*.3));
  float foamN = noise(vWorldPos.xz * 1.8 + uTime * 0.35);
  float foam = band * smoothstep(0.45, 0.75, foamN + band * 0.25);
  // 远处碎浪（细碎的闪光点，而非大块斑）
  float sparkle = smoothstep(0.86, 0.97, noise(vWorldPos.xz * 1.4 + uTime * 0.1)) * 0.06;
  col = mix(col, uFoamColor, step(0.48, foam) * 0.65 + sparkle);

  float distanceHaze = smoothstep(70.0,225.0,length(vWorldPos.xz-cameraPosition.xz));
  col = mix(col, uHorizonColor*.92, distanceHaze*.68);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}
`
