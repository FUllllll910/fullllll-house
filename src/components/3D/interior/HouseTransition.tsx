import * as THREE from 'three'
import { focusRoute } from '../focusRoute'
import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import { doorRef } from './doorRef'
import { interiorProgress } from './progress'
import { useStore } from '@/hooks/useStore'
import { PRESETS } from '../CameraRig'

/**
 * 进屋 / 出门过场调度
 * entering：飞向门口 → 开门 → 上门廊 → 穿过门 → 交接给自由探索
 * exiting：退回门口 → 出门 → 关门 → 飞回全景机位
 */
export function HouseTransition() {
  const camera = useThree((s) => s.camera)
  const mode = useStore((s) => s.mode)
  const reduceMotion = useStore((s) => s.reduceMotion)
  const finishEnter = useStore((s) => s.finishEnter)
  const finishExit = useStore((s) => s.finishExit)

  useEffect(() => {
    if (mode !== 'entering' && mode !== 'exiting') return

    const a = {
      px: camera.position.x,
      py: camera.position.y,
      pz: camera.position.z,
      lx: 0,
      ly: 3.8,
      lz: 0,
    }
    const apply = () => {
      camera.position.set(a.px, a.py, a.pz)
      camera.lookAt(a.lx, a.ly, a.lz)
    }
    const tl = gsap.timeline()
    const k = reduceMotion ? 0.01 : 1

    if (mode === 'entering') {
      interiorProgress.offset = 0
      for(const p of focusRoute(camera.position,new THREE.Vector3(0,4.6,10.5)).slice(1))tl.to(a,{px:p.x,py:p.y,pz:p.z,lx:0,ly:3.8,lz:1.3,duration:1.1*k,ease:'power2.inOut'})
      if (doorRef.current) {
        // 门向外开（避免门扇扫进客厅与沙发穿模）
        tl.to(doorRef.current.rotation, { y: 1.9, duration: 0.9 * k, ease: 'power2.inOut' })
      }
      tl.to(a, { px: 0, py: 3.9, pz: 3.3, lx: 0, ly: 3.6, lz: 1.0, duration: 1.1 * k, ease: 'power2.inOut' })
      tl.to(a, { px: 0, py: 3.7, pz: 0.3, lx: 0, ly: 3.5, lz: -3.5, duration: 1.3 * k, ease: 'power2.inOut' })
      tl.eventCallback('onComplete', finishEnter)
    } else {
      interiorProgress.offset = 0
      tl.to(a, { px: 0, py: 3.75, pz: 0.55, lx: 0, ly: 3.7, lz: 1.2, duration: 0.9 * k, ease: 'power2.inOut' })
      tl.to(a, { px: 0, py: 3.9, pz: 3.3, lx: 0, ly: 3.6, lz: 1.2, duration: 1.0 * k, ease: 'power2.inOut' })
      if (doorRef.current) {
        tl.to(doorRef.current.rotation, { y: 0, duration: 0.8 * k, ease: 'power2.inOut' })
      }
      const home = PRESETS.home
      tl.to(a, {
        px: home.pos[0], py: home.pos[1], pz: home.pos[2],
        lx: home.target[0], ly: home.target[1], lz: home.target[2],
        duration: 1.6 * k,
        ease: 'power2.inOut',
      })
      tl.eventCallback('onComplete', finishExit)
    }

    const onUpdate = () => apply()
    tl.eventCallback('onUpdate', onUpdate)

    return () => {
      tl.kill()
    }
  }, [mode, camera, reduceMotion, finishEnter, finishExit])

  return null
}
