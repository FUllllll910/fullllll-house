import { InteractionGlow } from '../InteractionGlow'
import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useTexture } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { albums } from '@/data/interior'
import { useRecordPlayer } from '@/hooks/useRecordPlayer'
import { useInterior } from '@/hooks/useInterior'
import { useStore } from '@/hooks/useStore'
import { toggleRecordPlayback } from '@/components/UI/HouseMediaRuntime'
import { indoorAction } from './indoorActions'
import { Block } from './FineFurniture'
import { Rail } from './Architecture'
import { recordPath } from './recordMotion'
import { RECORD_PLAYER, RECORD_LANDING } from './roomLayout'
export function chooseAlbum(id:string){useRecordPlayer.getState().select(id);useInterior.getState().go('records')}
function Sleeve({index}:{index:number}){const a=albums[index],t=useTexture(a.src);useEffect(()=>{t.colorSpace=THREE.SRGBColorSpace},[t]);return <group position={[-2.48+index*.46,7.34,-3.59]} {...indoorAction(()=>chooseAlbum(a.id))}><InteractionGlow position={[.15,.15,.05]} size={.18}/><Block s={[.41,.41,.035]} color="#ae9280"/><mesh position={[0,0,.02]}><planeGeometry args={[.36,.36]}/><meshBasicMaterial map={t}/></mesh></group>}
function Vinyl(){const state=useRecordPlayer(),disc=useRef<THREE.Group>(null),arm=useRef<THREE.Group>(null)
 useFrame((_,dt)=>{if(!disc.current)return;const index=Math.max(0,albums.findIndex(a=>a.id===state.album));disc.current.position.copy(state.stage==='dropping'?recordPath(index,state.progress):new THREE.Vector3(...RECORD_LANDING));disc.current.rotation.x=state.stage==='dropping'?Math.PI/2*(1-Math.min(1,state.progress/.7)):0;if(state.stage==='playing'&&!useStore.getState().reduceMotion)disc.current.rotation.y+=dt*3.49;else if(state.stage==='dropping')disc.current.rotation.y=0
 if(arm.current)arm.current.rotation.y=THREE.MathUtils.damp(arm.current.rotation.y,state.stage==='playing'?-.42:0,5,dt)
 })
 return <><group ref={disc} visible={!!state.album} {...indoorAction(()=>void toggleRecordPlayback())}>
  <mesh castShadow><cylinderGeometry args={[.139,.139,.006,64]}/><meshStandardMaterial color="#24232a" metalness={.25} roughness={.38}/></mesh>
  {Array.from({length:12},(_,i)=><mesh key={i} position={[0,.004,0]} rotation={[-Math.PI/2,0,0]}><ringGeometry args={[.055+i*.0065,.056+i*.0065,64]}/><meshStandardMaterial color="#49444e" roughness={.5}/></mesh>)}
  <mesh position={[0,.005,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.045,32]}/><meshStandardMaterial color={['#bca4c7','#a8bfb3','#cdb591','#9eacc5'][Math.max(0,albums.findIndex(a=>a.id===state.album))]}/></mesh>
  <mesh position={[0,.006,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.008,12]}/><meshStandardMaterial color="#37333b"/></mesh>
 </group><group position={[RECORD_PLAYER[0]+.16,RECORD_PLAYER[1]+.105,RECORD_PLAYER[2]-.13]} ref={arm}>
 <mesh><cylinderGeometry args={[.018,.025,.035,16]}/><meshStandardMaterial color="#c0b8ac" metalness={.8} roughness={.25}/></mesh><Rail a={[0,.02,0]} b={[-.075,.025,.23]} r={.008}/><Block s={[.035,.015,.055]} p={[-.075,.016,.23]} color="#5b5060" r={.008}/>
 </group></>
}
export function RecordCorner(){return <group>
 {albums.map((a,i)=><Sleeve key={a.id} index={i}/>)}
 <group position={RECORD_PLAYER} {...indoorAction(()=>{useInterior.getState().go('records')})}>
  <InteractionGlow position={[.18,.14,.16]} size={.22}/>
  <Block s={[.46,.08,.42]} p={[0,.04,0]} color="#bc9e86" r={.028}/>
  <Block s={[.43,.008,.39]} p={[0,.084,0]} color="#625667" kind="paint" r={.015}/>
  <mesh position={[-.06,.092,-.01]}><cylinderGeometry args={[.145,.145,.012,48]}/><meshStandardMaterial color="#aaa5a7" metalness={.65} roughness={.32}/></mesh>
  <mesh position={[-.06,.106,-.01]}><cylinderGeometry args={[.005,.005,.024,12]}/><meshStandardMaterial color="#d4ccbe" metalness={.7} roughness={.2}/></mesh>
  <mesh position={[.17,.093,.14]}><cylinderGeometry args={[.023,.023,.016,20]}/><meshStandardMaterial color="#d5c6ad" metalness={.5} roughness={.3}/></mesh>
 </group><Vinyl/>
 </group>}
