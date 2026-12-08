import { useLittleMoments } from '@/hooks/useLittleMoments'
import { sfx } from '@/hooks/useAmbient'
import { InteractionGlow } from './InteractionGlow'
import { ArchitecturalSkin, roofTileGeometry } from './ArchitecturalSkin'
import { CraftMaterial } from './CraftMaterial'
import { approachObject } from '@/hooks/useExploration'
import { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { useStore } from '@/hooks/useStore'

function RoofTiles() {
  const ref=useRef<THREE.InstancedMesh>(null)
  const tile=useMemo(roofTileGeometry,[])
  useEffect(()=>()=>tile.dispose(),[tile])
  const items=useMemo(()=>{
    const m=new THREE.Object3D(),result:{matrix:THREE.Matrix4;color:THREE.Color}[]=[]
    for(const side of [-1,1])for(let row=0;row<8;row++)for(let col=0;col<13;col++){
      const x=side*(.24+row*.48),z=-4.28+col*.46+(row%2)*.08
      m.position.set(x,10.43-Math.abs(x)*2.35/3.9+.025,z)
      m.quaternion.setFromAxisAngle(new THREE.Vector3(0,0,1),-side*Math.atan2(2.35,3.9)).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),-side*Math.PI/2));m.updateMatrix()
      result.push({matrix:m.matrix.clone(),color:new THREE.Color(['#b6a0cd','#ae96c6','#bda8d0'][(col+row)%3])})
    }
    return result
  },[])
  return <instancedMesh geometry={tile} ref={ref} args={[undefined,undefined,items.length]} castShadow receiveShadow onUpdate={mesh=>{items.forEach((v,i)=>{mesh.setMatrixAt(i,v.matrix);mesh.setColorAt(i,v.color)});mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;mesh.computeBoundingSphere()}}>
    <CraftMaterial kind="tile" color="#c4b1ce"/>
  </instancedMesh>
}
function WindChime() {
  const ref=useRef<THREE.Group>(null),age=useRef(10),paused=useStore(s=>s.reduceMotion),strike=useLittleMoments(s=>s.chimeStrike)
  useEffect(()=>{if(strike)age.current=0},[strike])
  useFrame(({clock},dt)=>{age.current+=Math.min(dt,.1);if(ref.current)ref.current.rotation.z=paused?0:Math.sin(clock.elapsedTime*1.3)*.04+Math.sin(age.current*12)*.25*Math.exp(-age.current*1.7)})
  return <group position={[2.2,4.8,3.25]} ref={ref} onClick={e=>{if(e.delta>5)return;e.stopPropagation();approachObject('chime',()=>{useLittleMoments.getState().ringChime();sfx.chime()})}}>
   <InteractionGlow mode="exterior" position={[.14,-.4,.08]} size={.26}/>
    <mesh position={[0,-.17,0]}><cylinderGeometry args={[.01,.01,.34,5]}/><celMaterial color="#9f91aa"/></mesh>
    <mesh position={[0,-.4,0]}><sphereGeometry args={[.17,12,10,0,Math.PI*2,0,Math.PI*.6]}/><celMaterial color="#d6c3e3" side={THREE.DoubleSide}/></mesh>
    <mesh position={[0,-.7,0]}><cylinderGeometry args={[.01,.01,.4,5]}/><celMaterial color="#9f91aa"/></mesh>
    <mesh position={[0,-.95,0]} rotation={[0,.3,0]}><boxGeometry args={[.11,.25,.015]}/><celMaterial color="#e4c4d2"/></mesh>
  </group>
}
export function HouseCraft() {
  return <group>
    <ArchitecturalSkin/><RoofTiles/><WindChime/>
    {[-2.15,2.15].map(x=><group key={x} position={[x,3.75,1.34]}>
      {[-1,1].map(side=><group key={side} position={[side*.83,0,0]} rotation={[0,side*.18,0]}>
        <mesh castShadow><boxGeometry args={[.3,1.34,.07]}/><celMaterial color="#bba4ca"/></mesh>
        {Array.from({length:6},(_,i)=><mesh key={i} position={[0,-.5+i*.2,.04]}><boxGeometry args={[.24,.045,.035]}/><celMaterial color="#d4c2dd"/></mesh>)}
      </group>)}
    </group>)}
    {/* Porch boards and a woven doormat are coplanar with the existing slab. */}
    {Array.from({length:16},(_,i)=><mesh key={i} position={[-2.65+i*.35,2.377,2.35]}><boxGeometry args={[.012,.013,2.2]}/><celMaterial color="#9c8592"/></mesh>)}
    <RoundedBox args={[1.2,.025,.5]} radius={.025} position={[0,2.4,1.75]}><celMaterial color="#baa38a"/></RoundedBox>
  </group>
}
