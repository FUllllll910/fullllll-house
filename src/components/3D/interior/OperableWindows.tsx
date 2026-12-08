import { InteractionGlow } from '../InteractionGlow'
import { useRef } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { WALL_FACES, type Opening, type WallFace } from './buildingLayout'
import { CraftMaterial } from '../CraftMaterial'
import { useInterior } from '@/hooks/useInterior'
import { useStore } from '@/hooks/useStore'
const ui=(e:ThreeEvent<MouseEvent>)=>(e.nativeEvent.target as HTMLElement)?.closest?.('button,a,[role="dialog"],.indoor-panel')
function Sash({w,h,side,open}:{w:number;h:number;side:number;open:boolean}){
 const ref=useRef<THREE.Group>(null)
 useFrame((_,dt)=>{if(ref.current)ref.current.rotation.y=useStore.getState().reduceMotion?(open?side*1.23:0):THREE.MathUtils.damp(ref.current.rotation.y,open?side*1.23:0,7,dt)})
 return <group ref={ref} position={[side*w/2,0,0]}><group position={[-side*w/4,0,0]}>
  {[-1,1].map(s=><group key={s}><RoundedBox args={[.045,h,.065]} radius={.01} position={[s*(w/4-.023),0,0]}><CraftMaterial kind="paint" color="#ede1d7"/></RoundedBox><RoundedBox args={[w/2,.045,.065]} radius={.01} position={[0,s*(h/2-.023),0]}><CraftMaterial kind="paint" color="#ede1d7"/></RoundedBox></group>)}
  <mesh><planeGeometry args={[w/2-.07,h-.07]}/><meshStandardMaterial color="#b8d7df" transparent opacity={.15} roughness={.13} metalness={.12} side={THREE.DoubleSide} depthWrite={false}/></mesh>
  <mesh><boxGeometry args={[w/2-.05,.028,.05]}/><CraftMaterial kind="paint" color="#ece1d4"/></mesh>
  <mesh position={[-side*(w/4-.065),-.06,-.055]}><capsuleGeometry args={[.014,.09,4,8]}/><meshStandardMaterial color="#b29a78" metalness={.7} roughness={.35}/></mesh>
 </group></group>
}
function Glazing({face,hole}:{face:WallFace;hole:Opening}){
 const open=useInterior(s=>hole.id==='balcony'?s.balconyOpen:!!s.windows[hole.id])
 const w=hole.w,h=hole.y1-hole.y0
 const click=(e:ThreeEvent<MouseEvent>)=>{if(e.delta>5||ui(e))return;e.stopPropagation();if(hole.id==='balcony')useInterior.getState().toggleBalcony();else useInterior.getState().toggleWindow(hole.id)}
 return <group position={face.center} rotation={[0,face.angle,0]}><group position={[hole.c,(hole.y0+hole.y1)/2,0]} onClick={click} onPointerOver={()=>{document.body.style.cursor='pointer'}} onPointerOut={()=>{document.body.style.cursor=''}}>
  <InteractionGlow position={[0,-.06,-.1]} size={.2}/>
  {[-1,1].map(s=><group key={s}><RoundedBox args={[.09,h+.16,.28]} radius={.014} position={[s*(w/2+.045),0,0]} castShadow><CraftMaterial kind="paint" color="#e9e0d5"/></RoundedBox><RoundedBox args={[w+.18,.08,.28]} radius={.014} position={[0,s*(h/2+.04),0]} castShadow><CraftMaterial kind="paint" color="#e9e0d5"/></RoundedBox></group>)}
  <Sash w={w-.04} h={h-.04} side={-1} open={open}/><Sash w={w-.04} h={h-.04} side={1} open={open}/>
  {hole.kind==='window'&&<RoundedBox args={[w+.26,.07,.38]} radius={.018} position={[0,-h/2-.07,0]} castShadow><CraftMaterial color="#c9ae99"/></RoundedBox>}
 </group></group>
}
export function OperableWindows(){return <group>{WALL_FACES.flatMap(f=>f.holes.filter(h=>h.id!=='entry').map(h=><Glazing key={h.id} face={f} hole={h}/>))}</group>}
