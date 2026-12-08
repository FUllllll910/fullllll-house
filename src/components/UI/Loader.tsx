import { useEffect, useState } from 'react'
import { useProgress } from '@react-three/drei'
import { useStore } from '@/hooks/useStore'

/** 加载屏只呈现 loading / ready；是否就绪由真实首帧决定，不由资源计数猜测。 */
export function Loader() {
  const { progress, total } = useProgress()
  const ready = useStore((s) => s.ready)
  const sceneStatus = useStore((s) => s.sceneStatus)
  const [hidden, setHidden] = useState(false)

  useEffect(() => {
    if (sceneStatus === 'ready') {
      const t = setTimeout(() => setHidden(true), 750)
      return () => clearTimeout(t)
    }
  }, [sceneStatus])

  if (sceneStatus === 'error' || hidden) return null

  const title = "FULLLLLLL'S HOUSE"
  const hasMeasurableProgress = total > 0

  return (
    <div
      className={`absolute inset-0 z-50 flex flex-col items-center justify-center bg-[#302d47] transition-opacity duration-700 ${
        ready ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
      role="status"
      aria-label={ready ? '3D 场景加载完成' : '正在加载 3D 场景'}
    >
      <div className="absolute left-0 top-0 h-[3px] w-full overflow-hidden bg-white/5">
        <div
          className={`h-full bg-[#c8b1e2] ${hasMeasurableProgress ? 'loader-bar' : 'loader-indeterminate'}`}
          style={hasMeasurableProgress ? { width: `${progress}%` } : undefined}
        />
      </div>

      <p className="overline-type mb-6">WELCOME TO</p>
      <h1 className="display-type flex flex-wrap justify-center px-4 text-center text-[13vw] text-[#f1e9f4] md:text-[7vw]" aria-label={title}>
        {title.split('').map((ch, i) => (
          <span key={i} className="letter-in" style={{ animationDelay: `${i * 45}ms` }} aria-hidden="true">
            {ch === ' ' ? ' ' : ch}
          </span>
        ))}
      </h1>
      <p className={`overline-type mt-8 ${ready ? '' : 'pulse-dot'}`} style={{ color: '#c8b1e2' }}>
        {ready ? 'READY' : hasMeasurableProgress ? `LOADING ${Math.round(progress)}%` : 'INITIALIZING 3D'}
      </p>
      <p className="mt-3 text-xs tracking-[0.12em] text-[#b8b4c8]">
        {ready ? '场景已就绪' : '正在创建海岛与屋内场景'}
      </p>
    </div>
  )
}
