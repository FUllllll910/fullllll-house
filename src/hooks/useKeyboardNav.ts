import { useKeepsakes } from '@/hooks/useKeepsakes'
import { useObservatory } from './useObservatory'
import { useInterior } from './useInterior'
import { useSceneDetails } from './useSceneDetails'
import { useExploration } from './useExploration'
import { useObjectStory } from './useObjectStory'
import { useEffect } from 'react'
import { SECTIONS, useStore } from './useStore'
import { useArtModal } from './useArtModal'

/**
 * 键盘导航：
 *  屋外：← / → 循环切换章节，1–5 直达，Esc 收起面板
 *  屋内：方向键 / WASD 由 InteriorCamera 控制行走，Esc 退出当前操作或出门
 * 输入框聚焦时自动忽略按键。
 */
export function useKeyboardNav() {
  const stepSection = useStore((s) => s.stepSection)
  const setSection = useStore((s) => s.setSection)
  const setPanelOpen = useStore((s) => s.setPanelOpen)
  const exitHouse = useStore((s) => s.exitHouse)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return

      if(useKeepsakes.getState().dialog||useObservatory.getState().open)return
      if (useExploration.getState().spot || useExploration.getState().menu) return
      if (useObjectStory.getState().selected || useArtModal.getState().current) return
      const { mode, sceneStatus } = useStore.getState()
      if (sceneStatus === 'loading') return

      if (mode === 'interior') {
        if(useSceneDetails.getState().resumeOpen)return
        if(e.key==='Escape'){
          if(useKeepsakes.getState().heldPlush){useKeepsakes.getState().putDown();return}
          const s=useInterior.getState()
          if(s.tvOpen)useInterior.setState({tvOpen:false})
          else if(s.coffee||s.seated)s.go('living')
          else exitHouse()
        }
        return
      }

      if (mode !== 'exterior') return // 过场动画中忽略按键

      if (e.key === 'ArrowRight') stepSection(1)
      else if (e.key === 'ArrowLeft') stepSection(-1)
      else if (e.key === 'Escape') setPanelOpen(false)
      else if (/^[1-6]$/.test(e.key)) {
        const target = SECTIONS[Number(e.key) - 1]
        if (target) setSection(target)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [stepSection, setSection, setPanelOpen, exitHouse])
}
