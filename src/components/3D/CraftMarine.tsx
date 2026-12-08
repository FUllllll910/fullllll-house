import { InteractionGlow } from './InteractionGlow'
import { useMemo, useRef, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { CraftMaterial } from './CraftMaterial'
import { hullPoint, hullStrake, paddleBlade } from './marineGeometry'
import { DOCK_START, DOCK_END } from './marinaLayout'
import { SEA_LEVEL } from './palette'
import { boatWaterState, seaWave } from './marineWater'
import { useStore } from '@/hooks/useStore'
import { approachObject } from '@/hooks/useExploration'
import { startBoatRide } from '@/components/UI/BoatTourOverlay'
import { useBoatTour } from '@/hooks/useBoatTour'
import { boatPose } from './boatRoute'

function Rope({points,r=.025,kind='rope'}:{points:THREE.Vector3[];r?:number;kind?:'rope'|'wood'}){
 const curve=useMemo(()=>new THREE.CatmullRomCurve3(points),[points])
 return <mesh castShadow><tubeGeometry args={[curve,48,r,7,false]}/><CraftMaterial kind={kind} color="#bcad95"/></mesh>
}
function Beam({from,to,width=.12}:{from:THREE.Vector3;to:THREE.Vector3;width?:number}){
 const d=to.clone().sub(from),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize())
 return <mesh position={from.clone().add(to).multiplyScalar(.5)} quaternion={q} castShadow receiveShadow><cylinderGeometry args={[width,width*1.12,d.length(),12]}/><CraftMaterial color="#a38b81"/></mesh>
}
export function CraftedDock(){
 const d=DOCK_END.clone().sub(DOCK_START),length=d.length(),direction=d.clone().normalize(),angle=Math.atan2(direction.x,direction.z)
 const side=new THREE.Vector3(-direction.z,0,direction.x),count=17
 const posts=Array.from({length:6},(_,i)=>DOCK_START.clone().lerp(DOCK_END,i/5))
 return <group onClick={e=>{if(e.delta>5)return;e.stopPropagation();approachObject('dock')}}>
  <InteractionGlow mode="exterior" position={[DOCK_START.x,DOCK_START.y+.23,DOCK_START.z]} size={.4}/>
  {[-.68,.68].map(s=><Beam key={s} from={DOCK_START.clone().addScaledVector(side,s).add(new THREE.Vector3(0,-.23,0))} to={DOCK_END.clone().addScaledVector(side,s).add(new THREE.Vector3(0,-.23,0))} width={.1}/>)}
  {Array.from({length:count},(_,i)=>{const p=DOCK_START.clone().addScaledVector(direction,i*length/(count-1));return <group key={i} position={p} rotation={[0,angle,0]}>
   <RoundedBox args={[2.15,.14,.47]} radius={.018} smoothness={2} rotation={[0,0,Math.sin(i*2.1)*.006]} castShadow receiveShadow><CraftMaterial grain="horizontal" color={['#b39b91','#c4aa99','#bca09a'][i%3]}/></RoundedBox>
   {[-.78,.78].flatMap(x=>[-.13,.13].map(z=><mesh key={`${x}-${z}`} position={[x,.076,z]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.022,8]}/><meshStandardMaterial color="#655e65" metalness={.55} roughness={.6}/></mesh>))}
  </group>})}
  {[-1,1].map(s=><group key={s}>
   {posts.map((p,i)=>{const v=p.clone().addScaledVector(side,s*1.08);return <group key={i} position={v}>
    <Beam from={new THREE.Vector3(0,-2,0)} to={new THREE.Vector3(0,.86,0)} width={.09}/>
    <mesh position={[0,.88,0]}><cylinderGeometry args={[.105,.105,.035,12]}/><CraftMaterial kind="wood" color="#bdab96"/></mesh>
    {[0,1,2].map(j=><mesh key={j} position={[0,.6+j*.045,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.105,.018,5,12]}/><CraftMaterial kind="rope" color="#cbb99b"/></mesh>)}
   </group>})}
   {posts.slice(1).map((p,i)=>{const a=posts[i].clone().addScaledVector(side,s*1.08).add(new THREE.Vector3(0,.67,0)),b=p.clone().addScaledVector(side,s*1.08).add(new THREE.Vector3(0,.67,0));return <Rope key={i} points={[a,a.clone().lerp(b,.5).add(new THREE.Vector3(0,-.16,0)),b]}/>})}
  </group>)}
 </group>
}
export function CraftedBoat(){
 const touring=useBoatTour(s=>s.open)
 const ref=useRef<THREE.Group>(null),paused=useStore(s=>s.reduceMotion)
 const geometry=useMemo(()=>({strakes:[-1,1].flatMap(side=>Array.from({length:6},(_,row)=>hullStrake(row,side))),blade:paddleBlade()}),[])
 useEffect(()=>()=>{geometry.strakes.forEach(g=>g.dispose());geometry.blade.dispose()},[geometry])
 useFrame((_,dt)=>{
  if(!ref.current)return
  const t=boatWaterState.time
  ref.current.position.x=boatPose.x;ref.current.position.z=boatPose.z;ref.current.rotation.y=boatPose.yaw
  const surface=seaWave(boatPose.x,boatPose.z,t,boatWaterState.amplitude)
  ref.current.position.y=THREE.MathUtils.damp(ref.current.position.y,SEA_LEVEL+.32+surface,5,dt)
  ref.current.rotation.z=paused?0:Math.sin(t*.7)*.018
  ref.current.rotation.x=paused?0:Math.cos(t*.55)*.014
  ref.current.updateWorldMatrix(true,false)
  boatWaterState.inverse.copy(ref.current.matrixWorld).invert()
 })
 return <>
  {!touring&&<Rope points={[new THREE.Vector3(15.61,1.37,6.58),new THREE.Vector3(14.6,.12,7.25),new THREE.Vector3(13.4,-.06,8.42)]} r={.025}/>}
  <group ref={ref} position={[15.2,SEA_LEVEL+.32,9.4]} rotation={[0,-.5,0]} onClick={e=>{if(e.delta>5)return;e.stopPropagation();startBoatRide()}}>
   <InteractionGlow mode="exterior" position={[.65,.35,.2]} size={.45} enabled={!touring}/>
   {geometry.strakes.map((g,i)=><mesh key={i} geometry={g} castShadow receiveShadow><CraftMaterial color={['#c2a58f','#b49380','#ceb19b'][i%3]} side={THREE.DoubleSide}/></mesh>)}
   {[-1,1].map(side=><group key={side}>
    <Rope kind="wood" r={.065} points={Array.from({length:49},(_,i)=>hullPoint(i/48,1,side))}/>
    {/* Thin painted sheer stripe tracks the curved hull instead of floating above it. */}
    <mesh><tubeGeometry args={[new THREE.CatmullRomCurve3(Array.from({length:49},(_,i)=>hullPoint(i/48,.87,side))),48,.025,6,false]}/><meshStandardMaterial color="#789e99" roughness={.75}/></mesh>
   </group>)}
   {[.16,.3,.44,.58,.72,.86].map(t=>{const pts=Array.from({length:25},(_,i)=>{const side=i<12?-1:1,v=Math.abs(i-12)/12;return hullPoint(t,v,side,true)});return <mesh key={t} castShadow><tubeGeometry args={[new THREE.CatmullRomCurve3(pts),30,.038,7,false]}/><CraftMaterial color="#90756b"/></mesh>})}
   {[-.82,0,.82].map(x=><RoundedBox key={x} args={[.34,.09,1.32-Math.abs(x)*.24]} radius={.025} position={[x,-.02,0]} castShadow receiveShadow><CraftMaterial color="#d4bba0"/></RoundedBox>)}
   {[-.16,0,.16].map(z=><RoundedBox key={z} args={[2.9,.055,.14]} radius={.012} position={[0,-.43,z]} castShadow receiveShadow><CraftMaterial color="#bca28f"/></RoundedBox>)}
   <group position={[.05,.21,.15]} rotation={[0,.35,Math.PI/2-.08]}>
    <mesh position={[0,.45,0]} castShadow><cylinderGeometry args={[.028,.038,2.1,12]}/><CraftMaterial color="#d2b598"/></mesh>
    <mesh geometry={geometry.blade} position={[0,-.6,0]} castShadow><CraftMaterial color="#9b8377" side={THREE.DoubleSide}/></mesh>
   </group>
   {[0,1,2,3].map(i=><mesh key={i} position={[.87,.062,.1]} rotation={[-Math.PI/2,0,0]}><torusGeometry args={[.12+i*.025,.017,6,28]}/><CraftMaterial kind="rope" color="#c9b799"/></mesh>)}
   {[-1,1].map(s=><mesh key={s} position={[0,.13,s*.83]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.065,.016,8,16]}/><meshStandardMaterial color="#8a8069" metalness={.6} roughness={.4}/></mesh>)}
  </group>
 </>
}
