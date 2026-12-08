import { CAMPFIRE, PROJECT_BOARD } from '@/data/gardenLayout'
import { useExploration } from '@/hooks/useExploration'
import { useObjectStory } from '@/hooks/useObjectStory'
import { useArtModal } from '@/hooks/useArtModal'
import { useSceneDetails } from '@/hooks/useSceneDetails'
import { useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { OrbitControls } from '@react-three/drei'
import gsap from 'gsap'
import { useStore, type SectionId } from '@/hooks/useStore'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'

// 关闭 GSAP 的滞后平滑：低帧率设备上相机飞行仍按真实时间完成
gsap.ticker.lagSmoothing(0)

/** 每个章节的相机机位与注视点（HouseTransition 也会引用 home 机位） */
export const PRESETS: Record<SectionId, { pos: [number, number, number]; target: [number, number, number] }> = {
  home: { pos: [3, 15, 47], target: [0, 3.8, 0] },
  about: { pos: [6.8, 5.0, 12.8], target: [0, 3.8, 0.4] },
  projects: { pos: [9.8, 4.8, 3.8], target: PROJECT_BOARD.target },
  internship: { pos: [11.2, 3.1, 14.6], target: [15.4, 0.3, 9.2] },
  skills: { pos: [-10.4, 4.6, 7.3], target: [CAMPFIRE[0], 2.5, CAMPFIRE[2]] },
  contact: { pos: [8.4, 3.8, 11.8], target: [3.4, 2.3, 4.7] },
}

/** 移动端把镜头拉远一点，避免构图过满 */
const MOBILE_PULLBACK = 1.22

/**
 * 相机调度：
 * - 章节切换时用 GSAP 平滑飞行
 * - 飞行完成后交还 OrbitControls（阻尼环绕）
 * - 首页闲置时缓慢自动环绕；减弱动效时直接切镜
 */
export function CameraRig() {
  const controlsRef = useRef<OrbitControlsImpl>(null)
  const cameraTween = useRef<gsap.core.Tween | null>(null)
  const { camera } = useThree()
  const focusSpot = useExploration(s => s.spot)
  const section = useStore((s) => s.section)
  const ready = useStore((s) => s.ready)
  const reduceMotion = useStore((s) => s.reduceMotion)
  const mode = useStore((s) => s.mode)
  const objectOpen = useObjectStory(s => s.selected)
  const artOpen = useArtModal(s => s.current)
  const sandMode = useSceneDetails(s => s.sandMode)
  const resumeOpen = useSceneDetails(s => s.resumeOpen)

  const isMobile = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches,
    [],
  )

  useEffect(() => {
    const controls = controlsRef.current
    // 屋内导览/过场期间相机由其他控制器接管
    if (!controls || !ready || mode !== 'exterior' || useExploration.getState().spot) return

    const preset = PRESETS[section]
    const k = isMobile ? MOBILE_PULLBACK : 1
    const dest = {
      px: preset.pos[0] * k,
      py: preset.pos[1] * k,
      pz: preset.pos[2] * k,
      tx: preset.target[0],
      ty: preset.target[1],
      tz: preset.target[2],
    }

    if (reduceMotion) {
      camera.position.set(dest.px, dest.py, dest.pz)
      controls.target.set(dest.tx, dest.ty, dest.tz)
      controls.update()
      return
    }

    const state = {
      px: camera.position.x,
      py: camera.position.y,
      pz: camera.position.z,
      tx: controls.target.x,
      ty: controls.target.y,
      tz: controls.target.z,
    }
    const tween = gsap.to(state, {
      ...dest,
      duration: 2.1,
      ease: 'power3.inOut',
      onUpdate: () => {
        camera.position.set(state.px, state.py, state.pz)
        controls.target.set(state.tx, state.ty, state.tz)
        controls.update()
      },
    })
    cameraTween.current = tween
    return () => {
      cameraTween.current = null
      tween.kill()
    }
  }, [section, ready, reduceMotion, camera, isMobile, mode])

  useEffect(() => {
    cameraTween.current?.paused(!!objectOpen || !!artOpen || resumeOpen)
  }, [objectOpen, artOpen, resumeOpen])

  useEffect(() => { if(focusSpot) cameraTween.current?.kill() }, [focusSpot])

  // Exterior orbit retains free dragging/zooming, but the lens cannot enter the house shell.
  useFrame(() => {
    if (mode !== 'exterior') return
    const bounds = new THREE.Box3(new THREE.Vector3(-4.15, 1.65, -4.65), new THREE.Vector3(4.15, 10.65, 3.65))
    if (!bounds.containsPoint(camera.position)) return
    const p = camera.position
    const faces = [
      {distance:p.x-bounds.min.x,axis:'x' as const,value:bounds.min.x-.05},
      {distance:bounds.max.x-p.x,axis:'x' as const,value:bounds.max.x+.05},
      {distance:bounds.max.y-p.y,axis:'y' as const,value:bounds.max.y+.05},
      {distance:p.z-bounds.min.z,axis:'z' as const,value:bounds.min.z-.05},
      {distance:bounds.max.z-p.z,axis:'z' as const,value:bounds.max.z+.05},
    ].sort((a,b)=>a.distance-b.distance)
    p[faces[0].axis]=faces[0].value
  })

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={mode === 'exterior' && !focusSpot && !sandMode && !resumeOpen && !objectOpen && !artOpen}
      enablePan={false}
      enableDamping
      dampingFactor={0.08}
      rotateSpeed={0.55}
      minDistance={5}
      maxDistance={60}
      minPolarAngle={0.15}
      maxPolarAngle={1.52}
      autoRotate={!focusSpot && !sandMode && !resumeOpen && !objectOpen && !artOpen && ready && mode === 'exterior' && section === 'home' && !reduceMotion}
      autoRotateSpeed={0.35}
      target={PRESETS.home.target}
    />
  )
}
