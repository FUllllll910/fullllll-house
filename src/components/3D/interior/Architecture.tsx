import { upperFloorGeometry, FLOOR_SLAB } from './floorGeometry'
import { useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { STAIRS, WALL_FACES, wallSegments } from './buildingLayout'
import { CraftMaterial } from '../CraftMaterial'
import { L } from './progress'
export function Rail({a,b,r=.025}:{a:[number,number,number];b:[number,number,number];r?:number}){
 const p=new THREE.Vector3(...a),q=new THREE.Vector3(...b),d=q.clone().sub(p)
 return <mesh position={p.add(q).multiplyScalar(.5)} quaternion={new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())} castShadow><cylinderGeometry args={[r,r,d.length(),10]}/><CraftMaterial color="#a38b83"/></mesh>
}
export function Stairs(){
 const s=STAIRS,rise=(s.top-s.bottom)/s.count
 return <group>
  {Array.from({length:s.count},(_,i)=>{const top=s.bottom+rise*(i+1),z=s.front-(i+.5)*s.run;return <group key={i}>
   <mesh position={[s.x,top-rise/2-.0225,z+s.run/2-.014]} castShadow receiveShadow><boxGeometry args={[s.width,rise-.045,.028]}/><CraftMaterial kind="paint" color="#d9cddc"/></mesh>
   <RoundedBox args={[s.width+.025,.045,s.run+.015]} radius={.009} position={[s.x,top-.0225,z]} castShadow receiveShadow><CraftMaterial grain="horizontal" color="#c6aa91"/></RoundedBox>
   {i%3===0&&<Rail a={[s.x-s.width/2+.015,top,z]} b={[s.x-s.width/2+.015,top+.82,z]} r={.018}/>}
  </group>})}
  <Rail a={[1.895,s.bottom+rise+.82,s.front-.1]} b={[1.895,s.top+.82,s.front-(s.count-.5)*s.run]} r={.035}/>
  {/* Upper guard follows the void; the rear landing remains open for stepping off. */}
  <Rail a={[1.68,s.top+.86,-2.65]} b={[1.68,s.top+.86,.51]} r={.03}/>
  {[-2.6,-2,-1.4,-.8,-.2,.45].map(z=><Rail key={z} a={[1.68,s.top,z]} b={[1.68,s.top+.86,z]} r={.017}/>)}
  {/* No transverse rail beneath the balcony-side window: this edge is enclosed by the front wall. */}
 </group>
}
function UpperFloor(){
 const geo=useMemo(upperFloorGeometry,[])
 useEffect(()=>()=>geo.dispose(),[geo])
 return <mesh geometry={geo} position={[0,FLOOR_SLAB.top,0]} receiveShadow castShadow><CraftMaterial color="#d0b59d" side={THREE.DoubleSide}/></mesh>
}
export function Architecture(){return <group>
 {WALL_FACES.flatMap(f=>wallSegments(f,.015,-.111).map((p,i)=><mesh key={`${f.id}-${i}`} position={p.position} receiveShadow><boxGeometry args={p.size}/><CraftMaterial kind="paint" color={f.id.startsWith('upper')?'#e2d6e5':'#e8e0da'}/></mesh>))}
 {/* Skirting breaks at both doorways; it never blocks a threshold. */}
 {WALL_FACES.flatMap(f=>wallSegments({...f,y0:f.id.startsWith('upper')?L.F2:L.F1,y1:(f.id.startsWith('upper')?L.F2:L.F1)+.1,holes:f.holes.filter(h=>h.kind==='door').map(h=>({...h,y0:0,y1:9}))},.03,-.13).map((p,i)=><mesh key={`skirt-${f.id}-${i}`} position={p.position}><boxGeometry args={p.size}/><CraftMaterial color="#bea38f"/></mesh>))}
 <mesh position={[0,L.F1-.06,-1.5]} receiveShadow><boxGeometry args={[6.64,.12,5.08]}/><CraftMaterial grain="horizontal" color="#d3bba0"/></mesh>
 {/* Fine board seams at realistic spacing, inset from the shell. */}
 {Array.from({length:16},(_,i)=><mesh key={i} position={[-3.15+i*.42,L.F1+.001,-1.5]}><boxGeometry args={[.008,.003,5]}/><meshStandardMaterial color="#ae9484" roughness={1}/></mesh>)}
 <UpperFloor/>
 <mesh position={[0,L.C2+.04,-1.5]} receiveShadow><boxGeometry args={[5.84,.08,4.22]}/><CraftMaterial kind="paint" color="#e8deeb"/></mesh>
 <Stairs/>
</group>}
