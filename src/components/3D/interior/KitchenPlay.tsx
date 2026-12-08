import { InteractionGlow } from '../InteractionGlow'
import { useMemo, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useHomeActivities } from '@/hooks/useHomeActivities'
import { useInterior } from '@/hooks/useInterior'
import { Block } from './FineFurniture'
import { CraftMaterial } from '../CraftMaterial'
import { indoorAction } from './indoorActions'
import { badgeTexture } from './textures'
import { MACHINE_ANCHOR, MACHINE_YAW, MACHINE_SCALE, CUP_MACHINE, CUP_SCALE } from './roomLayout'
function Label({text,p,size=[.1,.1]}:{text:string;p:[number,number,number];size?:[number,number]}){const map=useMemo(()=>badgeTexture(text,'#faf0d9'),[text]);useEffect(()=>()=>map.dispose(),[map]);return <mesh position={p}><planeGeometry args={size}/><meshBasicMaterial map={map} transparent/></mesh>}
export function CookingStation(){
 const s=useHomeActivities(),egg=useRef<THREE.Group>(null),flipAngle=useRef(0)
 const pan=useMemo(()=>new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.18,0),new THREE.Vector2(.225,.07),new THREE.Vector2(.215,.08),new THREE.Vector2(.175,.018),new THREE.Vector2(0,.018)],40),[])
 useEffect(()=>()=>pan.dispose(),[pan]);useEffect(()=>{flipAngle.current=s.flipped?Math.PI*2:0},[s.flipped])
 useFrame((_,dt)=>{if(egg.current){egg.current.rotation.z=THREE.MathUtils.damp(egg.current.rotation.z,flipAngle.current,7,dt);egg.current.position.y=.038+Math.sin(Math.min(Math.PI,Math.abs(flipAngle.current-egg.current.rotation.z)))*.12}})
 const hasEgg=['frying','burnt'].includes(s.egg),active=['warming','hot','frying'].includes(s.egg)
 return <group position={[-2.94,3.4975,-2.48]} rotation={[0,Math.PI/2,0]} {...indoorAction(()=>useInterior.getState().go('kitchen'))}>
  <InteractionGlow position={[.25,.15,.22]} size={.24} enabled={!active}/>
  <Block s={[.65,.035,.51]} p={[0,0,0]} color="#383944" kind="stone" r={.035}/>
  <mesh rotation={[-Math.PI/2,0,0]} position={[0,.021,0]}><torusGeometry args={[.2,.014,10,40]}/><meshStandardMaterial color={active?'#ed7c48':'#67616c'} emissive={active?'#e45928':'#000000'} emissiveIntensity={active?1:0}/></mesh>
  <group position={[0,.037,0]}><mesh geometry={pan} castShadow><meshStandardMaterial color="#34343a" metalness={.65} roughness={.42} side={THREE.DoubleSide}/></mesh><Block s={[.075,.055,.28]} p={[0,.045,.32]} color="#766252" r={.025}/>
   {s.oil&&<mesh rotation={[-Math.PI/2,0,0]} position={[0,.021,0]}><circleGeometry args={[.16,32]}/><meshStandardMaterial color="#c0a85b" transparent opacity={.3} roughness={.08}/></mesh>}
   <group ref={egg} visible={hasEgg} position={[0,.038,0]}>
    <mesh rotation={[-Math.PI/2,0,0]} scale={[1,.8,1]}><circleGeometry args={[.155,40]}/><meshStandardMaterial color={s.egg==='burnt'?'#69452e':s.eggTime>13?'#e3bc83':'#fff2d9'} roughness={.65}/></mesh>
    <mesh position={[.015,.021,0]} scale={[.064,.027,.064]}><sphereGeometry args={[1,24,16]}/><meshStandardMaterial color={s.flipped?'#e8bd60':'#f3ad29'} roughness={.25}/></mesh>
    {s.seasoned&&Array.from({length:12},(_,i)=><mesh key={i} position={[Math.cos(i*2.4)*.1,.025,Math.sin(i*2.4)*.09]}><sphereGeometry args={[.004,6,4]}/><meshStandardMaterial color="#4b6951"/></mesh>)}
   </group>
  </group>
  {/* Jars stand beside the hob on the same counter, away from window swing. */}
  {['S','P','O'].map((name,i)=><group key={name} position={[.48+i*.2,-.014,0]}>
   <mesh position={[0,.08,0]} castShadow><cylinderGeometry args={[.057,.057,.16,20]}/><meshStandardMaterial color={['#e8ddc8','#81675d','#a5a86d'][i]} roughness={.35}/></mesh><mesh position={[0,.169,0]}><cylinderGeometry args={[.062,.062,.025,20]}/><CraftMaterial color="#b89778"/></mesh><Label text={name} p={[0,.085,.059]} size={[.075,.075]}/>
  </group>)}
  <group position={[-.62,.008,0]}><mesh><cylinderGeometry args={[.2,.17,.025,40]}/><meshStandardMaterial color="#e5d6e0" roughness={.25}/></mesh>{s.egg==='served'&&<group position={[0,.023,0]}><mesh rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.15,32]}/><meshStandardMaterial color="#fff1d5"/></mesh><mesh scale={[.06,.025,.06]} position={[0,.015,0]}><sphereGeometry args={[1,20,12]}/><meshStandardMaterial color="#efb336"/></mesh></group>}</group>
 </group>
}
export function CoffeeMachine(){
 const s=useHomeActivities(),fill=Math.max(0,Math.min(1,(s.brewTime-3)/5)),liquid=(CUP_MACHINE[1]+(.06+.139*fill)*CUP_SCALE-MACHINE_ANCHOR[1])/MACHINE_SCALE
 return <group position={MACHINE_ANCHOR} scale={MACHINE_SCALE} rotation={[0,MACHINE_YAW,0]} {...indoorAction(()=>useInterior.getState().go('brewer'))}>
  <InteractionGlow position={[.17,.58,.18]} size={.25} enabled={s.brew==='idle'}/>
  <Block s={[.37,.045,.39]} p={[0,.025,0]} color="#56525e" kind="paint"/>
  <Block s={[.35,.43,.14]} p={[0,.265,-.12]} color="#96b9aa" kind="paint" r={.045}/>
  <Block s={[.37,.14,.36]} p={[0,.49,-.01]} color="#a5c5b6" kind="paint" r={.04}/>
  <Label text="COFFEE" p={[0,.49,.174]} size={[.25,.09]}/>
  <mesh position={[0,.625,-.07]}><cylinderGeometry args={[.09,.06,.12,24]}/><meshStandardMaterial color="#776256" transparent opacity={.8} roughness={.2}/></mesh>
  <mesh position={[0,.694,-.07]}><cylinderGeometry args={[.095,.095,.02,24]}/><meshStandardMaterial color="#49424d"/></mesh>
  <mesh position={[0,.396,.065]}><cylinderGeometry args={[.05,.04,.055,20]}/><meshStandardMaterial color="#b1b9bb" metalness={.8} roughness={.2}/></mesh>
  {[-.11,-.055,0,.055,.11].map(x=><Block key={x} p={[x,.052,.06]} s={[.013,.009,.2]} r={.004} color="#bcbcc3" kind="paint"/>)}
  {s.brew==='pouring'&&<mesh position={[0,(.3685+liquid)/2,.065]}><cylinderGeometry args={[.006,.008,.3685-liquid,8]}/><meshStandardMaterial color="#8a5938"/></mesh>}
  <mesh position={[.123,.49,.178]}><sphereGeometry args={[.015,10,8]}/><meshStandardMaterial color={s.brew==='ready'?'#b2dea5':'#e5bd83'} emissive="#b4b984" emissiveIntensity={.5}/></mesh>
 </group>
}
