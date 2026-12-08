import { create } from 'zustand'

/** Small, repeatable interactions. Progress is clamped so background tabs cannot jump. */
export const useLittleMoments = create<{
  deskLampOn: boolean
  watering: boolean
  waterProgress: number
  waterCount: number
  pillows: [number, number]
  chimeStrike: number
  toggleDeskLamp: () => void
  waterPlant: () => void
  tickWater: (dt: number, reduced: boolean) => void
  patPillow: (index: number) => void
  tickPillow: (index: number, dt: number, reduced: boolean) => void
  ringChime: () => void
}>((set, get) => ({
  deskLampOn: true, watering: false, waterProgress: 0, waterCount: 0,
  pillows: [1, 1], chimeStrike: 0,
  toggleDeskLamp: () => set(s => ({ deskLampOn: !s.deskLampOn })),
  waterPlant: () => { if (!get().watering) set({ watering: true, waterProgress: 0 }) },
  tickWater: (dt, reduced) => {
    const s = get(); if (!s.watering) return
    const progress = reduced ? 1 : Math.min(1, s.waterProgress + Math.max(0, Math.min(dt, .1)) / 2.4)
    set({ waterProgress: progress, watering: progress < 1, waterCount: s.waterCount + (progress === 1 ? 1 : 0) })
  },
  patPillow: index => {
    if (index !== 0 && index !== 1 || get().pillows[index] < 1) return
    const pillows = [...get().pillows] as [number, number]; pillows[index] = 0; set({ pillows })
  },
  tickPillow: (index, dt, reduced) => {
    if (index !== 0 && index !== 1 || get().pillows[index] >= 1) return
    const pillows = [...get().pillows] as [number, number]
    pillows[index] = reduced ? 1 : Math.min(1, pillows[index] + Math.max(0, Math.min(dt, .1)) / .85)
    set({ pillows })
  },
  ringChime: () => set(s => ({ chimeStrike: s.chimeStrike + 1 })),
}))
