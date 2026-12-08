import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { palette } from './palette'
import { ANCHORS } from './Props'
import { useStore } from '@/hooks/useStore'

/** 固定种子：粒子布局可复现，避免每次刷新随机跳动 */
function seededRandom(seed: number) {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** 共享的圆形柔和粒子贴图（避免 PointsMaterial 默认的方点） */
let _dotTexture: THREE.CanvasTexture | null = null
function dotTexture() {
  if (_dotTexture) return _dotTexture
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30)
  g.addColorStop(0, 'rgba(255,255,255,1)')
  g.addColorStop(0.4, 'rgba(255,255,255,0.7)')
  g.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 64, 64)
  _dotTexture = new THREE.CanvasTexture(c)
  return _dotTexture
}

/** 萤火虫：环岛漂浮的暖光粒子 */
function Fireflies({ count = 46 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null)
  const reduceMotion = useStore((s) => s.reduceMotion)

  const { positions, seeds } = useMemo(() => {
    const random = seededRandom(910)
    const positions = new Float32Array(count * 3)
    const seeds = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const a = random() * Math.PI * 2
      const r = 3 + random() * 9.5
      positions[i * 3] = Math.cos(a) * r
      positions[i * 3 + 1] = 2 + random() * 4.5
      positions[i * 3 + 2] = Math.sin(a) * r
      seeds[i * 3] = random() * Math.PI * 2 // 相位
      seeds[i * 3 + 1] = 0.3 + random() * 0.7 // 速度
      seeds[i * 3 + 2] = 0.4 + random() * 1.2 // 振幅
    }
    return { positions, seeds }
  }, [count])

  useFrame(({ clock }) => {
    if (!ref.current || reduceMotion) return
    const t = clock.elapsedTime
    const pos = ref.current.geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < count; i++) {
      const ph = seeds[i * 3]
      const sp = seeds[i * 3 + 1]
      const am = seeds[i * 3 + 2]
      pos.setX(i, positions[i * 3] + Math.sin(t * sp + ph) * 0.12 * am)
      pos.setY(i, positions[i * 3 + 1] + Math.sin(t * sp * 1.4 + ph) * 0.5)
      pos.setZ(i, positions[i * 3 + 2] + Math.cos(t * sp * 0.8 + ph) * 0.12 * am)
    }
    pos.needsUpdate = true
    const mat = ref.current.material as THREE.PointsMaterial
    mat.opacity = 0.65 + Math.sin(t * 1.8) * 0.25
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.16}
        map={dotTexture()}
        color="#ffe9a8"
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  )
}

/** 篝火火星：上升消散的余烬 */
function Embers({ count = 22 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null)
  const reduceMotion = useStore((s) => s.reduceMotion)
  const base = ANCHORS.campfire
  const random = useMemo(() => seededRandom(2026), [])

  const { positions, seeds } = useMemo(() => {
    const positions = new Float32Array(count * 3)
    const seeds = new Float32Array(count * 2)
    for (let i = 0; i < count; i++) {
      positions[i * 3] = base.x + (random() - 0.5) * 0.5
      positions[i * 3 + 1] = 2 + random() * 2.5
      positions[i * 3 + 2] = base.z + (random() - 0.5) * 0.5
      seeds[i * 2] = 0.4 + random() * 0.8 // 上升速度
      seeds[i * 2 + 1] = random() * Math.PI * 2
    }
    return { positions, seeds }
  }, [count, base, random])

  useFrame((_, delta) => {
    if (!ref.current || reduceMotion) return
    const pos = ref.current.geometry.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < count; i++) {
      let y = pos.getY(i) + seeds[i * 2] * delta
      if (y > 6.5) {
        y = 2
        pos.setX(i, base.x + (random() - 0.5) * 0.5)
        pos.setZ(i, base.z + (random() - 0.5) * 0.5)
      }
      pos.setY(i, y)
      pos.setX(i, pos.getX(i) + Math.sin(y * 3 + seeds[i * 2 + 1]) * 0.004)
    }
    pos.needsUpdate = true
  })

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.11}
        map={dotTexture()}
        color={palette.fire}
        transparent
        opacity={0.9}
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}

export function Particles() {
  const isMobile = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches,
    [],
  )
  return (
    <group>
      <Fireflies count={isMobile ? 24 : 46} />
      <Embers count={isMobile ? 12 : 22} />
    </group>
  )
}
