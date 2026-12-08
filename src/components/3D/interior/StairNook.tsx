import { InteractionGlow } from '../InteractionGlow'
import { useMemo, useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { useStore } from '@/hooks/useStore'
import { useHobbyPlay } from '@/hooks/useHobbyPlay'
import { startRacketGame } from '@/components/UI/HobbyPanel'
import { useHomeActivities } from '@/hooks/useHomeActivities'
import { useInterior } from '@/hooks/useInterior'
import { CraftMaterial } from '../CraftMaterial'
import { Block } from './FineFurniture'
import { Rail } from './Architecture'
import { NOOK, HOBBY_PROPS } from './roomLayout'
import { STAIRS } from './buildingLayout'
import { indoorAction } from './indoorActions'
function GuitarString({index}:{index:number}){const ref=useRef<THREE.Group>(null),age=useRef(10),pluck=useHobbyPlay(s=>s.pluckId);useEffect(()=>{if(useHobbyPlay.getState().string===index)age.current=0},[pluck,index]);useFrame((_,dt)=>{age.current+=dt;if(ref.current)ref.current.position.x=-.025+index*.01+(useStore.getState().reduceMotion?0:Math.sin(age.current*85)*.003*Math.exp(-age.current*5))});return <group ref={ref} position={[-.025+index*.01,0,0]} {...indoorAction(()=>useHobbyPlay.getState().pluck(index))}><Rail a={[0,.16,.13]} b={[0,1.17,.092]} r={.0015}/><mesh position={[0,.6,.14]}><boxGeometry args={[.009,.8,.012]}/><meshBasicMaterial transparent opacity={0} depthWrite={false}/></mesh></group>}
function Guitar(){const geo=useMemo(()=>{const s=new THREE.Shape();s.moveTo(0,0);s.bezierCurveTo(-.25,-.03,-.28,.26,-.14,.35);s.bezierCurveTo(-.28,.56,-.08,.62,0,.55);s.bezierCurveTo(.08,.62,.28,.56,.14,.35);s.bezierCurveTo(.28,.26,.25,-.03,0,0);return new THREE.ExtrudeGeometry(s,{depth:.09,bevelEnabled:true,bevelSize:.012,bevelThickness:.012,bevelSegments:3,steps:1})},[]);useEffect(()=>()=>geo.dispose(),[geo]);return <group {...indoorAction(()=>{useHobbyPlay.getState().pluck((useHobbyPlay.getState().string+1)%6);useInterior.getState().go('closet')})}>
 <InteractionGlow position={[.14,.47,.14]} size={.21}/>
 <mesh geometry={geo} castShadow><CraftMaterial color="#ba8a62"/></mesh><mesh position={[0,.35,.104]}><circleGeometry args={[.065,24]}/><meshStandardMaterial color="#423637"/></mesh><mesh position={[0,.35,.105]}><ringGeometry args={[.065,.077,32]}/><meshStandardMaterial color="#e3c5a0"/></mesh>
 <Block s={[.075,.52,.055]} p={[0,.79,.05]} color="#6e5549" r={.01}/><Block s={[.11,.16,.06]} p={[0,1.12,.05]} color="#a07859" r={.02}/><Block s={[.14,.025,.025]} p={[0,.16,.112]} color="#6f5144"/>
 {Array.from({length:6},(_,i)=><GuitarString key={i} index={i}/>)}
 {Array.from({length:9},(_,i)=><Block key={i} p={[0,.57+i*.05,.081]} s={[.078,.003,.004]} color="#c2b6a3" r={.001}/>)}
 {[-1,1].flatMap(side=>[0,1,2].map(i=><mesh key={`${side}${i}`} position={[side*.065,1.065+i*.045,.05]}><sphereGeometry args={[.014,8,6]}/><meshStandardMaterial color="#b9b5ae" metalness={.8} roughness={.2}/></mesh>))}
 </group>}
function Racket(){return <group {...indoorAction(()=>{if(useHobbyPlay.getState().tennis)useHobbyPlay.getState().hit();else startRacketGame()})}>
 <InteractionGlow position={[.11,.85,.035]} size={.22}/>
 <Block p={[0,.21,0]} s={[.045,.38,.035]} color="#ae9cba" kind="fabric" r={.012}/><Rail a={[0,.4,0]} b={[-.09,.59,0]} r={.012}/><Rail a={[0,.4,0]} b={[.09,.59,0]} r={.012}/>
 <mesh position={[0,.76,0]} scale={[.15,.22,1]}><torusGeometry args={[1,.07,8,40]}/><meshStandardMaterial color="#7da49b" metalness={.4} roughness={.3}/></mesh>
 {Array.from({length:9},(_,i)=>{const x=-.12+i*.03,h=.22*Math.sqrt(1-(x/.15)**2);return <Rail key={`v${i}`} a={[x,.76-h,0]} b={[x,.76+h,0]} r={.0014}/>})}
 {Array.from({length:11},(_,i)=>{const y=-.18+i*.036,w=.15*Math.sqrt(1-(y/.22)**2);return <Rail key={`h${i}`} a={[-w,.76+y,0]} b={[w,.76+y,0]} r={.0014}/>})}
 </group>}
function Ball({p}:{p:[number,number,number]}){return <group position={p} {...indoorAction(()=>useHomeActivities.setState({hobby:'三颗网球和一只旧球拍，周末去打球。'}))}><InteractionGlow position={[0,.055,0]} size={.12}/><mesh castShadow><sphereGeometry args={[.045,20,14]}/><CraftMaterial kind="fabric" color="#c7ce79"/></mesh><mesh rotation={[.4,.6,.2]}><torusGeometry args={[.044,.002,6,32]}/><meshStandardMaterial color="#f0ecd0"/></mesh></group>}
export function StairNook(){
 const open=useHomeActivities(s=>s.closetOpen),door=useRef<THREE.Group>(null),racket=useRef<THREE.Group>(null),ball=useRef<THREE.Mesh>(null)
 const side=useMemo(()=>{
  const s=new THREE.Shape(),rise=(STAIRS.top-STAIRS.bottom)/STAIRS.count;s.moveTo(-STAIRS.front,0)
  for(let i=0;i<STAIRS.count;i++){s.lineTo(-STAIRS.front+i*STAIRS.run,(i+1)*rise-.047);s.lineTo(-STAIRS.front+(i+1)*STAIRS.run,(i+1)*rise-.047)}
  s.lineTo(-STAIRS.front+STAIRS.count*STAIRS.run,0);s.closePath()
  const h=new THREE.Path();h.moveTo(-NOOK.doorFront,.035);h.lineTo(-NOOK.doorBack,.035);h.lineTo(-NOOK.doorBack,NOOK.doorHeight);h.lineTo(-NOOK.doorFront,NOOK.doorHeight);h.closePath();s.holes.push(h)
  const g=new THREE.ExtrudeGeometry(s,{depth:.045,bevelEnabled:false});g.rotateY(Math.PI/2);s.holes=[];const right=new THREE.ExtrudeGeometry(s,{depth:.045,bevelEnabled:false});right.rotateY(Math.PI/2);return {left:g,right}
 },[]);useEffect(()=>()=>{side.left.dispose();side.right.dispose()},[side]);useFrame((_,dt)=>{const game=useHobbyPlay.getState();if(racket.current){racket.current.position.lerp(game.tennis?new THREE.Vector3(1.2,3.05,-1.7):new THREE.Vector3(...HOBBY_PROPS[1].p),1-Math.exp(-dt*7));racket.current.rotation.x=THREE.MathUtils.damp(racket.current.rotation.x,game.tennis?Math.PI/2:0,7,dt);racket.current.rotation.y=THREE.MathUtils.damp(racket.current.rotation.y,game.tennis?0:-Math.PI/2,7,dt)}if(ball.current){ball.current.visible=game.tennis;ball.current.position.set(1.2,3.18+.55*Math.sin(Math.PI*game.phase),-.94)}if(door.current)door.current.rotation.y=THREE.MathUtils.damp(door.current.rotation.y,open?-Math.PI*.47:0,7,dt)})
 return <group>
  <mesh geometry={side.left} position={[NOOK.left,2.56,0]} castShadow receiveShadow><CraftMaterial kind="paint" color="#bdc5b4" side={THREE.DoubleSide}/></mesh>
  <mesh geometry={side.right} position={[2.8,2.56,0]} castShadow><CraftMaterial kind="paint" color="#c8cbbf" side={THREE.DoubleSide}/></mesh>
  <Block p={[2.34,4.12,-2.765]} s={[.92,3.12,.04]} color="#c3b3a1" kind="paint"/>
  <Block p={[2.8,4.08,-2.7]} s={[.05,2.94,.06]} color="#b5a18e"/>
  <Block p={[2.34,2.58,-1.9]} s={[.87,.04,1.48]} color="#bba28d"/>
  <group ref={door} position={[1.83,2.595,NOOK.doorBack]} {...indoorAction(()=>{useHomeActivities.getState().toggleCloset();useInterior.getState().go('closet')})}>
   <InteractionGlow position={[-.095,.86,.91]} size={.2}/>
   <Block p={[0,.82,.53]} s={[.045,1.64,1.06]} color="#b5c0ac" kind="paint"/>
   {[.38,1.19].map(y=><Block key={y} p={[-.028,y,.53]} s={[.015,.66,.87]} color="#c5cdbb" kind="paint" r={.015}/>)}
   <mesh position={[-.065,.82,.91]}><sphereGeometry args={[.025,12,8]}/><meshStandardMaterial color="#b29a6f" metalness={.7} roughness={.25}/></mesh>
  </group>
  <group position={[...HOBBY_PROPS[0].p]} rotation={[0,-Math.PI/2,0]}><Guitar/></group>
  <group ref={racket} position={[...HOBBY_PROPS[1].p]} rotation={[0,-Math.PI/2,0]}><Racket/></group>
  <mesh ref={ball} visible={false} castShadow {...indoorAction(()=>useHobbyPlay.getState().hit())}><sphereGeometry args={[.045,20,14]}/><CraftMaterial kind="fabric" color="#c7ce79"/></mesh>
  <Block p={[2.07,2.635,-1.57]} s={[.2,.07,.26]} color="#a08f78"/>
  {[[2.04,2.714,-1.63],[2.11,2.714,-1.55],[2.03,2.714,-1.5]].map((p,i)=><Ball key={i} p={p as [number,number,number]}/>)}
  <Block p={[2.34,2.765,-.75]} s={[.62,.33,.46]} color="#b19cab" kind="fabric" r={.045}/>
  <Block p={[2.34,2.943,-.75]} s={[.64,.035,.48]} color="#c4afba" kind="fabric"/>
  <mesh position={[2.5,4.33,-2.15]}><sphereGeometry args={[.035,12,8]}/><meshStandardMaterial color="#fff1d5" emissive="#ffd09a" emissiveIntensity={open?1.5:.1}/></mesh>
  <pointLight position={[2.3,4.14,-2.1]} color="#ffdda8" intensity={open?1.6:.15} distance={2.2}/>
 </group>
}
