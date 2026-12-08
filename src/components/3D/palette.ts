import * as THREE from 'three'

/** 全场统一调色板：黄昏海面 */
export const palette = {
  horizon: new THREE.Color('#ffb68b'), // 地平线暖橙
  pink: new THREE.Color('#eeb2ca'),
  mid: new THREE.Color('#c398d4'), // 中层粉紫
  zenith: new THREE.Color('#7189bb'), // 天顶深青
  sun: new THREE.Color('#ffd4a0'), // 太阳
  deepWater: new THREE.Color('#527fa8'),
  shallowWater: new THREE.Color('#89b9ce'),
  foam: new THREE.Color('#f0f7df'),
  lantern: new THREE.Color('#e5cb9a'),
  windowGlow: new THREE.Color('#f2dfb6'),
  fire: new THREE.Color('#eeb6bd'),
  sand: new THREE.Color('#dfcdb9'),
  grass: new THREE.Color('#91bda5'),
  rock: new THREE.Color('#a99cb6'),
  wall: new THREE.Color('#a7cbbd'), // 屋身深青
  trim: new THREE.Color('#f0e9dd'), // 奶油木饰
  roof: new THREE.Color('#a18bbd'), // 赤陶屋顶
  wood: new THREE.Color('#c3a9a2'),
  woodDark: new THREE.Color('#796785'),
}

/** 太阳方向（单位向量，低垂于海平面） */
export const SUN_DIR = new THREE.Vector3(.08, .06, 1).normalize()

/** 海平面高度 */
export const SEA_LEVEL = -0.6
/** 小岛岸线半径（泡沫环参考） */
export const ISLAND_RADIUS = 12.6
