import { create } from 'zustand'
import type { PlushId } from '@/data/keepsakes'
interface Keepsakes {
 dialog:'album'|'certificates'|null;heldPlush:PlushId|null;pendingPlush:PlushId|null;returningPlush:PlushId|null;plushTurn:number;
 lamps:Record<number,boolean>;open:(dialog:'album'|'certificates')=>void;close:()=>void;toggleLamp:(id:number)=>void;putDown:()=>void;finishReturn:(id:PlushId)=>void
}
export const useKeepsakes=create<Keepsakes>((set)=>({
 dialog:null,heldPlush:null,pendingPlush:null,returningPlush:null,plushTurn:0,lamps:{},
 open:dialog=>set({dialog}),close:()=>set({dialog:null}),
 toggleLamp:id=>set(s=>({lamps:{...s.lamps,[id]:!(s.lamps[id]??true)}})),
 putDown:()=>set(s=>({returningPlush:s.heldPlush??s.returningPlush,heldPlush:null,pendingPlush:null,plushTurn:0})),
 finishReturn:id=>set(s=>s.returningPlush===id?{returningPlush:null}:{}),
}))
