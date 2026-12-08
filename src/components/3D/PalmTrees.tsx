import { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useStore } from '@/hooks/useStore'
import { groundHeight } from './terrain'

/** Curved feathered fronds with a modeled midrib, shared by every palm. */
function frondGeometry() {
  const pos:number[]=[], indices:number[]=[]
  for(let i=0;i<15;i++) {
    const t=i/14,x=t*2.7,y=Math.sin(t*Math.PI)*.65-t*t*.48
    const w=Math.sin(t*Math.PI)*.43*(i%2?.78:1)
    pos.push(x,y-.075,-w,x,y,0,x,y-.075,w)
    if(i<14){const k=i*3;indices.push(k,k+3,k+1,k+3,k+4,k+1,k+1,k+4,k+2,k+4,k+5,k+2)}
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();return g
}
function Palm({x,z,height,lean,angle,leaf}:{x:number;z:number;height:number;lean:number;angle:number;leaf:THREE.BufferGeometry}) {
  const crown=useRef<THREE.Group>(null),paused=useStore(s=>s.reduceMotion)
  const phase=x*.73+z*.31
  const curve=useMemo(()=>new THREE.QuadraticBezierCurve3(new THREE.Vector3(),new THREE.Vector3(0,height*.55,0),new THREE.Vector3(Math.cos(angle)*lean,height,Math.sin(angle)*lean)),[height,lean,angle])
  const top=curve.getPoint(1)
  useFrame(({clock})=>{if(crown.current&&!paused){crown.current.rotation.z=Math.sin(clock.elapsedTime*.65+phase)*.025;crown.current.rotation.x=Math.cos(clock.elapsedTime*.52+phase)*.035}})
  return <group position={[x,groundHeight(x,z),z]}>
    <mesh castShadow><tubeGeometry args={[curve,14,.17,9,false]}/><celMaterial color="#b29892"/></mesh>
    {Array.from({length:13},(_,i)=><mesh key={i} position={curve.getPoint((i+.4)/13)} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.175,.017,4,9]}/><celMaterial color="#8f7884"/></mesh>)}
    <group ref={crown} position={top}>
      {Array.from({length:9},(_,i)=><mesh key={i} geometry={leaf} rotation={[0,i/9*Math.PI*2+phase,(i%3)*.1]} scale={1-(i%3)*.11} castShadow><celMaterial color={['#6f9e89','#8ab69b','#a5c4a0'][i%3]} side={THREE.DoubleSide}/></mesh>)}
      {[0,2.1,4.2].map(a=><mesh key={a} position={[Math.cos(a)*.22,-.12,Math.sin(a)*.22]} scale={[1,1.3,1]} castShadow><sphereGeometry args={[.15,10,8]}/><celMaterial color="#94867e"/></mesh>)}
    </group>
  </group>
}
export function PalmTrees() {
  const leaf=useMemo(frondGeometry,[])
  useEffect(()=>()=>leaf.dispose(),[leaf])
  return <group>
    <Palm x={8.6} z={-3.2} height={5.1} lean={1.3} angle={Math.PI*.9} leaf={leaf}/>
    <Palm x={-8.2} z={-4.1} height={4.9} lean={1.2} angle={Math.PI*.15} leaf={leaf}/>
    <Palm x={6.4} z={6.8} height={3.8} lean={1.1} angle={Math.PI*1.35} leaf={leaf}/>
    <Palm x={-5.8} z={7.2} height={4.6} lean={1} angle={Math.PI*.55} leaf={leaf}/>
  </group>
}
