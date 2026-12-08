import { SECTION_META, SECTIONS, useStore } from '@/hooks/useStore'
import { useAmbient } from '@/hooks/useAmbient'

/** 屋内模式顶部条：导览进度 + 出门按钮 */
function InteriorBar(){const exitHouse=useStore(s=>s.exitHouse);return <div className="pointer-events-auto flex gap-2"><span className="panel px-4 py-2 text-sm">屋内自由探索</span><button onClick={()=>exitHouse()} className="panel px-4 py-2 text-sm" aria-label="走出小屋，回到海岛">出门</button></div>}

/**
 * 顶部 HUD：左侧字标 / 中部章节导航（屋内时换成导览条）/ 右侧动效开关
 * pointer-events 只落在可交互元素上，不遮挡 3D 画布
 */
export function Hud() {
  const section = useStore((s) => s.section)
  const setSection = useStore((s) => s.setSection)
  const reduceMotion = useStore((s) => s.reduceMotion)
  const toggleMotion = useStore((s) => s.toggleMotion)
  const mode = useStore((s) => s.mode)
  const sceneStatus = useStore((s) => s.sceneStatus)
  const exitHouse = useStore((s) => s.exitHouse)
  const { muted: ambientMuted, toggle: toggleAmbient } = useAmbient()

  const inHouse = mode !== 'exterior'
  const fallback = sceneStatus === 'error'

  return (
    <header className={`pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between gap-4 p-4 md:p-6 ${fallback ? 'fallback-header' : ''}`}>
      {/* 字标（屋内时点击 = 出门回首页） */}
      <button
        onClick={() => (inHouse ? exitHouse('home') : setSection('home'))}
        className="pointer-events-auto text-left"
        aria-label={inHouse ? '走出小屋并回到首页' : '回到首页'}
      >
        <span className="display-type block text-sm text-[#f1e9f4] md:text-base">
          FUllllll's House
        </span>
        <span className="overline-type mt-1 block" style={{ fontSize: 9 }}>
          {fallback ? 'STATIC ISLAND · 2D MODE' : inHouse ? 'INSIDE THE HOUSE' : 'ISLAND PORTFOLIO'}
        </span>
      </button>

      {inHouse ? (
        <InteriorBar />
      ) : (
        <nav
          className="panel pointer-events-auto flex items-center gap-1 overflow-x-auto px-3 py-1 md:gap-3 md:px-5"
          aria-label="章节导航"
        >
          {SECTIONS.map((id, i) => (
            <button
              key={id}
              className="nav-btn"
              data-active={section === id}
              aria-current={section === id ? 'page' : undefined}
              onClick={() => setSection(id)}
            >
              <span className="mr-1 hidden text-[9px] text-[#c8b1e2] sm:inline">0{i + 1}</span>
              <span className="hidden md:inline">{SECTION_META[id].en}</span>
              <span className="md:hidden">{SECTION_META[id].zh}</span>
            </button>
          ))}
        </nav>
      )}

      {!fallback && (
      <div className="pointer-events-auto flex shrink-0 gap-2">
        {/* 海浪音效开关 */}
        <button
          onClick={toggleAmbient}
          className="panel hidden px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-[#b8b4c8] transition-colors hover:text-[#ebebeb] sm:block"
          aria-pressed={!ambientMuted}
          title={ambientMuted ? '打开海浪声' : '关闭海浪声'}
        >
          {ambientMuted ? '海浪 关' : '海浪 开'}
        </button>
        {/* 动效开关 */}
        <button
          onClick={toggleMotion}
          className="panel hidden px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-[#b8b4c8] transition-colors hover:text-[#ebebeb] sm:block"
          aria-pressed={reduceMotion}
          title={reduceMotion ? '恢复动效' : '减弱动效（动画将静止）'}
        >
          {reduceMotion ? '动效 关' : '动效 开'}
        </button>
      </div>
      )}
    </header>
  )
}
