import { InteractionGlow } from './InteractionGlow'
import { useExploration, approachObject } from '@/hooks/useExploration'
import { sandView, type FocusId } from '@/data/focusSpots'
import { BEACH_SHELLS } from '@/data/beachLayout'
import { sandGeometry, SAND_MAP_SIZE } from './beachGeometry'
import { groundHeight } from './terrain'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'
import { Html } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useStore } from '@/hooks/useStore'
import { useSceneDetails } from '@/hooks/useSceneDetails'

/** A real sheet laid on the existing living-room table, not a new navigation kiosk. */
export function ResumeSheet(){
 const [hovered,setHovered]=useState(false)
 const map=useMemo(()=>{const c=document.createElement('canvas');c.width=512;c.height=720;const x=c.getContext('2d')!;x.fillStyle='#fff5e7';x.fillRect(0,0,512,720);x.fillStyle='#655274';x.font='bold 43px Georgia';x.fillText('CHENLU FU',40,80);x.font='20px sans-serif';x.fillText('PRODUCT · AI · DESIGN',40,126);x.fillStyle='#baa2cb';x.fillRect(40,158,430,4);for(let i=0;i<13;i++){x.fillStyle=i%4===0?'#ab91b9':'#c6bdc9';x.fillRect(40,200+i*33,i%4===0?200:410-i%3*20,7)}const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t},[])
 useEffect(()=>()=>map.dispose(),[map])
 return <group position={[1.65,2.887,-2.35]} rotation={[-Math.PI/2,0,.06]}>
  <mesh onClick={e=>{if(e.delta>5)return;e.stopPropagation();useSceneDetails.setState({resumeOpen:true})}} onPointerOver={e=>{e.stopPropagation();setHovered(true);document.body.style.cursor='pointer'}} onPointerOut={()=>{setHovered(false);document.body.style.cursor=''}}>
   <planeGeometry args={[.36,.62]}/><meshBasicMaterial map={map} side={THREE.DoubleSide}/>
  </mesh>
  {hovered&&<Html position={[0,.4,.05]} center style={{pointerEvents:'none'}}><span className="quiet-hint">拿起简历</span></Html>}
 </group>
}
function Shell({position,color,id,scale=1}:{position:[number,number,number];color:string;id:FocusId;scale?:number}){
 const picked=useExploration(s=>s.pickedShell===id);const ref=useRef<THREE.Group>(null);const paused=useStore(s=>s.reduceMotion)
 useFrame((_,dt)=>{if(!ref.current)return;ref.current.position.y=THREE.MathUtils.damp(ref.current.position.y,picked?.6:0,6,dt);if(picked&&!paused)ref.current.rotation.y+=dt*.7})
 return <group position={[position[0],groundHeight(position[0],position[2])+.055,position[2]]}><group ref={ref} scale={scale} onClick={e=>{if(e.delta>5)return;e.stopPropagation();approachObject(id,()=>useExploration.setState({pickedShell:picked?null:id}))}} onPointerOver={e=>{e.stopPropagation();document.body.style.cursor='pointer'}} onPointerOut={()=>{document.body.style.cursor=''}}>
  <InteractionGlow mode="exterior" position={[.12,.11,.02]} size={.23} enabled={!picked}/>
  <group rotation={[-Math.PI/2,0,.2]}>{Array.from({length:9},(_,i)=>{const a=(i/8-.5)*2.3;return <mesh key={i} position={[Math.sin(a)*.1,Math.cos(a)*.1,0]} rotation={[0,0,-a]} scale={[.055,.23,.05]} castShadow><sphereGeometry args={[1,10,8]}/><celMaterial color={color}/></mesh>})}</group>
 </group>{picked&&<Html center position={[0,1.1,0]} style={{pointerEvents:'none'}}><span className="quiet-hint">一枚海边的小纪念</span></Html>}</group>
}
function SandWriting(){
 const surface=useMemo(sandGeometry,[])
 useEffect(()=>()=>surface.dispose(),[surface])
 const active=useSceneDetails(s=>s.sandMode),clear=useSceneDetails(s=>s.clearSand)
 const previous=useRef<{x:number;y:number;id:number}|null>(null)
 const map=useMemo(()=>{const c=document.createElement('canvas');c.width=SAND_MAP_SIZE;c.height=SAND_MAP_SIZE;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t},[])
 useEffect(()=>()=>map.dispose(),[map])
 useEffect(()=>{(map.image as HTMLCanvasElement).getContext('2d')!.clearRect(0,0,SAND_MAP_SIZE,SAND_MAP_SIZE);map.needsUpdate=true},[clear,map])
 useEffect(()=>{previous.current=null},[active])
 useEffect(()=>{const stop=()=>{previous.current=null};window.addEventListener('pointerup',stop);window.addEventListener('pointercancel',stop);window.addEventListener('blur',stop);return()=>{window.removeEventListener('pointerup',stop);window.removeEventListener('pointercancel',stop);window.removeEventListener('blur',stop)}},[])
 const fromUI=(e:ThreeEvent<PointerEvent|MouseEvent>)=>(e.nativeEvent.target as HTMLElement)?.closest?.('button,a,[role="dialog"],.explore-card')
 const draw=(e:ThreeEvent<PointerEvent>,start=false)=>{
  if(!active||!e.uv||fromUI(e)||(!start&&previous.current?.id!==e.pointerId))return
  e.stopPropagation()
  const x=e.uv.x*SAND_MAP_SIZE,y=(1-e.uv.y)*SAND_MAP_SIZE,ctx=(map.image as HTMLCanvasElement).getContext('2d')!
  if(start)previous.current={x,y,id:e.pointerId}
  if(!previous.current)return
  ctx.lineWidth=5;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#997876';ctx.shadowColor='#ffe2bd';ctx.shadowBlur=1;ctx.shadowOffsetY=2
  ctx.beginPath();ctx.moveTo(previous.current.x,previous.current.y);ctx.lineTo(x+(start?.1:0),y);ctx.stroke();map.needsUpdate=true;previous.current={x,y,id:e.pointerId}
 }
 return <group><InteractionGlow mode="exterior" position={[-2.65,groundHeight(-2.65,10.6)+.2,10.6]} size={.35} enabled={!active}/><mesh geometry={surface} onPointerDown={e=>draw(e,true)} onPointerMove={e=>draw(e)} onPointerUp={()=>{previous.current=null}} onPointerLeave={()=>{previous.current=null;document.body.style.cursor=''}} onPointerOver={()=>{document.body.style.cursor=active?'crosshair':'pointer'}} onClick={e=>{
  if(fromUI(e))return;e.stopPropagation();if(active||e.delta>5)return
  useExploration.getState().begin('sand',sandView(e.point.x,e.point.z))
 }}>
  <meshBasicMaterial map={map} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-1}/>
 </mesh>
 <mesh position={[-2.65,groundHeight(-2.65,10.6)+.06,10.6]} rotation={[0,0,1.2]} onClick={e=>{e.stopPropagation();approachObject('sand',()=>useSceneDetails.setState({sandMode:true}))}}><cylinderGeometry args={[.025,.035,.65,7]}/><celMaterial color="#9e8190"/></mesh>
 </group>
}
export function QuietEasterEggs(){
 const mode=useStore(s=>s.mode)
 if(mode!=='exterior')return null
 return <group>{BEACH_SHELLS.map(s=><Shell key={s.id} id={s.id} position={[s.x,0,s.z]} color={s.color} scale={s.scale}/>)}<SandWriting/></group>
}

/** Small modeling refinements respect existing doorways, furniture and tour aisles. */
export function BuildingDetails(){return <group>

 {[-2.15,2.15].map(x=><group key={x} position={[x,2.63,1.46]}>
  <mesh castShadow><boxGeometry args={[1.27,.23,.3]}/><celMaterial color="#af95be"/></mesh>
  {[-.45,-.22,0,.25,.46].map((dx,i)=><group key={dx} position={[dx,.12,0]}>
   <mesh position={[0,.12,0]}><cylinderGeometry args={[.012,.015,.25,5]}/><celMaterial color="#78a08b"/></mesh>
   {[0,1,2,3,4].map(k=><mesh key={k} position={[Math.cos(k*1.257)*.065,.26,Math.sin(k*1.257)*.065]} scale={[1,.5,1]}><sphereGeometry args={[.055,7,5]}/><celMaterial color={i%2?'#d9b6d2':'#dfdcc0'}/></mesh>)}
  </group>)}
 </group>)}
 </group>}
