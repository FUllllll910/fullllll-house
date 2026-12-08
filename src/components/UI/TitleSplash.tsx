import { ExplorationGuide } from './ExplorationGuide'
import { useExploration } from '@/hooks/useExploration'
import { useEffect, useState } from 'react'
import { profile } from '@/data/profile'
import { useStore } from '@/hooks/useStore'

/**
 * 首页大标题：章节切换到首页时显示，离开时退场
 * 逐字上浮入场（致敬参考站的排版仪式感）
 */
export function TitleSplash() {
  const focusSpot = useExploration(s => s.spot)
  const section = useStore((s) => s.section)
  const ready = useStore((s) => s.ready)
  const mode = useStore((s) => s.mode)
  const [mounted, setMounted] = useState(false)

  const show = !focusSpot && ready && section === 'home' && mode === 'exterior'

  useEffect(() => {
    if (show) {
      setMounted(true)
    } else {
      const t = setTimeout(() => setMounted(false), 500)
      return () => clearTimeout(t)
    }
  }, [show])

  if (!mounted) return null

  const line1 = "FULLLLLLL'S"
  const line2 = 'HOUSE'

  return (
    <div
      className={`pointer-events-none absolute z-20 flex flex-col transition-opacity duration-500 island-intro ${
        show ? 'opacity-100' : 'opacity-0'
      }`}
      aria-hidden={!show}
    >
      <h1 className="display-type text-[11vw] leading-[0.9] text-[#f1e9f4] drop-shadow-[0_6px_30px_rgba(0,0,0,0.55)] md:text-[3.6vw]">
        <span className="block">
          {line1.split('').map((ch, i) => (
            <span key={i} className="letter-in" style={{ animationDelay: `${150 + i * 40}ms` }}>
              {ch}
            </span>
          ))}
        </span>
        <span className="block text-[#c8b1e2]">
          {line2.split('').map((ch, i) => (
            <span key={i} className="letter-in" style={{ animationDelay: `${620 + i * 55}ms` }}>
              {ch}
            </span>
          ))}
        </span>
      </h1>
      <p
        className="mt-5 max-w-sm text-base leading-relaxed text-[#cfd8dc] fade-in"
        style={{ animationDelay: '1100ms' }}
      >
        你好，我是{profile.name}。欢迎来到我的小岛。<br />随处走走，在日常与爱好里慢慢认识我。
      </p>
      <ExplorationGuide/>
    </div>
  )
}
