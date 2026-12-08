import { useExploration } from '@/hooks/useExploration'
import { useObjectStory } from '@/hooks/useObjectStory'
import { useStore } from '@/hooks/useStore'

/** 底部操作提示 + 面板重开按钮 */
export function Hints() {
  const focusSpot = useExploration(s => s.spot)
  const ready = useStore((s) => s.ready)
  const sceneStatus = useStore((s) => s.sceneStatus)
  const section = useStore((s) => s.section)
  const panelOpen = useStore((s) => s.panelOpen)
  const setPanelOpen = useStore((s) => s.setPanelOpen)
  const mode = useStore((s) => s.mode)

  if (sceneStatus === 'error') {
    return (
      <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-3 p-4 text-[10px] tracking-[0.14em] text-[#b9c6cc] md:p-6">
        <p>静态浏览模式 · 章节导航与简历下载仍可使用</p>
        <button className="notes-button" onClick={()=>useObjectStory.getState().open('index')}>小屋手记</button>
      </footer>
    )
  }

  if (!ready || focusSpot) return null

  if (mode !== 'exterior') return null

  return (
    <footer className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-3 p-4 md:p-6">
      <p className="hidden text-[10px] leading-relaxed tracking-[0.14em] text-[#b8b4c8] sm:block">
        拖拽环绕 · 滚轮缩放
        <br />
        ← → 或 1–6 切换章节 · 点击门口标记进屋
      </p>

      {/* 面板被收起后（移动端/ESC），提供重开入口 */}
      {section !== 'home' && !panelOpen && (
        <button
          onClick={() => setPanelOpen(true)}
          className="panel pointer-events-auto px-4 py-2 text-[11px] uppercase tracking-[0.2em] text-[#ebebeb]"
        >
          展开面板
        </button>
      )}

      <button className="notes-button" onClick={()=>useObjectStory.getState().open('index')}>小屋手记</button>
    </footer>
  )
}
