import { useObjectStory } from '@/hooks/useObjectStory'
import { useArtModal } from '@/hooks/useArtModal'
import { useSceneDetails } from '@/hooks/useSceneDetails'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import gsap from 'gsap'
import { useFrame, useThree } from '@react-three/fiber'
import { interiorProgress, interiorScrollRef } from './progress'
import { useStore } from '@/hooks/useStore'

gsap.ticker.lagSmoothing(0)

/**
 * 屋内导览航点：{ p: 相机位置, l: 注视点 }
 * 节奏对齐原项目：门口总览 → 厨房马克杯×3 → 洗漱台肥皂×4 → 证书 →
 * 照片墙×2 → 二楼卧室+专辑墙 → 挂画×2 → 唱片架 → 粒子雕塑 → 下楼 → 电视 → 推近屏幕。
 */
import { WAYPOINTS } from './tourWaypoints'

/*
 * 导览状态做成模块级单例：StrictMode 双挂载/重复实例会产生完全相同的输出，
 * 不会因多个 useFrame 订阅互相打架。
 */
const tourState = {
  damped: 0,
  active: false,
  pos: { x: WAYPOINTS[0].p[0], y: WAYPOINTS[0].p[1], z: WAYPOINTS[0].p[2] },
  lk: { x: WAYPOINTS[0].l[0], y: WAYPOINTS[0].l[1], z: WAYPOINTS[0].l[2] },
  look: new THREE.Vector3(...WAYPOINTS[0].l),
  timeline: null as gsap.core.Timeline | null,
}

function getTimeline() {
  if (!tourState.timeline) {
    const t = gsap.timeline({ paused: true })
    for (let i = 1; i < WAYPOINTS.length; i++) {
      const w = WAYPOINTS[i]
      // pos 顺序追加（每段 1s），lookAt 用 '<' 与同段 pos 对齐
      t.to(tourState.pos, { x: w.p[0], y: w.p[1], z: w.p[2], duration: 1, ease: 'power1.inOut' })
      t.to(tourState.lk, { x: w.l[0], y: w.l[1], z: w.l[2], duration: 1, ease: 'power1.inOut' }, '<')
    }
    tourState.timeline = t
  }
  return tourState.timeline
}

/**
 * 相机导轨（Canvas 内常驻挂载）：
 * 屋内模式下每帧读取滚动覆盖层的 scrollTop，阻尼跟随后用暂停的 GSAP
 * 时间轴 seek 出相机位姿（与原版 CameraScroll 同一手法）。
 */
export function ScrollRig() {
  const camera = useThree((s) => s.camera)
  // 调试/自动化测试用：暴露主相机
  if (typeof window !== 'undefined') {
    ;(window as unknown as { __cam: typeof camera }).__cam = camera
  }

  useFrame((_, delta) => {
    if (useSceneDetails.getState().resumeOpen || useObjectStory.getState().selected || useArtModal.getState().current) return
    const mode = useStore.getState().mode
    if (mode !== 'interior') {
      tourState.active = false
      return
    }
    if (!tourState.active) {
      tourState.active = true
      tourState.damped = 0
    }
    const el = interiorScrollRef.el
    const target = el ? el.scrollTop / Math.max(1, el.scrollHeight - el.clientHeight) : 0
    // 帧率无关的阻尼跟随；减弱动效时直接定位，避免低帧率设备长时间追帧
    const reduceMotion = useStore.getState().reduceMotion
    tourState.damped = reduceMotion
      ? target
      : THREE.MathUtils.damp(tourState.damped, target, 3.5, Math.min(delta, 0.1))
    if (Math.abs(tourState.damped - target) < 0.0004) tourState.damped = target

    const tl = getTimeline()
    interiorProgress.offset = tourState.damped
    tl.seek(tourState.damped * tl.duration())
    camera.position.set(tourState.pos.x, tourState.pos.y, tourState.pos.z)
    tourState.look.set(tourState.lk.x, tourState.lk.y, tourState.lk.z)
    camera.lookAt(tourState.look)
  })
  return null
}

/**
 * 滚动覆盖层（Canvas 外的 DOM）：一个 10 屏高的隐形滚动区，
 * 滚轮/触控原生滚动即驱动 ScrollRig。透明，不遮挡 3D 标签的视觉层。
 */
export function InteriorScrollOverlay() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    interiorScrollRef.el = ref.current
    return () => {
      interiorScrollRef.el = null
    }
  }, [])

  return (
    <div
      ref={ref}
      className="absolute inset-0 z-10 overflow-y-auto overscroll-contain"
      style={{ scrollbarWidth: 'none' }}
      tabIndex={-1}
      aria-hidden
    >
      <div style={{ height: '1000%', width: 1, pointerEvents: 'none' }} />
    </div>
  )
}
