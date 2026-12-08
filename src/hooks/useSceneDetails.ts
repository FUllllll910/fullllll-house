import { create } from 'zustand'
export const useSceneDetails = create<{resumeOpen:boolean; sandMode:boolean;clearSand:number}>(()=>({resumeOpen:false,sandMode:false,clearSand:0}))
