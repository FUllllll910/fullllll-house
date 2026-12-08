import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import type { OrbitControls } from 'three-stdlib'
import { useBoatTour } from '@/hooks/useBoatTour'
import { useExploration } from '@/hooks/useExploration'
import { useStore } from '@/hooks/useStore'
import { BOAT_DURATION,boatRoute,boatPose } from './boatRoute'
import { BOAT_CENTER } from './marineWater'

export function BoatTourRuntime(){
 const {camera,controls}=useThree(),cam=camera as THREE.PerspectiveCamera,orbit=controls as OrbitControls|undefined
 const saved=useRef<{p:THREE.Vector3;q:THREE.Quaternion;target:THREE.Vector3;fov:number;view:THREE.PerspectiveCamera['view']}|null>(null)
 const clock=useRef(0),returnTime=useRef(0),returnPose=useRef<{p:THREE.Vector3;q:THREE.Quaternion}|null>(null),speed=useRef(1)
 useEffect(()=>()=>{useBoatTour.getState().reset();Object.assign(boatPose,{x:15.2,z:9.4,yaw:-.5});BOAT_CENTER.set(15.2,0,9.4)},[])
 // Compute the boat pose before the water and hull update their shared clipping transform.
 useFrame((_,delta)=>{
  const s=useBoatTour.getState(),exp=useExploration.getState()
  if(!s.open){clock.current=0;returnTime.current=0;saved.current=null;returnPose.current=null;speed.current=1;return}
  if(useStore.getState().mode!=='exterior'||useStore.getState().sceneStatus==='error'){s.reset();Object.assign(boatPose,{x:15.2,z:9.4,yaw:-.5});BOAT_CENTER.set(15.2,0,9.4);return}
  if(s.phase==='boarding'&&exp.spot==='boat'&&exp.stage==='active'){
   saved.current={p:cam.position.clone(),q:cam.quaternion.clone(),target:orbit?.target.clone()??new THREE.Vector3(15.2,0,9.4),fov:cam.fov,view:cam.view?{...cam.view}:null}
   useBoatTour.setState({phase:'sailing'});return
  }
  if(s.phase!=='sailing'||s.paused||document.hidden)return
  const dt=Math.min(delta,.05)
  if(s.ending&&speed.current===1)speed.current=Math.max(1,(BOAT_DURATION-clock.current)/6)
  clock.current=Math.min(BOAT_DURATION,clock.current+dt*speed.current)
  const p=clock.current/BOAT_DURATION
  Object.assign(boatPose,boatRoute(p));BOAT_CENTER.set(boatPose.x,0,boatPose.z)
  useBoatTour.setState({progress:p})
  if(p===1){returnPose.current={p:cam.position.clone(),q:cam.quaternion.clone()};useBoatTour.setState({phase:'returning'})}
 },-2)
 useFrame((_,delta)=>{
  const s=useBoatTour.getState();if(!s.open||s.phase==='boarding'||!saved.current)return
  cam.clearViewOffset()
  if(s.phase==='sailing'){
   const r=Math.hypot(boatPose.x,boatPose.z),p=new THREE.Vector3(boatPose.x*(1+.4/r),2.35,boatPose.z*(1+.4/r))
   const probe=cam.clone();probe.position.copy(p);probe.up.set(0,1,0);probe.lookAt(0,4.1,0)
   const blend=THREE.MathUtils.smoothstep(clock.current,0,3)
   cam.position.lerpVectors(saved.current.p,p,blend);cam.quaternion.slerpQuaternions(saved.current.q,probe.quaternion,blend)
   cam.fov=THREE.MathUtils.lerp(saved.current.fov,62,blend);orbit?.target.set(0,4.1,0)
  }else if(s.phase==='returning'&&returnPose.current){
   returnTime.current+=Math.min(delta,.05)
   const k=THREE.MathUtils.smoothstep(returnTime.current,0,2)
   cam.position.lerpVectors(returnPose.current.p,saved.current.p,k);cam.quaternion.slerpQuaternions(returnPose.current.q,saved.current.q,k);cam.fov=THREE.MathUtils.lerp(62,saved.current.fov,k)
   if(k===1){orbit?.target.copy(saved.current.target);useBoatTour.setState({phase:'complete'});if(s.ending){s.reset();useExploration.getState().begin('boat')}}
  }
  const view=saved.current.view
  if(view?.enabled){const k=s.phase==='sailing'?1-THREE.MathUtils.smoothstep(clock.current,0,3):s.phase==='returning'?THREE.MathUtils.smoothstep(returnTime.current,0,2):1;cam.setViewOffset(view.fullWidth,view.fullHeight,view.offsetX*k,view.offsetY*k,view.width,view.height)}
  cam.updateProjectionMatrix()
 })
 return null
}
