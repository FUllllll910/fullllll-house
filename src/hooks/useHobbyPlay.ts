import { create } from 'zustand'
export const GUITAR_NOTES=[{name:'E2',hz:82.41},{name:'A2',hz:110},{name:'D3',hz:146.83},{name:'G3',hz:196},{name:'B3',hz:246.94},{name:'E4',hz:329.63}]
let context:AudioContext|null=null
const voices=new Set<AudioBufferSourceNode>()
export function hushGuitar(){for(const v of voices){try{v.stop()}catch{/* already stopped */}}voices.clear()}
async function sound(frequency:number){
 try{
  context??=new AudioContext();if(context.state==='suspended')await context.resume()
  const length=Math.floor(context.sampleRate*1.65),buffer=context.createBuffer(1,length,context.sampleRate),data=buffer.getChannelData(0),period=Math.round(context.sampleRate/frequency)
  for(let i=0;i<period;i++)data[i]=(Math.random()*2-1)*.32
  for(let i=period;i<length;i++)data[i]=.497*(data[i-period]+data[i-period+1])
  const source=context.createBufferSource(),gain=context.createGain();gain.gain.value=.32;source.buffer=buffer;source.connect(gain);gain.connect(context.destination);source.onended=()=>{voices.delete(source);source.disconnect();gain.disconnect()};voices.add(source);source.start()
  return true
 }catch{return false}
}
export const useHobbyPlay=create<{
 string:number;pluckId:number;muted:boolean;note:string;tennis:boolean;phase:number;score:number;best:number;feedback:string;
 pluck:(i:number)=>void;startTennis:()=>void;hit:()=>void;tick:(dt:number)=>void;stop:()=>void;
}>((set,get)=>({
 string:-1,pluckId:0,muted:false,note:'点琴弦或下方音符，试着弹几个音。',tennis:false,phase:0,score:0,best:0,feedback:'点击开始，球落进绿色击球区时接住。',
 pluck:i=>{if(i<0||i>=GUITAR_NOTES.length)return;set(s=>({string:i,pluckId:s.pluckId+1,note:GUITAR_NOTES[i].name}));if(!get().muted)void sound(GUITAR_NOTES[i].hz).then(ok=>{if(!ok)set({note:'浏览器未允许声音，请再次点击音符。'})})},
 startTennis:()=>set({tennis:true,phase:0,score:0,feedback:'看准球落下来的时机！'}),
 hit:()=>{const s=get();if(!s.tennis)return;if(s.phase>=.7&&s.phase<=1){const n=s.score+1;set({score:n,best:Math.max(s.best,n),phase:0,feedback:`接住了！连续 ${n} 次`})}else set({tennis:false,feedback:'挥早了，再试一次。'})},
 tick:dt=>{const s=get();if(!s.tennis)return;const next=s.phase+Math.min(dt,.1)/(1.5-Math.min(s.score,8)*.06);if(next>1)set({tennis:false,phase:1,feedback:'球落地了，再来一轮。'});else set({phase:next})},
 stop:()=>{hushGuitar();if(get().tennis)set({tennis:false})},
}))
