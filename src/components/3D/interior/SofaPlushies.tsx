import { InteractionGlow } from '../InteractionGlow'
import { PlushMotion } from './plushMotion'
import { useMemo, useRef, useState, useEffect } from 'react'
import * as THREE from 'three'
import { Html, useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { PLUSH_TOYS } from '@/data/keepsakes'
import { useKeepsakes } from '@/hooks/useKeepsakes'
import { pickPlush } from '@/hooks/plushActions'
import { useInterior } from '@/hooks/useInterior'
import { useStore } from '@/hooks/useStore'
import { indoorAction } from './indoorActions'
import { furniture } from './roomLayout'
const sofa=furniture('sofa')
function Plush({toy,source}:{toy:typeof PLUSH_TOYS[number];source:THREE.Object3D}){
 const pivot=useRef<THREE.Group>(null),[hover,setHover]=useState(false),held=useKeepsakes(s=>s.heldPlush===toy.id)
 const setup=useMemo(()=>{
  const model=source.clone(true);model.updateMatrixWorld(true)
  const center=new THREE.Box3().setFromObject(model).getCenter(new THREE.Vector3())
  model.position.sub(center);model.traverse(o=>{o.castShadow=true;o.receiveShadow=true})
  return {model,home:new THREE.Vector3(...sofa.p).add(center).add(new THREE.Vector3(toy.dx,0,0))}
 },[source,toy.dx])
 const motion=useMemo(()=>new PlushMotion(),[])
 useFrame(({camera},delta)=>{
  if(!pivot.current)return
  const s=useKeepsakes.getState(),picked=s.heldPlush===toy.id
  const pose=motion.step(setup.home,camera,picked,s.plushTurn,delta,useStore.getState().reduceMotion)
  pivot.current.position.copy(pose.position);pivot.current.quaternion.copy(pose.quaternion)
  if(pose.settled&&s.returningPlush===toy.id)s.finishReturn(toy.id)
 })
 useEffect(()=>()=>{document.body.style.cursor=''},[])
 const actions=indoorAction(()=>pickPlush(toy.id))
 return <group ref={pivot} position={setup.home} {...actions} onPointerOver={e=>{e.stopPropagation();setHover(true);document.body.style.cursor='pointer'}} onPointerOut={()=>{setHover(false);document.body.style.cursor=''}} dispose={null}>
  <primitive object={setup.model}/>
  <InteractionGlow position={[.12,.19,.13]} size={.2} enabled={!held} hovered={hover}/>
  {hover&&<Html center position={[0,.31,0]} zIndexRange={[8,0]} style={{pointerEvents:'none'}}><span className="plush-label">{held?'放回沙发':'拿起'} · {toy.label}</span></Html>}
 </group>
}
export function SofaPlushies(){
 const {scene}=useGLTF('./models/sofa-plush-preview.glb'),mode=useStore(s=>s.mode),moving=useInterior(s=>s.moving),place=useInterior(s=>s.place),message=useInterior(s=>s.message)
 useEffect(()=>{
  const s=useKeepsakes.getState()
  if(mode!=='interior'){s.putDown();return}
  if(s.pendingPlush&&!moving&&message){s.putDown();return}
  if(s.pendingPlush&&!moving&&place==='living')useKeepsakes.setState({heldPlush:s.pendingPlush,pendingPlush:null})
  else if(s.pendingPlush&&place!=='living')s.putDown()
  if(moving&&s.heldPlush)s.putDown()
 },[mode,moving,place,message])
 useEffect(()=>()=>{useKeepsakes.setState({heldPlush:null,pendingPlush:null,returningPlush:null,plushTurn:0})},[])
 return <group>{PLUSH_TOYS.map(toy=><Plush key={toy.id} toy={toy} source={scene.getObjectByName(toy.node)!}/>)}</group>
}
