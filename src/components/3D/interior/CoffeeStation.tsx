import { InteractionGlow } from '../InteractionGlow'
import { useArtModal } from '@/hooks/useArtModal'
import { useObjectStory } from '@/hooks/useObjectStory'
import { useSceneDetails } from '@/hooks/useSceneDetails'
import { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { useInterior } from '@/hooks/useInterior'
import { useStore } from '@/hooks/useStore'
import { indoorAction } from './indoorActions'
import { useHomeActivities } from '@/hooks/useHomeActivities'
import { COFFEE_ANCHOR, CUP_MACHINE, CUP_SCALE, coffeeCupPosition } from './roomLayout'
import { CraftMaterial } from '../CraftMaterial'
export function CoffeeStation(){
 const state=useHomeActivities(),cup=useRef<THREE.Group>(null)
 const coffee=useInterior(s=>s.coffee),revision=useInterior(s=>s.latteRevision),pattern=useInterior(s=>s.latte)
 const previous=useRef<THREE.Vector2|null>(null),jug=useRef<THREE.Group>(null),stream=useRef<THREE.Mesh>(null),tip=useRef(new THREE.Vector3(0,.199,0)),pour=useInterior(s=>s.pouring)
 const map=useMemo(()=>{const c=document.createElement('canvas');c.width=c.height=512;const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t},[])
 const shapes=useMemo(()=>({cup:new THREE.LatheGeometry([new THREE.Vector2(.09,0),new THREE.Vector2(.115,.015),new THREE.Vector2(.15,.16),new THREE.Vector2(.15,.19),new THREE.Vector2(.137,.19),new THREE.Vector2(.132,.16),new THREE.Vector2(.09,.025),new THREE.Vector2(0,.025)],48),saucer:new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.12,0),new THREE.Vector2(.23,.025),new THREE.Vector2(.235,.04),new THREE.Vector2(.19,.03),new THREE.Vector2(.1,.012),new THREE.Vector2(0,.012)],48)}),[])
 useEffect(()=>()=>{map.dispose();Object.values(shapes).forEach(g=>g.dispose())},[map,shapes])
 useEffect(()=>{
  const x=(map.image as HTMLCanvasElement).getContext('2d')!;x.clearRect(0,0,512,512)
  const gradient=x.createRadialGradient(240,230,12,256,256,256);gradient.addColorStop(0,'#b17b4c');gradient.addColorStop(.8,'#94613c');gradient.addColorStop(1,'#d2a06b');x.fillStyle=gradient;x.fillRect(0,0,512,512);x.fillStyle='#fff0d6';x.strokeStyle='#fff0d6'
  if(pattern==='heart'){x.beginPath();x.moveTo(256,366);x.bezierCurveTo(70,255,155,135,256,222);x.bezierCurveTo(357,135,442,255,256,366);x.fill()}
  if(pattern==='leaf'){for(let i=0;i<7;i++){const y=175+i*25,w=28+i*7;x.beginPath();x.ellipse(256-w*.55,y,w,12,-.3,0,Math.PI*2);x.ellipse(256+w*.55,y,w,12,.3,0,Math.PI*2);x.fill()}x.lineWidth=7;x.beginPath();x.moveTo(256,155);x.lineTo(256,375);x.stroke()}
  map.needsUpdate=true;previous.current=null
 },[map,revision,pattern])
 useEffect(()=>{const up=()=>{previous.current=null;useInterior.setState({pouring:false})};window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);return()=>{window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up)}},[])
 useFrame((_,dt)=>{
  if(cup.current)cup.current.position.lerp(state.brew==='latte'?new THREE.Vector3(...COFFEE_ANCHOR):state.brew==='transferring'?coffeeCupPosition(state.cupProgress):new THREE.Vector3(...CUP_MACHINE),!useStore.getState().reduceMotion&&(state.brew==='transferring'||state.brew==='latte')?1-Math.exp(-dt*14):1)
  if(jug.current){jug.current.rotation.z=THREE.MathUtils.damp(jug.current.rotation.z,pour?.65:0,8,dt);jug.current.position.y=THREE.MathUtils.damp(jug.current.position.y,pour?.4:.11,8,dt)}
  if(stream.current){const a=new THREE.Vector3(.23,.48,-.1),d=tip.current.clone().sub(a);stream.current.position.copy(a.add(tip.current).multiplyScalar(.5));stream.current.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());stream.current.scale.y=d.length()}
 })
 const draw=(e:ThreeEvent<PointerEvent>,start=false)=>{
  if(!coffee||state.brew!=='latte'||useArtModal.getState().current||useObjectStory.getState().selected||useSceneDetails.getState().resumeOpen||!e.uv||(e.nativeEvent.target as HTMLElement)?.closest?.('button,.indoor-panel,[role="dialog"]'))return
  e.stopPropagation();tip.current.set((e.uv.x-.5)*.264,.199,(.5-e.uv.y)*.264);const p=new THREE.Vector2(e.uv.x*512,(1-e.uv.y)*512)
  if(start){previous.current=p;useInterior.setState({pouring:true})}if(!previous.current)return
  const x=(map.image as HTMLCanvasElement).getContext('2d')!;x.lineWidth=18;x.lineCap='round';x.strokeStyle='#fff0d6';x.beginPath();x.moveTo(previous.current.x,previous.current.y);x.lineTo(p.x+.1,p.y);x.stroke();previous.current=p;map.needsUpdate=true
 }
 return <group>
  <group ref={cup} position={state.brew==='latte'?COFFEE_ANCHOR:CUP_MACHINE} scale={CUP_SCALE} {...indoorAction(()=>{if(!coffee)useInterior.getState().go(state.brew==='latte'?'coffee':'brewer')})}>
    <InteractionGlow position={[.13,.22,.08]} size={.22} enabled={!coffee}/>
   <group position={[0,.025,0]}><mesh geometry={shapes.cup} castShadow><meshStandardMaterial color="#efe4d9" roughness={.2} side={THREE.DoubleSide}/></mesh><mesh position={[.148,.105,0]}><torusGeometry args={[.065,.018,12,28]}/><meshStandardMaterial color="#efe4d9" roughness={.22}/></mesh>
    <mesh visible={state.brew!=='idle'&&state.brew!=='grinding'} rotation={[-Math.PI/2,0,0]} scale={[.7+.3*Math.max(0,Math.min(1,(state.brewTime-3)/5)),.7+.3*Math.max(0,Math.min(1,(state.brewTime-3)/5)),1]} position={[0,.035+.139*Math.max(0,Math.min(1,(state.brewTime-3)/5)),0]} onPointerDown={e=>draw(e,true)} onPointerMove={e=>draw(e)} onPointerLeave={()=>{previous.current=null;useInterior.setState({pouring:false})}}><circleGeometry args={[.132,48]}/><meshStandardMaterial map={map} roughness={.4}/></mesh>
   </group>
  </group>
  <group position={COFFEE_ANCHOR} scale={CUP_SCALE}>
  <mesh geometry={shapes.saucer} castShadow receiveShadow><meshStandardMaterial color="#e3d1de" roughness={.26}/></mesh>
  <mesh ref={stream} visible={pour}><cylinderGeometry args={[.005,.007,1,9]}/><meshStandardMaterial color="#fff2dc" roughness={.4}/></mesh>
  <group ref={jug} position={[.29,.11,-.1]}><mesh><cylinderGeometry args={[.07,.09,.2,32,1,true]}/><meshStandardMaterial color="#b8bcc2" metalness={.8} roughness={.22} side={THREE.DoubleSide}/></mesh><mesh position={[.085,0,0]}><torusGeometry args={[.055,.012,9,22]}/><meshStandardMaterial color="#b8bcc2" metalness={.8} roughness={.22}/></mesh></group>
  <group position={[-.23,.035,.07]} rotation={[0,.4,Math.PI/2]}><mesh><capsuleGeometry args={[.009,.25,5,12]}/><meshStandardMaterial color="#b7b3ac" metalness={.85} roughness={.22}/></mesh><mesh position={[0,-.16,0]} scale={[.03,.055,.007]}><sphereGeometry args={[1,16,12]}/><meshStandardMaterial color="#b7b3ac" metalness={.85} roughness={.2}/></mesh></group>
  <mesh position={[.32,-.002,.15]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.22,.25]}/><CraftMaterial kind="fabric" color="#d2bfcf"/></mesh>
 </group></group>
}
