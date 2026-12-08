import { create } from 'zustand'
import { sfx } from './useAmbient'

export interface ArtPiece {
  src: string
  title: string
  gallery?: 'artworks'|'tennis'
}

interface ArtModalState {
  current: ArtPiece | null
  open: (piece: ArtPiece) => void
  close: () => void
}

/** 画作/照片大图弹窗（3D 画框点击 → DOM 弹层） */
export const useArtModal = create<ArtModalState>((set) => ({
  current: null,
  open: (piece) => {
    sfx.click()
    set({ current: piece })
  },
  close: () => {
    sfx.click()
    set({ current: null })
  },
}))
