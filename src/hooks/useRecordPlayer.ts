import { create } from 'zustand'
import { ALBUM_AUDIO } from '../data/albumAudio.ts'
export type RecordStage='idle'|'dropping'|'loading'|'playing'|'paused'|'missing'|'error'
export const useRecordPlayer=create<{
 album:string|null;stage:RecordStage;progress:number;revision:number;volume:number;current:number;duration:number;message:string;
 select:(id:string)=>void;advance:(dt:number,reduced?:boolean)=>void;eject:()=>void;
}>((set,get)=>({
 album:null,stage:'idle',progress:0,revision:0,volume:.45,current:0,duration:0,message:'点一张床头专辑，让唱片落到唱盘上。',
 select:id=>{if(!(id in ALBUM_AUDIO))return;set(s=>({album:id,stage:'dropping',progress:0,revision:s.revision+1,current:0,duration:0,message:'唱片滑出封套，正在放到唱盘上…'}))},
 advance:(dt,reduced=false)=>{const s=get();if(s.stage!=='dropping')return;const progress=reduced?1:Math.min(1,s.progress+Math.min(dt,.1)/3.2);set({progress,...(progress===1?{stage:ALBUM_AUDIO[s.album!]?'loading':'missing',message:ALBUM_AUDIO[s.album!]?'正在准备播放…':'唱片已就位，等待添加这张专辑的音频。'}:{})})},
 eject:()=>set(s=>({album:null,stage:'idle',progress:0,revision:s.revision+1,current:0,duration:0,message:'唱片已收回，点另一张专辑试试。'})),
}))
