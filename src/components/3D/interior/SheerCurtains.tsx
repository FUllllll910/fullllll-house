import { useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { CURTAINS, sheerOffset } from './curtainLayout'
import { useInterior } from '@/hooks/useInterior'
import { useStore } from '@/hooks/useStore'
function Panel({width,height,open,phase}:{width:number;height:number;open:boolean;phase:number}){
 const geometry=useMemo(()=>new THREE.PlaneGeometry(width,height,12,24),[width,height])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 useFrame(({clock})=>{const positions=geometry.attributes.position,reduced=useStore.getState().reduceMotion;for(let i=0;i<positions.count;i++){const x=positions.getX(i),drop=(height/2-positions.getY(i))/height;positions.setZ(i,sheerOffset(x,width,drop,clock.elapsedTime+phase,open,reduced))}positions.needsUpdate=true;geometry.computeVertexNormals()})
 return <mesh geometry={geometry} raycast={()=>{}}><meshPhysicalMaterial color="#bea4df" transparent opacity={.62} roughness={.98} sheen={.6} sheenColor="#e6d5ff" side={THREE.DoubleSide} depthWrite={false}/></mesh>
}
function Curtain({item}:{item:typeof CURTAINS[number]}){const {face,hole,width,height,top,spread,offset}=item,open=useInterior(s=>hole.kind==='door'?s.balconyOpen:!!s.windows[hole.id]);return <group position={face.center} rotation={[0,face.angle,0]}>
 <group position={[hole.c,top,offset]}>
  <mesh rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.012,.012,spread*2+width+.12,16]}/><meshStandardMaterial color="#b49e89" metalness={.55} roughness={.35}/></mesh>
  {[-1,1].map(side=><group key={side} position={[side*spread,-height/2-.025,0]}><Panel width={width} height={height} open={open} phase={side*.8}/>{[-.08,0,.08].map(x=><mesh key={x} position={[x,height/2+.012,0]} rotation={[0,Math.PI/2,0]}><torusGeometry args={[.018,.003,6,12]}/><meshStandardMaterial color="#c1b1a0" metalness={.5} roughness={.5}/></mesh>)}</group>)}
 </group>
 </group>}
export function SheerCurtains(){return <group>{CURTAINS.map(item=><Curtain key={item.hole.id} item={item}/>)}</group>}
