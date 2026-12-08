import { useKeepsakes } from '@/hooks/useKeepsakes'
import { useEffect } from 'react'
import { ALBUM_AUDIO } from '@/data/albumAudio'
import { useRecordPlayer } from '@/hooks/useRecordPlayer'
import { useHobbyPlay, hushGuitar } from '@/hooks/useHobbyPlay'
import { useStore } from '@/hooks/useStore'
import { useInterior } from '@/hooks/useInterior'
import { useHomeActivities } from '@/hooks/useHomeActivities'
import { useArtModal } from '@/hooks/useArtModal'
import { useObjectStory } from '@/hooks/useObjectStory'
import { useSceneDetails } from '@/hooks/useSceneDetails'
let player:HTMLAudioElement|null=null
let serial=0
export function seekRecord(seconds:number){if(player&&Number.isFinite(player.duration))player.currentTime=Math.min(player.duration,Math.max(0,seconds))}
export async function toggleRecordPlayback(){
 const s=useRecordPlayer.getState();if(!player||!s.album||!ALBUM_AUDIO[s.album]||['idle','dropping','missing'].includes(s.stage))return
 if(s.stage==='playing'){player.pause();useRecordPlayer.setState({stage:'paused',message:'已暂停'});return}
 const id=serial
 try{if(s.stage==='error')player.load();await player.play();if(id===serial)useRecordPlayer.setState({stage:'playing',message:'正在播放'})}catch(error){if(id===serial){const blocked=error instanceof DOMException&&error.name==='NotAllowedError';useRecordPlayer.setState({stage:blocked?'paused':'error',message:blocked?'浏览器需要一次点击，请按播放继续。':'音频暂时无法读取，请重试或换一张唱片。'})}}
}
export function HouseMediaRuntime(){
 const stage=useRecordPlayer(s=>s.stage),album=useRecordPlayer(s=>s.album),revision=useRecordPlayer(s=>s.revision),volume=useRecordPlayer(s=>s.volume)
 useEffect(()=>{
  player=new Audio();player.preload='metadata';player.volume=useRecordPlayer.getState().volume
  const audio=player
  const time=()=>useRecordPlayer.setState({current:audio.currentTime,duration:Number.isFinite(audio.duration)?audio.duration:0})
  const ended=()=>useRecordPlayer.setState({stage:'paused',message:'这一面播完了，可以再次播放。'})
  const error=()=>{if(['loading','playing'].includes(useRecordPlayer.getState().stage))useRecordPlayer.setState({stage:'error',message:'音频暂时无法读取，请重试或换一张唱片。'})}
  audio.addEventListener('timeupdate',time);audio.addEventListener('loadedmetadata',time);audio.addEventListener('ended',ended);audio.addEventListener('error',error)
  return()=>{serial++;audio.pause();audio.removeAttribute('src');audio.load();audio.removeEventListener('timeupdate',time);audio.removeEventListener('loadedmetadata',time);audio.removeEventListener('ended',ended);audio.removeEventListener('error',error);player=null;hushGuitar()}
 },[])
 useEffect(()=>{serial++;if(player){player.pause();player.removeAttribute('src');player.load()}},[revision])
 useEffect(()=>{if(!player)return;if(stage==='loading'&&album&&ALBUM_AUDIO[album]){player.src=ALBUM_AUDIO[album]!;void toggleRecordPlayback()}if(['paused','missing','error','idle','dropping'].includes(stage))player.pause()},[stage,album])
 useEffect(()=>{if(player)player.volume=volume},[volume])
 useEffect(()=>{
  let last=performance.now()
  const stop=()=>{hushGuitar();useHobbyPlay.getState().stop();if(player&&!player.paused){player.pause();useRecordPlayer.setState({stage:'paused',message:'播放已暂停，回来后可继续。'})}}
  const visibility=()=>{if(document.hidden)stop()};document.addEventListener('visibilitychange',visibility)
  const timer=window.setInterval(()=>{const now=performance.now(),dt=(now-last)/1000;last=now;const room=useInterior.getState()
   if(document.hidden||useStore.getState().mode!=='interior'){stop();return}
   const blocked=useKeepsakes.getState().dialog||room.moving||room.tvOpen||useArtModal.getState().current||useObjectStory.getState().selected||useSceneDetails.getState().resumeOpen
   if(blocked)return
   useRecordPlayer.getState().advance(dt,useStore.getState().reduceMotion)
   if(room.nearby===room.place&&(room.place==='closet'||room.place==='tennis')&&useHomeActivities.getState().closetOpen)useHobbyPlay.getState().tick(dt)
   else if(useHobbyPlay.getState().tennis)useHobbyPlay.getState().stop()
  },50)
  return()=>{clearInterval(timer);document.removeEventListener('visibilitychange',visibility)}
 },[])
 return null
}
