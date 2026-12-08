import { create } from 'zustand'
export const useObjectStory = create<{selected: string | null; open: (id: string) => void; close: () => void}>((set) => ({
  selected: null,
  open: (selected) => set({selected}),
  close: () => set({selected: null}),
}))
