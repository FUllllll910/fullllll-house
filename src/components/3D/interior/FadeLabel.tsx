import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { interiorProgress } from './progress'
import { useStore } from '@/hooks/useStore'

const tmpVec = new THREE.Vector3()

/**
 * 滚轮导览标签：只在 [showAt, hideAt) 的导览区间显示，正反向滚动均一致。
 * 直接写 DOM style，不触发 React 重渲染。
 */
export function FadeLabel({
  position,
  text,
  sub,
  showAt,
  hideAt = showAt + 0.095,
  align = 'center',
}: {
  position: [number, number, number]
  text: string
  sub?: string
  showAt: number
  hideAt?: number
  align?: 'center' | 'left'
}) {
  const divRef = useRef<HTMLDivElement>(null)
  const shift = useRef<[number, number]>([0, 0])
  const anchor = useRef(new THREE.Vector3(...position))
  const reduceMotion = useStore((s) => s.reduceMotion)

  useFrame(({ camera }) => {
    const el = divRef.current
    if (!el) return

    // 先检查视锥，再计算进度窗口：离开对应区域或背对锚点时都淡出。
    tmpVec.copy(anchor.current).project(camera)
    const inView = tmpVec.z > -1 && tmpVec.z < 1 && Math.abs(tmpVec.x) < 1.25 && Math.abs(tmpVec.y) < 1.25
    const inRange = interiorProgress.offset >= showAt && interiorProgress.offset < hideAt
    const target = inRange && inView ? 1 : 0
    const current = Number(el.style.opacity || 0)
    const smoothed = current + (target - current) * 0.12
    const next = reduceMotion || Math.abs(target - smoothed) < 0.01 ? target : smoothed
    if (next !== current) el.style.opacity = String(next)

    // 钳制到窗口视口内：仅当锚点确实在相机视锥（略外扩）内时才把
    // 被边缘裁掉的标签平移回来；其他房间的离屏标签保持原样。
    let [tx, ty] = shift.current
    if (next > 0.01 && inView) {
      const r = el.getBoundingClientRect()
      const m = 12
      const topSafe = window.innerWidth < 768 ? 120 : 68
      let dx = 0
      let dy = 0
      if (r.width > window.innerWidth - 2 * m) dx = m - r.left
      else if (r.left < m) dx = m - r.left
      else if (r.right > window.innerWidth - m) dx = window.innerWidth - m - r.right
      if (r.top < topSafe) dy = topSafe - r.top
      else if (r.bottom > window.innerHeight - m) dy = window.innerHeight - m - r.bottom
      tx += dx
      ty += dy
    } else {
      tx = 0
      ty = 0
    }
    shift.current = [tx, ty]
    const t = tx !== 0 || ty !== 0 ? `translate(${tx}px, ${ty}px)` : ''
    if (el.style.transform !== t) el.style.transform = t
  })

  // 防止 Html 在首帧抢滚轮事件
  useEffect(() => {
    const el = divRef.current
    if (el) el.style.opacity = '0'
  }, [])

  return (
    <Html
      position={position}
      center={align === 'center'}
      zIndexRange={[30, 0]}
      className="pointer-events-none select-none"
    >
      <div ref={divRef} className={`interior-label ${align === 'left' ? 'interior-label-left' : ''}`}>
        <span className="interior-label-main">{text}</span>
        {sub && <span className="interior-label-sub">{sub}</span>}
      </div>
    </Html>
  )
}
