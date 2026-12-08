import { InteractionGlow } from './InteractionGlow'
import { useMemo, useEffect, useState } from 'react'
import { Html, RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { useKeepsakes } from '@/hooks/useKeepsakes'
import { useStore } from '@/hooks/useStore'
import { ALBUM_TITLE } from '@/data/keepsakes'
import { PATH_LAMPS } from '@/data/gardenLayout'
import { groundHeight } from './terrain'
import { CraftMaterial } from './CraftMaterial'
export function keepsakeTexture(kind:'album'|'certificates'){
 const c=document.createElement('canvas');c.width=768;c.height=576;const ctx=c.getContext('2d')!
 const album=kind==='album';ctx.fillStyle=album?'#76567f':'#f1e8e0';ctx.fillRect(0,0,c.width,c.height)
 ctx.strokeStyle=album?'#ddc0d7':'#b6a0b2';ctx.lineWidth=4;ctx.strokeRect(35,35,698,506)
 ctx.fillStyle=album?'#f8e8f3':'#60466e';ctx.textAlign='center';ctx.font=album?'bold 66px sans-serif':'bold 55px sans-serif';ctx.fillText(album?ALBUM_TITLE:'我的证书',384,174)
 ctx.font='26px sans-serif';ctx.fillText(album?'和小猫们相遇的日常':'武汉大学 · 荣誉与校园经历',384,232)
 if(album){ctx.strokeRect(264,296,240,150);ctx.beginPath();ctx.moveTo(276,430);ctx.lineTo(340,360);ctx.lineTo(385,398);ctx.lineTo(430,344);ctx.lineTo(492,430);ctx.stroke();ctx.beginPath();ctx.arc(310,332,12,0,Math.PI*2);ctx.stroke()}
 else{ctx.font='27px sans-serif';['优秀学生','优秀共青团员','社会活动积极分子','运动会裁判'].forEach((t,i)=>ctx.fillText(t,384,306+i*43))}
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;return texture
}
export function AlbumBook(){const t=useMemo(()=>keepsakeTexture('album'),[]);useEffect(()=>()=>t.dispose(),[t]);return <group position={[.1,.087,.05]} rotation={[0,-.15,0]}>
 <RoundedBox args={[.43,.055,.49]} radius={.015} castShadow><CraftMaterial kind="fabric" color="#76567f"/></RoundedBox>
 <RoundedBox args={[.39,.032,.45]} radius={.008} position={[.01,.018,0]}><meshStandardMaterial color="#eee4d8" roughness={1}/></RoundedBox>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,.039,0]}><planeGeometry args={[.425,.485]}/><meshStandardMaterial map={t} roughness={.9}/></mesh>
 {[-.012,0,.012].map(y=><mesh key={y} position={[.209,y+.015,0]}><boxGeometry args={[.002,.001,.43]}/><meshStandardMaterial color="#c5b6b2"/></mesh>)}
 <mesh position={[-.2,.005,0]}><boxGeometry args={[.038,.069,.49]}/><CraftMaterial kind="fabric" color="#63436d"/></mesh>
 </group>}
export function PathLamp({index}:{index:number}){
 const on=useKeepsakes(s=>s.lamps[index]??true),[hover,setHover]=useState(false),[x,z]=PATH_LAMPS[index]
 return <group position={[x,groundHeight(x,z),z]} onClick={e=>{if(e.delta>5||useStore.getState().mode!=='exterior'||useKeepsakes.getState().dialog)return;e.stopPropagation();useKeepsakes.getState().toggleLamp(index)}} onPointerOver={e=>{e.stopPropagation();setHover(true);document.body.style.cursor='pointer'}} onPointerOut={()=>{setHover(false);document.body.style.cursor=''}}>
  <InteractionGlow mode="exterior" position={[.18,.98,0]} size={.25} hovered={hover}/>
  <mesh position={[0,.3,0]} castShadow><boxGeometry args={[.1,.6,.1]}/><CraftMaterial kind="paint" color="#766781"/></mesh>
  {[.565,.855].map(y=><mesh key={y} position={[0,y,0]}><boxGeometry args={[.29,.035,.29]}/><CraftMaterial color="#aa8c9c"/></mesh>)}
  {[-1,1].flatMap(a=>[-1,1].map(b=><mesh key={`${a}-${b}`} position={[a*.126,.71,b*.126]}><boxGeometry args={[.022,.29,.022]}/><meshStandardMaterial color="#766781"/></mesh>))}
  {[0,1,2,3].map(i=><mesh key={i} position={[Math.sin(i*Math.PI/2)*.133,.71,Math.cos(i*Math.PI/2)*.133]} rotation={[0,i*Math.PI/2,0]}><planeGeometry args={[.23,.25]}/><meshStandardMaterial color={on?'#f6dba8':'#796d88'} emissive="#ffd49e" emissiveIntensity={on?.7:0} transparent opacity={on?.55:.35} side={THREE.DoubleSide} depthWrite={false}/></mesh>)}
  <mesh position={[0,.72,0]}><sphereGeometry args={[.064,12,10]}/><meshStandardMaterial color={on?'#ffe8bd':'#b7aab9'} emissive="#ffd29c" emissiveIntensity={on?2.4:0}/></mesh>
  <mesh position={[0,.94,0]} rotation={[0,Math.PI/4,0]} castShadow><coneGeometry args={[.24,.18,4]}/><CraftMaterial color="#766781"/></mesh>
  <pointLight position={[0,.74,0]} color="#ffd6a6" intensity={on?1.7:0} distance={3.2} decay={2}/>
  <mesh position={[0,.65,0]}><boxGeometry args={[.43,.75,.43]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh>
  {hover&&<Html center position={[0,1.2,0]} zIndexRange={[8,0]} style={{pointerEvents:'none'}}><span className="quiet-hint">{on?'关掉这盏灯':'点亮这盏灯'}</span></Html>}
 </group>
}
