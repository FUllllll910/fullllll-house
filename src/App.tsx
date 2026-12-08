import { KeepsakeDialogs } from '@/components/UI/KeepsakeDialogs'
import { BoatTourOverlay } from '@/components/UI/BoatTourOverlay'
import { ObservatoryOverlay } from '@/components/UI/ObservatoryOverlay'
import { HouseMediaRuntime } from '@/components/UI/HouseMediaRuntime'
import { InteriorPanel } from '@/components/UI/InteriorPanel'
import { ExplorationOverlay } from '@/components/UI/ExplorationOverlay'
import { ObjectStoryPanel } from '@/components/UI/ObjectStory'
import { PersonalPaper } from '@/components/UI/PersonalPaper'
import { Experience } from '@/components/3D/Experience'
import { Loader } from '@/components/UI/Loader'
import { Hud } from '@/components/UI/Hud'
import { TitleSplash } from '@/components/UI/TitleSplash'
import { SectionPanel } from '@/components/UI/Panels'
import { Hints } from '@/components/UI/Hints'
import ArtModal from '@/components/UI/ArtModal'
import { FallbackHome, StaticIslandBackdrop } from '@/components/UI/FallbackHome'
import { useKeyboardNav } from '@/hooks/useKeyboardNav'
import { useStore } from '@/hooks/useStore'

export default function App() {
  useKeyboardNav()
  const section = useStore((s) => s.section)
  const sceneStatus = useStore((s) => s.sceneStatus)
  const sceneAttempt = useStore((s) => s.sceneAttempt)
  const sceneFailed = sceneStatus === 'error'

  return (
    <div id="app-root" className={`relative h-full w-full overflow-hidden bg-[#0b1a22] ${sceneFailed ? 'scene-fallback-mode' : ''}`}>
      {/* 跳转链接（键盘用户） */}
      <a
        href="#content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:bg-[#ffb347] focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-black"
      >
        跳到内容
      </a>

      {/* 正常路径保留原 3D 场景；失败时改用以真实场景生成的静态封面。 */}
      {sceneFailed ? (
        <>
          <StaticIslandBackdrop />
          <FallbackHome />
        </>
      ) : (
        <Experience />
      )}

      {/* 覆盖 UI */}
      <Loader key={sceneAttempt} />
      <Hud />
      {!sceneFailed && <TitleSplash />}
      <main id="content" aria-live="polite" aria-label={`当前章节：${section}`}>
        <SectionPanel />
      </main>
      <Hints />
      {/* 画作/照片大图弹窗 */}
      <ArtModal />
      <PersonalPaper />
      <ObjectStoryPanel />
      <ExplorationOverlay />
      <InteriorPanel />
      <HouseMediaRuntime />
      <ObservatoryOverlay />
      <KeepsakeDialogs />
      <BoatTourOverlay />
    </div>
  )
}
