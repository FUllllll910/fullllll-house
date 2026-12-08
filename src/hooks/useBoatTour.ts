import { create } from 'zustand'
export type BoatPhase='boarding'|'sailing'|'returning'|'complete'
interface BoatTour {
 open:boolean;phase:BoatPhase;progress:number;paused:boolean;ending:boolean;
 start:(reduced?:boolean)=>void;finish:()=>void;reset:()=>void
}
export const useBoatTour=create<BoatTour>((set,get)=>({
 open:false,phase:'boarding',progress:0,paused:false,ending:false,
 start:(reduced=false)=>{if(!get().open)set({open:true,phase:'boarding',progress:0,paused:reduced,ending:false})},
 finish:()=>set({ending:true,paused:false}),
 reset:()=>set({open:false,phase:'boarding',progress:0,paused:false,ending:false}),
}))
