import { create } from 'zustand'
import type { FocusId, FocusSpot } from '@/data/focusSpots'
type Stage='idle'|'approaching'|'active'|'returning'
interface Exploration {
 spot:FocusId|null;view:FocusSpot|null;stage:Stage;request:number;pickedShell:FocusId|null;swinging:boolean;artIndex:number;menu:boolean;
 begin:(id:FocusId,view?:FocusSpot)=>void;leave:()=>void;arrive:()=>void;reset:()=>void;
}
export const useExploration=create<Exploration>((set,get)=>({
 spot:null,view:null,stage:'idle',request:0,pickedShell:null,swinging:false,artIndex:0,menu:false,
 begin:(spot,view)=>set(s=>({spot,view:view??null,stage:'approaching',request:s.request+1,pickedShell:null,menu:false})),
 leave:()=>{if(get().spot)set(s=>({stage:'returning',request:s.request+1,pickedShell:null}))},
 arrive:()=>set({stage:'active'}),
 reset:()=>set(s=>({spot:null,view:null,stage:'idle',request:s.request+1,pickedShell:null,menu:false})),
}))
/** First click approaches; a second click performs the object's action only after arrival. */
export function approachObject(id:FocusId,action?:()=>void){
 const s=useExploration.getState()
 if(s.spot===id&&s.stage==='active')action?.()
 else if(s.stage!=='approaching')s.begin(id)
}
