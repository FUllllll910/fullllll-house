import { profile } from '@/data/profile'
import { useStore } from '@/hooks/useStore'

/** WebGL 不可用时的真实场景静态封面，首页与章节阅读共用。 */
export function StaticIslandBackdrop() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-[#302d47]" aria-hidden="true">
      <img
        src="./island-fallback.webp"
        alt=""
        className="h-full w-full object-cover object-[60%_center]"
        draggable={false}
      />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(5,15,22,.9)_0%,rgba(5,15,22,.58)_38%,rgba(5,15,22,.12)_72%,rgba(5,15,22,.24)_100%)] max-md:bg-[linear-gradient(0deg,rgba(5,15,22,.94)_0%,rgba(5,15,22,.52)_50%,rgba(5,15,22,.14)_100%)]" />
    </div>
  )
}

/** 初始化失败后的首页：明确说明状态，同时提供恢复与直接阅读两条路径。 */
export function FallbackHome() {
  const section = useStore((s) => s.section)
  const setSection = useStore((s) => s.setSection)
  const retryScene = useStore((s) => s.retryScene)
  if (section !== 'home') return null

  return (
    <section
      className="absolute inset-0 z-10 flex items-center px-[6vw] pb-10 pt-24 max-md:items-end max-md:px-5 max-md:pb-16 max-md:pt-36"
      aria-labelledby="fallback-title"
    >
      <div className="w-full max-w-[540px]">
        <p className="overline-type mb-4" style={{ color: '#c8b1e2' }}>
          STATIC ISLAND · 2D MODE
        </p>
        <h1 id="fallback-title" className="display-type text-5xl leading-[0.95] text-[#f1e9f4] md:text-7xl">
          FUllllll's House
        </h1>
        <p className="mt-5 max-w-md text-sm leading-relaxed text-[#d8e0e3]">{profile.tagline}</p>

        <div className="mt-7 border-l-2 border-[#c8b1e2] bg-[#302d47]/65 px-4 py-3 backdrop-blur-md" role="status">
          <p className="text-sm font-semibold text-[#f1e9f4]">3D 场景暂时无法启动</p>
          <p className="mt-1 text-xs leading-relaxed text-[#b9c6cc]">
            当前浏览器未能创建 WebGL 场景，已切换为静态浏览，封面为此前版本。全部作品、实习经历与简历仍可正常浏览。
          </p>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" className="btn-solid" onClick={retryScene}>
            重新尝试 3D
          </button>
          <button
            type="button"
            className="panel px-5 py-3 text-xs font-semibold tracking-[0.14em] text-[#f1e9f4] transition-colors hover:border-[#c8b1e2]/70 hover:text-[#c8b1e2]"
            onClick={() => setSection('projects')}
          >
            直接浏览作品
          </button>
        </div>
      </div>
    </section>
  )
}
