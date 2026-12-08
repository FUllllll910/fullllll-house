import { useEffect, useRef } from 'react'
import { tvLinks } from '../../../data/interior'
import { useStore } from '../../../hooks/useStore'
import { interiorProgress } from './progress'

/**
 * 导览终点（电视画面放大后）浮现的链接菜单——DOM 覆盖层，
 * 样式做成「电视频道菜单」，随导览进度淡入，可点击。
 */
export function TvLinks() {
  const mode = useStore((s) => s.mode)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (mode !== 'interior') return
    let raf = 0
    const loop = () => {
      const el = ref.current
      if (el) {
        const o = Math.min(1, Math.max(0, (interiorProgress.offset - 0.952) / 0.045))
        el.style.opacity = o.toFixed(3)
        el.style.pointerEvents = o > 0.85 ? 'auto' : 'none'
        el.style.transform = `translate(-50%, ${(-o * 10 + 10).toFixed(1)}px)`
      }
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [mode])

  if (mode !== 'interior') return null

  return (
    <div ref={ref} className="tv-links" style={{ opacity: 0 }} role="navigation" aria-label="社交与外链">
      <div className="tv-links-title">FUllllll 频道 · FIND ME</div>
      <div className="tv-links-grid">
        {tvLinks.map((l) => (
          <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className="tv-link">
            <span>{l.label}</span>
            <span aria-hidden>↗</span>
          </a>
        ))}
      </div>
      <div className="tv-links-hint">反向滚动回到屋内 · Esc 走出小屋</div>
    </div>
  )
}
