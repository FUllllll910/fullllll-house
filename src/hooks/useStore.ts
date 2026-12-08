import { useInterior } from './useInterior'
import { useExploration } from './useExploration'
import { useSceneDetails } from './useSceneDetails'
import { create } from 'zustand'
import { sfx } from './useAmbient'

/** 站点章节（同时是相机停靠点） */
export const SECTIONS = ['home', 'about', 'projects', 'internship', 'skills', 'contact'] as const
export type SectionId = (typeof SECTIONS)[number]

export const SECTION_META: Record<SectionId, { zh: string; en: string }> = {
  home: { zh: '首页', en: 'HOME' },
  about: { zh: '关于', en: 'ABOUT' },
  projects: { zh: '项目', en: 'WORK' },
  internship: { zh: '实习', en: 'INTERN' },
  skills: { zh: '技能', en: 'SKILLS' },
  contact: { zh: '联系', en: 'CONTACT' },
}

/** 游览模式：屋外 / 进屋过场 / 屋内自由探索 / 出门过场 */
export type TourMode = 'exterior' | 'entering' | 'interior' | 'exiting'
/** 三维初始化状态：只有首个成功渲染帧才能进入 ready。 */
export type SceneStatus = 'loading' | 'ready' | 'error'

interface SiteState {
  /** 当前章节 */
  section: SectionId
  /** 3D 是否已完成首帧渲染（保留给场景内组件与自动化测试） */
  ready: boolean
  /** 加载中 / 可交互 / 初始化失败 */
  sceneStatus: SceneStatus
  /** 重试时重新挂载 Canvas 与错误边界 */
  sceneAttempt: number
  /** 用户是否偏好减弱动效（系统 + 手动开关） */
  reduceMotion: boolean
  /** 移动端面板是否展开 */
  panelOpen: boolean
  /** 游览模式 */
  mode: TourMode
  /** 出门后要去的章节（默认回首页） */
  pendingSection: SectionId
  setSection: (s: SectionId) => void
  stepSection: (dir: 1 | -1) => void
  setReady: (v: boolean) => void
  setSceneStatus: (status: SceneStatus) => void
  retryScene: () => void
  toggleMotion: () => void
  setPanelOpen: (v: boolean) => void
  /** 进屋（触发过场动画） */
  enterHouse: () => void
  /** 过场完成，切换到自由探索 */
  finishEnter: () => void
  /** 出门（可选：出完后直接飞往某章节） */
  exitHouse: (next?: SectionId) => void
  finishExit: () => void
}

export const useStore = create<SiteState>((set) => ({
  section: 'home',
  ready: false,
  sceneStatus: 'loading',
  sceneAttempt: 0,
  reduceMotion:
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  panelOpen: true,
  mode: 'exterior',
  pendingSection: 'home',
  setSection: (section) => {
    useExploration.getState().reset()
    useSceneDetails.setState({sandMode:false})
    sfx.click()
    set({ section, panelOpen: true })
  },
  stepSection: (dir) =>
    set((state) => {
      if (state.mode !== 'exterior') return state
      const i = SECTIONS.indexOf(state.section)
      const next = SECTIONS[(i + dir + SECTIONS.length) % SECTIONS.length]
      return { section: next, panelOpen: true }
    }),
  setReady: (ready) => set({ ready, sceneStatus: ready ? 'ready' : 'loading' }),
  setSceneStatus: (sceneStatus) =>
    set((state) => ({
      sceneStatus,
      ready: sceneStatus === 'ready',
      // 初始化失败后始终回到屋外的二维浏览路径，避免残留过场状态。
      mode: sceneStatus === 'error' ? 'exterior' : state.mode,
      section: sceneStatus === 'error' ? 'home' : state.section,
      pendingSection: sceneStatus === 'error' ? 'home' : state.pendingSection,
      panelOpen: sceneStatus === 'error' ? true : state.panelOpen,
    })),
  retryScene: () =>
    set((state) => ({
      sceneAttempt: state.sceneAttempt + 1,
      sceneStatus: 'loading',
      ready: false,
      mode: 'exterior',
      panelOpen: true,
    })),
  toggleMotion: () => set((s) => ({ reduceMotion: !s.reduceMotion })),
  setPanelOpen: (panelOpen) => {
    sfx.click()
    set({ panelOpen })
  },
  enterHouse: () => {
    useExploration.getState().reset()
    useSceneDetails.setState({sandMode:false})
    sfx.door()
    useInterior.setState({place:'entry',nearby:'entry',moving:false,seated:false,coffee:false,exitAfter:false,tvOpen:false})
    set({ mode: 'entering', panelOpen: false })
  },
  finishEnter: () => set({ mode: 'interior' }),
  exitHouse: (next) => {
    sfx.door()
    if(useStore.getState().mode==='interior'){
      set({pendingSection:next??'home',panelOpen:false})
      useInterior.setState({exitAfter:true});useInterior.getState().go('entry')
    }else set({ mode: 'exiting', pendingSection: next ?? 'home', panelOpen: false })
  },
  finishExit: () =>
    set((s) => ({ mode: 'exterior', section: s.pendingSection, panelOpen: s.pendingSection !== 'home' })),
}))

// 暴露给自动化测试 / 控制台调试
if (typeof window !== 'undefined') {
  ;(window as unknown as { __tour: typeof useStore }).__tour = useStore
}
