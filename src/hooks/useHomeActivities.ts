import { create } from 'zustand'
import { nookDoorSweep } from '../components/3D/interior/roomLayout.ts'
import { indoorPosition, useInterior } from './useInterior.ts'
export type EggStage='cold'|'warming'|'hot'|'frying'|'served'|'burnt'
export type BrewStage='idle'|'grinding'|'pouring'|'ready'|'transferring'|'latte'
export const useHomeActivities=create<{
 egg:EggStage;eggTime:number;oil:boolean;seasoned:boolean;flipped:boolean;result:string;
 brew:BrewStage;brewTime:number;cupProgress:number;closetOpen:boolean;hobby:string;
 heat:()=>void;addOil:()=>void;crack:()=>void;season:()=>void;flip:()=>void;serve:()=>void;resetEgg:()=>void;
 transferCup:()=>void;resetCoffee:()=>void;toggleCloset:()=>void;startBrew:()=>void;tick:(dt:number,cook:boolean,brew:boolean)=>void;
}>((set,get)=>({
 egg:'cold',eggTime:0,oil:false,seasoned:false,flipped:false,result:'',brew:'idle',brewTime:0,cupProgress:0,closetOpen:false,hobby:'',
 heat:()=>{if(get().egg==='cold')set({egg:'warming',eggTime:0})},
 addOil:()=>{if(get().egg==='hot')set({oil:true})},
 crack:()=>{if(get().egg==='hot'&&get().oil)set({egg:'frying',eggTime:0})},
 season:()=>{if(get().egg==='frying')set({seasoned:true})},
 flip:()=>{if(get().egg==='frying'&&get().eggTime>=4)set({flipped:true})},
 serve:()=>{const s=get();if(s.egg!=='frying')return;set({egg:'served',result:s.eggTime<7?'蛋白还没凝固，下次再煎一会儿。':s.eggTime<=13?`边缘微脆，蛋黄刚刚好！${s.seasoned?'再加一点香料，完美。':''}`:'火候偏老，下次早一点装盘。'})},
 resetEgg:()=>set({egg:'cold',eggTime:0,oil:false,seasoned:false,flipped:false,result:''}),
 toggleCloset:()=>{const p=indoorPosition;if(p.y<4.9&&nookDoorSweep(p.x,p.z)){useInterior.setState({message:'先向旁边退一步，给隔间门留出打开的空间。'});return}set(s=>({closetOpen:!s.closetOpen}));useInterior.setState({message:''})},
 transferCup:()=>{if(get().brew==='ready')set({brew:'transferring',cupProgress:0})},
 resetCoffee:()=>{set({brew:'idle',brewTime:0,cupProgress:0});const r=useInterior.getState();useInterior.setState({latte:'free',latteRevision:r.latteRevision+1});r.go('brewer')},
 startBrew:()=>{if(get().brew==='idle')set({brew:'grinding',brewTime:0,cupProgress:0})},
 tick:(dt,cook,brew)=>set(s=>{
  const patch:Partial<typeof s>={};dt=Math.min(Math.max(dt,0),.25)
  if(cook&&(s.egg==='warming'||s.egg==='frying')){patch.eggTime=s.eggTime+dt;if(s.egg==='warming'&&patch.eggTime>=2.5){patch.egg='hot';patch.eggTime=0}if(s.egg==='frying'&&patch.eggTime>=18){patch.egg='burnt';patch.result='煎得太久了，清理锅子再试一次吧。'}}
  if(brew&&(s.brew==='grinding'||s.brew==='pouring')){patch.brewTime=s.brewTime+dt;if(patch.brewTime>=3)patch.brew='pouring';if(patch.brewTime>=8){patch.brew='ready';patch.brewTime=8}}
  if(brew&&s.brew==='transferring'){patch.cupProgress=Math.min(1,s.cupProgress+dt/2.4);if(patch.cupProgress>=1)patch.brew='latte'}
  return Object.keys(patch).length?patch:s
 }),
}))
