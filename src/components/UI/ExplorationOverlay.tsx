import { useLittleMoments } from '@/hooks/useLittleMoments'
import { sfx } from '@/hooks/useAmbient'
import { useKeepsakes } from '@/hooks/useKeepsakes'
import { useBoatTour } from '@/hooks/useBoatTour'
import { startBoatRide } from './BoatTourOverlay'
import { useObservatory } from '@/hooks/useObservatory'
import { INFP_NOTE } from '@/data/observatory'
import { useEffect, useRef, useState } from 'react'
import { FOCUS_SPOTS, sandView, type FocusId } from '@/data/focusSpots'
import { useExploration } from '@/hooks/useExploration'
import { useSceneDetails } from '@/hooks/useSceneDetails'
import { useStore } from '@/hooks/useStore'
import { useObjectStory } from '@/hooks/useObjectStory'
import { useArtModal } from '@/hooks/useArtModal'
import { PATH_LAMPS } from '@/data/gardenLayout'
import { artworks } from '@/data/interior'
import { projects } from '@/data/projects'

export function ExplorationOverlay(){
 const {spot,view,stage,menu,artIndex,pickedShell,swinging}=useExploration()
 const sceneStatus=useStore(s=>s.sceneStatus),mode=useStore(s=>s.mode)
 const touring=useBoatTour(s=>s.open)
 const lamps=useKeepsakes(s=>s.lamps)
 const sand=useSceneDetails(s=>s.sandMode)
 const card=useRef<HTMLDivElement>(null),[collapsed,setCollapsed]=useState(false)
 useEffect(()=>setCollapsed(false),[spot])
 useEffect(()=>{if((sceneStatus==='error'||mode!=='exterior')&&useExploration.getState().spot){useExploration.getState().reset();useSceneDetails.setState({sandMode:false})}},[sceneStatus,mode])
 useEffect(()=>{
  if(stage==='active')card.current?.querySelector<HTMLButtonElement>('button')?.focus()
 },[stage,spot])
 useEffect(()=>{
  const close=(e:KeyboardEvent)=>{
   if(useKeepsakes.getState().dialog||useBoatTour.getState().open||useObservatory.getState().open||e.key!=='Escape'||useObjectStory.getState().selected||useArtModal.getState().current||useSceneDetails.getState().resumeOpen)return
   const s=useExploration.getState()
   if(!s.spot&&!s.menu)return
   e.preventDefault();e.stopImmediatePropagation()
   useSceneDetails.setState({sandMode:false})
   if(s.spot)s.leave();else useExploration.setState({menu:false})
  }
  window.addEventListener('keydown',close,true);return()=>window.removeEventListener('keydown',close,true)
 },[])
 if(touring||sceneStatus!=='ready'||mode!=='exterior')return null
 const nearbyLamps=PATH_LAMPS.map((p,i)=>({p,i})).filter(({p})=>!spot||Math.hypot(p[0]-(view??FOCUS_SPOTS[spot]).target[0],p[1]-(view??FOCUS_SPOTS[spot]).target[2])<4)
 const lampControls=nearbyLamps.length>0&&<details className="garden-lamp-controls"><summary>身边的小路灯</summary><div>{nearbyLamps.map(({i})=><button key={i} aria-pressed={lamps[i]??true} onClick={()=>useKeepsakes.getState().toggleLamp(i)}>路灯 {i+1} · {(lamps[i]??true)?'亮':'灭'}</button>)}</div></details>
 const begin=(id:FocusId)=>useExploration.getState().begin(id)
 if(!spot)return <div className="explore-launcher">
  {menu&&<div className="explore-menu" role="region" aria-label="选择近景地点">{Object.entries(FOCUS_SPOTS).filter(([id])=>!id.startsWith('shell-')).map(([id,s])=><button key={id} onClick={()=>begin(id as FocusId)}>{s.title}</button>)}{lampControls}</div>}
  <button aria-expanded={menu} onClick={()=>useExploration.setState({menu:!menu})}>走近看看</button>
 </div>
 const spec=view??FOCUS_SPOTS[spot],busy=stage!=='active'
 const story=(id:string)=>useObjectStory.getState().open(id)
 const shiftBeach=(direction:number)=>{
  const a=Math.atan2(spec.target[2],spec.target[0])+direction*.4
  useSceneDetails.setState({sandMode:false})
  useExploration.getState().begin('sand',sandView(Math.cos(a)*11.1,Math.sin(a)*11.1))
 }
 return <div ref={card} className={`explore-card context-panel${collapsed?' is-collapsed':''}`} role="region" aria-label={spec.title}>
  <div className="explore-top"><span>岛上的一个角落</span><button onClick={()=>{useSceneDetails.setState({sandMode:false});useExploration.getState().leave()}} disabled={stage==='returning'}>返回全景 · Esc</button></div>
  <header className="context-heading"><h2>{spec.title}</h2><button className="context-toggle" aria-expanded={!collapsed} onClick={()=>setCollapsed(!collapsed)}>{collapsed?'展开':'收起'}</button></header>{!collapsed&&<><p aria-live="polite">{busy?(stage==='returning'?'正在回到刚才的位置…':'正在走近…'):spec.hint}</p>
  <div className="explore-actions context-action-list" aria-busy={busy}>
   <button disabled={busy} onClick={()=>useExploration.getState().begin(spot,view??undefined)}>恢复交互视角</button>
   {(spot==='observatory'||spot==='starNote')&&<><button disabled={busy} onClick={()=>spot==='observatory'?useObservatory.getState().show():begin('observatory')}>{spot==='observatory'?'透过望远镜看白羊座':'走近天文望远镜'}</button><button disabled={busy} onClick={()=>spot==='starNote'?useArtModal.getState().open(INFP_NOTE):begin('starNote')}>{spot==='starNote'?'展开 INFP 纸条':'走近桌上的 INFP 纸条'}</button></>}
   {spot.startsWith('shell')&&<button disabled={busy} onClick={()=>useExploration.setState({pickedShell:pickedShell===spot?null:spot})}>{pickedShell===spot?'放回沙滩':'拿起贝壳'}</button>}
   {spot==='sand'&&<><button disabled={busy} aria-pressed={sand} onClick={()=>useSceneDetails.setState({sandMode:!sand})}>{sand?'写好了，环顾四周':'开始写字'}</button><button disabled={busy} onClick={()=>useSceneDetails.setState(s=>({clearSand:s.clearSand+1}))}>抚平沙面</button><button disabled={busy} onClick={()=>shiftBeach(-1)}>沿沙滩往左</button><button disabled={busy} onClick={()=>shiftBeach(1)}>沿沙滩往右</button></>}
   {spot==='swing'&&<button disabled={busy} aria-pressed={swinging} onClick={()=>useExploration.setState({swinging:!swinging})}>{swinging?'让秋千停下来':'轻轻摇动秋千'}</button>}
   {spot==='swing'&&<button disabled={busy} onClick={()=>begin('reading')}>看看桌上的猫咪救助日志</button>}
   {spot==='reading'&&<button disabled={busy} onClick={()=>useKeepsakes.getState().open('album')}>翻开猫咪救助日志</button>}
   {spot==='easel'&&<><button disabled={busy} onClick={()=>useExploration.setState({artIndex:(artIndex+1)%artworks.length})}>换一幅画</button><button disabled={busy} onClick={()=>useArtModal.getState().open({src:artworks[artIndex].big,title:artworks[artIndex].title,gallery:'artworks'})}>展开画册</button></>}
   {spot==='projects'&&projects.map(p=><button key={p.id} disabled={busy} onClick={()=>story(p.id)}>{p.title}</button>)}
   {spot==='dock'&&<button disabled={busy} onClick={()=>begin('boat')}>走近小木船</button>}
   {spot==='boat'&&<button disabled={busy} onClick={startBoatRide}>乘船环岛 · 实习经历</button>}
   {spot==='fire'&&<button disabled={busy} onClick={()=>story('skills')}>聊聊工具与技能</button>}
   {spot==='mailbox'&&<button disabled={busy} onClick={()=>{useExploration.getState().reset();useStore.getState().setSection('contact')}}>打开联系方式</button>}
   {spot==='seat'&&<button disabled={busy} onClick={()=>begin('reading')}>去看看猫咪救助日志</button>}
   {spot==='chime'&&<button disabled={busy} onClick={()=>{useLittleMoments.getState().ringChime();sfx.chime()}}>轻轻拨动风铃</button>}
   {spot==='chime'&&<button disabled={busy} onClick={()=>{useExploration.getState().reset();useStore.getState().enterHouse()}}>进屋参观</button>}
  </div>
  {!busy&&spot==='chime'&&<small>风铃会轻轻摇晃；打开右上角声音，可听到铃声。</small>}
  {!busy&&lampControls}
  <details className="context-disclosure" key={spot}><summary>去别处看看</summary><div className="context-action-list">{Object.entries(FOCUS_SPOTS).filter(([id])=>id!==spot&&!id.startsWith('shell-')&&id!=='shellRight').map(([id,s])=><button key={id} disabled={busy} onClick={()=>begin(id as FocusId)}>{s.title}</button>)}</div></details>
  {!busy&&<small>{sand?'按住拖动写字，点击“写好了”恢复转头。':'拖动 / 方向键环顾 · 点击物件进行互动'}</small>}
 </>}</div>
}
