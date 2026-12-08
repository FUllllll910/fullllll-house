import { useKeepsakes } from '@/hooks/useKeepsakes'
import { useBoatTour } from '@/hooks/useBoatTour'
import { useObservatory } from '@/hooks/useObservatory'
import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import gsap from 'gsap'
import type { OrbitControls } from 'three-stdlib'
import { useExploration } from '@/hooks/useExploration'
import { FOCUS_SPOTS } from '@/data/focusSpots'
import { useStore } from '@/hooks/useStore'
import { useSceneDetails } from '@/hooks/useSceneDetails'
import { useObjectStory } from '@/hooks/useObjectStory'
import { useArtModal } from '@/hooks/useArtModal'
import { actionRect, fitAction } from './interactionFraming'
import { outdoorActionPoints } from './outdoorActionViews'
import { focusRoute } from './focusRoute'

type Pose={p:THREE.Vector3;t:THREE.Vector3;fov:number}
export function FocusCamera(){
 const {camera,controls}=useThree()
 const orbit=controls as OrbitControls|undefined
 const request=useExploration(s=>s.request)
 const saved=useRef<Pose|null>(null),frameAt=useRef(0)
 const baseLook=useRef(new THREE.Euler(0,0,0,'YXZ'))
 const offset=useRef({yaw:0,pitch:0})
 useEffect(()=>{
  const s=useExploration.getState(),cam=camera as THREE.PerspectiveCamera
  if(!s.spot){cam.clearViewOffset();if(saved.current){cam.fov=saved.current.fov;cam.updateProjectionMatrix()}saved.current=null;return}
  if(!orbit||useStore.getState().mode!=='exterior')return
  useSceneDetails.setState({sandMode:false})
  if(!saved.current)saved.current={p:cam.position.clone(),t:orbit.target.clone(),fov:cam.fov}
  const spec=s.view??FOCUS_SPOTS[s.spot],returning=s.stage==='returning'
  const destination=returning?saved.current:{p:new THREE.Vector3(...spec.eye),t:new THREE.Vector3(...spec.target),fov:spec.fov}
  const offsetFrom={x:cam.view?.enabled?cam.view.offsetX:0,y:cam.view?.enabled?cam.view.offsetY:0},offsetTo={x:0,y:0},canvas=document.querySelector('canvas'),w=canvas?.clientWidth??1,h=canvas?.clientHeight??1
  if(!returning){const probe=cam.clone();fitAction(probe,spec.eye,spec.target,outdoorActionPoints(s.spot,spec),w,h,actionRect(w,h,document.querySelector('.explore-card')?.getBoundingClientRect()),spec.fov);destination.fov=probe.fov;offsetTo.x=probe.view?.offsetX??0;offsetTo.y=probe.view?.offsetY??0}
  frameAt.current=0
  const origin={p:cam.position.clone(),t:orbit.target.clone(),fov:cam.fov}
  // The visitor may have turned their head since arrival; start from that look direction.
  const lookDistance=Math.max(1,origin.p.distanceTo(origin.t))
  origin.t.copy(cam.getWorldDirection(new THREE.Vector3()).multiplyScalar(lookDistance).add(origin.p))
  const route=focusRoute(origin.p,destination.p)
  const lengths=route.slice(1).map((p,i)=>p.distanceTo(route[i]))
  const total=lengths.reduce((a,b)=>a+b,0)
  const cursor={value:0}
  const update=()=>{
   let distance=cursor.value*total,segment=0
   while(segment<lengths.length-1&&distance>lengths[segment])distance-=lengths[segment++]
   cam.position.lerpVectors(route[segment],route[segment+1],Math.min(1,distance/Math.max(.001,lengths[segment])))
   orbit.target.lerpVectors(origin.t,destination.t,cursor.value)
   cam.setViewOffset(w,h,THREE.MathUtils.lerp(offsetFrom.x,offsetTo.x,cursor.value),THREE.MathUtils.lerp(offsetFrom.y,offsetTo.y,cursor.value),w,h);cam.fov=THREE.MathUtils.lerp(origin.fov,destination.fov,cursor.value);cam.updateProjectionMatrix();cam.lookAt(orbit.target)
  }
  const finish=()=>{
   cam.position.copy(destination.p);orbit.target.copy(destination.t);cam.fov=destination.fov;cam.updateProjectionMatrix();cam.lookAt(destination.t)
   if(returning){saved.current=null;useExploration.getState().reset()}
   else{baseLook.current.setFromQuaternion(cam.quaternion,'YXZ');offset.current={yaw:0,pitch:0};useExploration.getState().arrive()}
  }
  if(useStore.getState().reduceMotion){cursor.value=1;update();finish();return}
  const tween=gsap.to(cursor,{value:1,duration:route.length>2?2.5:1.65,ease:'power2.inOut',onUpdate:update,onComplete:finish})
  return()=>{tween.kill()}
 },[request,camera,orbit])
 useFrame(()=>{
  if(useBoatTour.getState().open&&useBoatTour.getState().phase!=='boarding')return
  const s=useExploration.getState();if(s.stage!=='active'||!s.spot||performance.now()<frameAt.current)return
  const el=document.querySelector('canvas'),panel=document.querySelector('.explore-card')?.getBoundingClientRect(),spec=s.view??FOCUS_SPOTS[s.spot]
  if(el){const w=el.clientWidth,h=el.clientHeight;fitAction(camera as THREE.PerspectiveCamera,spec.eye,spec.target,outdoorActionPoints(s.spot,spec),w,h,actionRect(w,h,panel),spec.fov)}
  frameAt.current=performance.now()+300
 })
 useEffect(()=>{
  const root=document.getElementById('app-root');if(!root)return
  let previous:{x:number;y:number;id:number}|null=null
  const canLook=()=>!useKeepsakes.getState().dialog&&!useBoatTour.getState().open&&!useObservatory.getState().open&&useExploration.getState().stage==='active'&&!useSceneDetails.getState().sandMode&&!useSceneDetails.getState().resumeOpen&&!useObjectStory.getState().selected&&!useArtModal.getState().current
  const apply=(dx:number,dy:number)=>{
   offset.current.yaw=THREE.MathUtils.clamp(offset.current.yaw-dx*.003,-.65,.65)
   offset.current.pitch=THREE.MathUtils.clamp(offset.current.pitch-dy*.003,-.4,.4)
   const e=baseLook.current.clone();e.y+=offset.current.yaw;e.x=THREE.MathUtils.clamp(e.x+offset.current.pitch,-1.45,1.45);camera.quaternion.setFromEuler(e)
  }
  const down=(e:PointerEvent)=>{if(!canLook()||(e.target as HTMLElement).closest('button,a,[role="dialog"],.explore-card,input,textarea'))return;previous={x:e.clientX,y:e.clientY,id:e.pointerId}}
  const move=(e:PointerEvent)=>{if(!previous||previous.id!==e.pointerId||!canLook())return;apply(e.clientX-previous.x,e.clientY-previous.y);previous={x:e.clientX,y:e.clientY,id:e.pointerId}}
  const up=()=>{previous=null}
  const key=(e:KeyboardEvent)=>{if(!canLook()||(e.target as HTMLElement).closest('[role="dialog"],input,textarea'))return;const map:Record<string,[number,number]>={ArrowLeft:[-18,0],ArrowRight:[18,0],ArrowUp:[0,-18],ArrowDown:[0,18]};if(map[e.key]){e.preventDefault();apply(...map[e.key])}}
  root.addEventListener('pointerdown',down);window.addEventListener('pointermove',move);window.addEventListener('pointerup',up);window.addEventListener('pointercancel',up);window.addEventListener('keydown',key)
  return()=>{root.removeEventListener('pointerdown',down);window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',up);window.removeEventListener('keydown',key)}
 },[camera])
 return null
}
