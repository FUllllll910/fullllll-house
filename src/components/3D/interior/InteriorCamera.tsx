import { nearestIndoorPlace } from '@/data/interactionMenu'
import { useKeepsakes } from '@/hooks/useKeepsakes'
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { useHomeActivities } from '@/hooks/useHomeActivities'
import { useStore } from '@/hooks/useStore'
import { useInterior, indoorPosition } from '@/hooks/useInterior'
import { useArtModal } from '@/hooks/useArtModal'
import { useObjectStory } from '@/hooks/useObjectStory'
import { useSceneDetails } from '@/hooks/useSceneDetails'
import { actionRect, fitAction } from '../interactionFraming'
import { uprightLook } from './uprightCamera'
import { indoorView } from './interactionViews'
import { EYE_HEIGHT, NODES, walkFloor, interiorRoute } from './roomLayout'
export const indoorInput={forward:0,side:0}
const blocked=()=>!!useKeepsakes.getState().dialog||!!useArtModal.getState().current||!!useObjectStory.getState().selected||useSceneDetails.getState().resumeOpen||useInterior.getState().tvOpen
export function InteriorCamera(){
 const camera=useThree(s=>s.camera) as THREE.PerspectiveCamera,mode=useStore(s=>s.mode),request=useInterior(s=>s.request)
 const path=useRef<THREE.Vector3[]>([]),parked=useRef<string|null>(null),framed=useRef(false),frameAt=useRef(0),keys=useRef(new Set<string>()),wheel=useRef(0)
 const projection=useRef({fov:60,x:0,y:0}),finalLook=useRef(new THREE.Vector3()),returnFov=useRef(45)
 useEffect(()=>{
  if(mode!=='interior'){path.current=[];keys.current.clear();indoorInput.forward=indoorInput.side=0;return}
  parked.current=null;framed.current=false;camera.up.set(0,1,0);camera.clearViewOffset();returnFov.current=camera.fov;camera.fov=60;camera.updateProjectionMatrix();camera.position.set(...NODES.entry.p);camera.lookAt(...NODES.entry.look)
  return()=>{camera.up.set(0,1,0);camera.clearViewOffset();camera.fov=returnFov.current;camera.updateProjectionMatrix()}
 },[mode,camera])
 useEffect(()=>{
  if(useStore.getState().mode!=='interior'||!useInterior.getState().moving)return
  const s=useInterior.getState(),origin=parked.current?new THREE.Vector3(...NODES[parked.current].p):camera.position.clone()
  const route=interiorRoute(origin,s.place)
  if(!route.length){useInterior.setState({moving:false,message:'请先回到旁边的通道，再选择目的地。'});return}
  if(parked.current){const previous=indoorView(parked.current);route.unshift(...[...(previous.arrival??[]).slice(0,-1)].reverse().map(p=>new THREE.Vector3(...p)),new THREE.Vector3(...NODES[parked.current].p))}
  const view=indoorView(s.place);camera.up.set(...(view.up??[0,1,0]))
  if(view.arrival)route.push(...view.arrival.map(p=>new THREE.Vector3(...p)))
  if(s.place==='balcony'||camera.position.z>.65&&camera.position.y>6)useInterior.setState({balconyOpen:true})
  parked.current=null;framed.current=false;frameAt.current=0;path.current=route;finalLook.current.set(...view.target)
 },[request,camera])
 useEffect(()=>{
  const root=document.getElementById('app-root');if(!root)return
  let drag:{x:number;y:number;id:number}|null=null
  const can=()=>useStore.getState().mode==='interior'&&!blocked()&&!useInterior.getState().coffee&&!useInterior.getState().moving
  const ui=(t:EventTarget|null)=>(t as HTMLElement)?.closest?.('button,a,input,textarea,[role="dialog"],.indoor-panel,.indoor-pad')
  const down=(e:PointerEvent)=>{if(can()&&!ui(e.target))drag={x:e.clientX,y:e.clientY,id:e.pointerId}}
  const move=(e:PointerEvent)=>{if(!drag||drag.id!==e.pointerId||!can())return;const r=new THREE.Euler().setFromQuaternion(camera.quaternion,'YXZ');r.y-=(e.clientX-drag.x)*.003;r.x=THREE.MathUtils.clamp(r.x-(e.clientY-drag.y)*.003,-1.35,1.35);r.z=0;camera.quaternion.setFromEuler(r);drag={x:e.clientX,y:e.clientY,id:e.pointerId}}
  const up=()=>{drag=null;useInterior.setState({pouring:false})}
  const keyDown=(e:KeyboardEvent)=>{if(!can()||(e.target as HTMLElement)?.closest?.('input,textarea,[role="dialog"]')||e.ctrlKey||e.metaKey||e.altKey)return;if(['w','a','s','d','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)){keys.current.add(e.key);e.preventDefault()}}
  const keyUp=(e:KeyboardEvent)=>keys.current.delete(e.key)
  const onWheel=(e:WheelEvent)=>{if(can()&&!ui(e.target)){e.preventDefault();wheel.current=THREE.MathUtils.clamp(wheel.current-e.deltaY*.002,-1,1)}}
  const blur=()=>{drag=null;keys.current.clear();indoorInput.forward=indoorInput.side=0;wheel.current=0}
  root.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);window.addEventListener('keydown',keyDown);window.addEventListener('keyup',keyUp);root.addEventListener('wheel',onWheel,{passive:false});window.addEventListener('blur',blur)
  return()=>{root.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);window.removeEventListener('keydown',keyDown);window.removeEventListener('keyup',keyUp);root.removeEventListener('wheel',onWheel);window.removeEventListener('blur',blur)}
 },[camera])
 useFrame((_,delta)=>{
  if(useStore.getState().mode!=='interior')return
  Object.assign(indoorPosition,{x:camera.position.x,y:camera.position.y,z:camera.position.z})
  if(blocked())return
  const dt=Math.min(delta,.05),s=useInterior.getState()
  if(path.current.length||framed.current){
   const el=document.querySelector('canvas'),w=el?.clientWidth??1,h=el?.clientHeight??1
   if(performance.now()>frameAt.current){const panel=document.querySelector('.indoor-panel')?.getBoundingClientRect(),v=indoorView(s.place),probe=camera.clone();fitAction(probe,v.eye,v.target,v.points,w,h,actionRect(w,h,panel),v.fov,v.up);projection.current={fov:probe.fov,x:probe.view?.offsetX??0,y:probe.view?.offsetY??0};frameAt.current=performance.now()+300}
   const p=projection.current,k=useStore.getState().reduceMotion?1:1-Math.exp(-dt*8)
   camera.fov=THREE.MathUtils.lerp(camera.fov,p.fov,k);camera.setViewOffset(w,h,THREE.MathUtils.lerp(camera.view?.enabled?camera.view.offsetX:0,p.x,k),THREE.MathUtils.lerp(camera.view?.enabled?camera.view.offsetY:0,p.y,k),w,h);camera.updateProjectionMatrix()
  }
  if(path.current.length){
   const target=path.current[0],distance=camera.position.distanceTo(target),speed=useStore.getState().reduceMotion?1000:2
   camera.position.lerp(target,Math.min(1,speed*dt/Math.max(.001,distance)))
   const aligned=uprightLook(camera,finalLook.current,dt,useStore.getState().reduceMotion)
   if(distance<.03||speed*dt>=distance){camera.position.copy(target);if(path.current.length>1||aligned)path.current.shift()}
   if(!path.current.length){parked.current=indoorView(s.place).arrival?s.place:null;framed.current=true;frameAt.current=0;useInterior.setState({moving:false,nearby:s.place,coffee:s.place==='coffee',seated:s.place==='sofa'});if(s.exitAfter){useInterior.setState({exitAfter:false});useStore.setState({mode:'exiting'})}}
   return
  }
  if(useKeepsakes.getState().heldPlush||useKeepsakes.getState().returningPlush){keys.current.clear();wheel.current=0;indoorInput.forward=indoorInput.side=0;return}
  if(s.coffee||s.seated||parked.current)return
  const pressed=(...names:string[])=>names.some(k=>keys.current.has(k))?1:0
  const forward=pressed('w','ArrowUp')-pressed('s','ArrowDown')+indoorInput.forward+wheel.current,side=pressed('d','ArrowRight')-pressed('a','ArrowLeft')+indoorInput.side
  wheel.current*=Math.exp(-dt*7)
  if(Math.abs(forward)+Math.abs(side)<.001)return
  if(framed.current){framed.current=false;camera.clearViewOffset();camera.fov=60;camera.updateProjectionMatrix()}
  const d=camera.getWorldDirection(new THREE.Vector3());d.y=0;d.normalize();const right=new THREE.Vector3().crossVectors(d,new THREE.Vector3(0,1,0)),v=d.multiplyScalar(forward).addScaledVector(right,side).clampLength(0,1).multiplyScalar(dt*1.35)
  for(const axis of ['x','z'] as const){const p=camera.position.clone();p[axis]+=v[axis];const floor=walkFloor(p.x,p.z,camera.position.y-EYE_HEIGHT,s.balconyOpen,useHomeActivities.getState().closetOpen);if(floor!==undefined){camera.position[axis]=p[axis];camera.position.y=floor+EYE_HEIGHT}}
  const nearby=nearestIndoorPlace(camera.position,s.nearby);if(nearby!==s.nearby)useInterior.setState({nearby})
 })
 return null
}
