import { CAMPFIRE } from '@/data/gardenLayout'
import { CraftedDock, CraftedBoat } from './CraftMarine'
export { DOCK_START, DOCK_END } from './marinaLayout'
import { groundHeight } from './terrain'
import { useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { palette } from './palette'
import { useStore } from '@/hooks/useStore'

/** 木栈道起点（岸边）与终点（伸入海面的平台） */
/** 各互动热点的世界坐标锚点 */
export const ANCHORS = {
  boat: new THREE.Vector3(15.2, 1.0, 9.4),
  campfire: new THREE.Vector3(CAMPFIRE[0], CAMPFIRE[1]+1.4, CAMPFIRE[2]),
  mailbox: new THREE.Vector3(3.5, 3.1, 5.0),
  door: new THREE.Vector3(.36, 3.33, 1.43),
} as const

/* ────────────────────────── 木栈道 ────────────────────────── */

/* ────────────────────────── 小船 ────────────────────────── */

/* ────────────────────────── 篝火（技能热点） ────────────────────────── */

function Campfire() {
  const fireRef = useRef<THREE.Group>(null)
  const lightRef = useRef<THREE.PointLight>(null)
  const reduceMotion = useStore((s) => s.reduceMotion)
  const base = ANCHORS.campfire

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    if (fireRef.current && !reduceMotion) {
      const f = 1 + Math.sin(t * 11) * 0.1 + Math.sin(t * 23 + 1) * 0.06
      fireRef.current.scale.set(f, 1 + Math.sin(t * 17) * 0.16, f)
    }
    if (lightRef.current) {
      lightRef.current.intensity = reduceMotion ? 9 : 9 + Math.sin(t * 13) * 2.2 + Math.sin(t * 29) * 1.2
    }
  })

  return (
    <group position={[base.x, groundHeight(base.x,base.z)+.1, base.z]}>
      {/* 石圈 */}
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2
        return (
          <mesh key={i} position={[Math.cos(a) * 0.95, 0.02, Math.sin(a) * 0.95]} castShadow>
            <dodecahedronGeometry args={[0.24, 0]} />
            <celMaterial color={palette.rock} roughness={0.95} flatShading />
          </mesh>
        )
      })}
      {/* 柴堆 */}
      {[0, 1, 2, 3].map((i) => {
        const a = (i / 4) * Math.PI * 2 + 0.4
        return (
          <mesh
            key={i}
            position={[Math.cos(a) * 0.22, 0.18, Math.sin(a) * 0.22]}
            rotation={[Math.cos(a) * 0.5, a, Math.sin(a) * 0.5]}
            castShadow
          >
            <cylinderGeometry args={[0.09, 0.11, 1.1, 6]} />
            <celMaterial color={palette.woodDark} roughness={1} />
          </mesh>
        )
      })}
      {/* 火焰（双层锥体） */}
      <group ref={fireRef} position={[0, 0.32, 0]}>
        <mesh position={[0, 0.42, 0]}>
          <coneGeometry args={[0.42, 1.1, 7]} />
          <celMaterial
            color="#ff5a1f"
            emissive={palette.fire}
            emissiveIntensity={2.6}
            transparent
            opacity={0.92}
            flatShading
          />
        </mesh>
        <mesh position={[0, 0.32, 0]}>
          <coneGeometry args={[0.22, 0.72, 6]} />
          <celMaterial
            color="#ffd76b"
            emissive="#ffd76b"
            emissiveIntensity={3.2}
            flatShading
          />
        </mesh>
      </group>
      <pointLight ref={lightRef} position={[0, 1.1, 0]} color={palette.fire} intensity={9} distance={11} decay={2} />
    </group>
  )
}

/* ────────────────────────── 信箱（联系热点） ────────────────────────── */

function Mailbox() {
  const p = ANCHORS.mailbox
  return (
    <group position={[p.x, 1.8, p.z]} rotation={[0, -0.5, 0]}>
      <mesh position={[0, 0.55, 0]} castShadow>
        <boxGeometry args={[0.14, 1.1, 0.14]} />
        <celMaterial color={palette.woodDark} roughness={0.9} />
      </mesh>
      {/* 箱体 */}
      <mesh position={[0, 1.25, 0]} castShadow>
        <boxGeometry args={[0.55, 0.4, 0.85]} />
        <celMaterial color="#c7432e" roughness={0.7} />
      </mesh>
      {/* 弧形顶 */}
      <mesh position={[0, 1.45, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.275, 0.275, 0.85, 12, 1, false, 0, Math.PI]} />
        <celMaterial color="#c7432e" roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {/* 信号旗 */}
      <mesh position={[0.32, 1.5, 0.1]}>
        <boxGeometry args={[0.05, 0.42, 0.05]} />
        <celMaterial color="#e8c06a" />
      </mesh>
      <mesh position={[0.32, 1.66, 0.22]}>
        <boxGeometry args={[0.05, 0.2, 0.28]} />
        <celMaterial color="#e8c06a" />
      </mesh>
      {/* 取信口的暖光 */}
      <pointLight position={[0, 1.3, 0.6]} color={palette.lantern} intensity={2.5} distance={4} decay={2} />
    </group>
  )
}

/* ────────────────────────── 礁石 ────────────────────────── */

function Rocks() {
  const rocks: { pos: [number, number, number]; s: number; r: number }[] = [
    { pos: [10.8, 0.15, -5.6], s: 1.1, r: 0.4 },
    { pos: [12.2, -0.1, -4.2], s: 0.7, r: 1.8 },
    { pos: [-11.4, 0.1, -2.6], s: 1.3, r: 2.6 },
    { pos: [-10.6, 0.35, -0.8], s: 0.75, r: 0.9 },
    { pos: [-8.9, 0.1, 9.6], s: 0.9, r: 1.4 },
    { pos: [9.4, 0.2, 9.8], s: 0.8, r: 2.2 },
    { pos: [1.2, 0.05, -11.8], s: 1.2, r: 0.2 },
    { pos: [-2.4, -0.1, -11.2], s: 0.65, r: 1.1 },
  ]
  return (
    <group>
      {rocks.map((r, i) => (
        <mesh key={i} position={[r.pos[0], groundHeight(r.pos[0],r.pos[2]) + r.s*.3, r.pos[2]]} rotation={[r.r, r.r * 2, r.r * 0.5]} scale={r.s} castShadow receiveShadow>
          <dodecahedronGeometry args={[0.9, 0]} />
          <celMaterial color={palette.rock} roughness={0.95} flatShading />
        </mesh>
      ))}
    </group>
  )
}

export function Props() {
  return (
    <group>
      <CraftedDock />
      <CraftedBoat />
      <Campfire />
      <Mailbox />
      <Rocks />
    </group>
  )
}
