import { InteractionGlow } from './InteractionGlow'
import { startBoatRide } from '@/components/UI/BoatTourOverlay'
import { useExploration, approachObject } from '@/hooks/useExploration'
import type { FocusId } from '@/data/focusSpots'
import { useRef, useState } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { SECTION_META, useStore, type SectionId } from '@/hooks/useStore'
import { ANCHORS } from './Props'


/** 单个 3D 热点：脉动光环 + 悬浮标签，点击跳转章节或触发自定义动作（如进屋） */
function Hotspot({
  position,
  section,
  action,
  labelZh,
  labelEn,
  door = false,
}: {
  position: THREE.Vector3 | [number, number, number]
  section?: SectionId
  action?: () => void
  labelZh?: string
  labelEn?: string
  door?: boolean
}) {
  const ringRef = useRef<THREE.Mesh>(null)
  const dotRef = useRef<THREE.Mesh>(null)
  const [hovered, setHovered] = useState(false)
  const setSection = useStore((s) => s.setSection)
  const active = useStore((s) => (section ? s.section === section : false))
  const reduceMotion = useStore((s) => s.reduceMotion)

  useFrame(({ clock, camera }) => {
    const t = clock.elapsedTime
    if (ringRef.current) {
      const pulse = reduceMotion ? 1 : 1 + Math.sin(t * 1.3) * 0.08
      ringRef.current.scale.setScalar((hovered ? 1.5 : 1) * pulse)
      if (!door) ringRef.current.quaternion.copy(camera.quaternion)
      const mat = ringRef.current.material as THREE.MeshBasicMaterial
      mat.opacity = hovered ? 0.55 : reduceMotion ? 0.24 : 0.24 + Math.sin(t * 1.3) * 0.06
    }
    if (dotRef.current) {
      dotRef.current.scale.setScalar(hovered ? 1.6 : 1)
      if (!door) dotRef.current.quaternion.copy(camera.quaternion)
    }
  })

  const meta = section ? SECTION_META[section] : null
  const zh = labelZh ?? meta?.zh ?? ''
  const en = labelEn ?? meta?.en ?? ''

  const onClick = (e: { stopPropagation: () => void; delta?: number }) => {
    if ((e.delta ?? 0) > 5) return
    e.stopPropagation()
    if (action) action()
    else if (section) {const focus:Partial<Record<SectionId,FocusId>>={projects:'projects',internship:'boat',skills:'fire',contact:'mailbox'};const id=focus[section];if(id)approachObject(id);else setSection(section)}
  }
  const onOver = (e: { stopPropagation: () => void }) => {
    e.stopPropagation()
    setHovered(true)
    document.body.style.cursor = 'pointer'
  }
  const onOut = () => {
    setHovered(false)
    document.body.style.cursor = ''
  }

  return (
    <group position={position}>
      <InteractionGlow mode="exterior" size={door ? .32 : .46} hovered={hovered||active}/>
      {/* 隐形大碰撞球：实际可点击/可悬停区域（比可视光环大得多，易于选中） */}
      <mesh onClick={onClick} onPointerOver={onOver} onPointerOut={onOut}>
        <sphereGeometry args={[door ? .24 : .6, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      <mesh ref={ringRef} onClick={onClick} onPointerOver={onOver} onPointerOut={onOut}>
        <ringGeometry args={[door ? .08 : .12, door ? .088 : .132, 32]} />
        <meshBasicMaterial
          color={active ? '#7c3dba' : '#5e248f'}
          transparent
          opacity={0.6}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={dotRef} onClick={onClick} onPointerOver={onOver} onPointerOut={onOut}>
        <circleGeometry args={[0.035, 16]} />
        <meshBasicMaterial color="#6e2fa7" transparent opacity={0.95} depthWrite={false} />
      </mesh>
      {hovered && (
        <Html center distanceFactor={22} className="pointer-events-none select-none" zIndexRange={[20, 0]}>
          <div className="hotspot-label">
            <span className="hotspot-label-zh">{zh}</span>
            <span className="hotspot-label-en">{en}</span>
          </div>
        </Html>
      )}
    </group>
  )
}

/**
 * 场景互动热点（仅屋外模式显示）：
 * 房门 = 进屋导览 · 阁楼舷窗 = 关于 · 花园公告板 = 项目 · 小船 = 实习 · 篝火 = 技能 · 信箱 = 联系
 */
export function Hotspots() {
  const focusSpot = useExploration(s=>s.spot)
  const mode = useStore((s) => s.mode)
  const ready = useStore((s) => s.ready)
  const enterHouse = useStore((s) => s.enterHouse)

  if (focusSpot || mode !== 'exterior' || !ready) return null

  return (
    <group>
      <Hotspot position={ANCHORS.door} door action={enterHouse} labelZh="进屋看看" labelEn="STEP INSIDE" />
      <Hotspot position={[0, 9.9, 1.65]} section="about" />
      <Hotspot position={ANCHORS.boat} action={startBoatRide} labelZh="乘船环岛" labelEn="MY INTERNSHIP" />
      <Hotspot position={ANCHORS.campfire} section="skills" />
      <Hotspot position={ANCHORS.mailbox} section="contact" />
    </group>
  )
}
