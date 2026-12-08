import { InteractionGlow } from './InteractionGlow'
import {useEffect,useMemo} from 'react'
import * as THREE from 'three'
import {useTexture,Html} from '@react-three/drei'
import type {ThreeEvent} from '@react-three/fiber'
import {Block} from './interior/FineFurniture'
import {CraftMaterial} from './CraftMaterial'
import {OBSERVATORY,INFP_NOTE} from '@/data/observatory'
import {approachObject} from '@/hooks/useExploration'
import {useObservatory} from '@/hooks/useObservatory'
import {useArtModal} from '@/hooks/useArtModal'
import {useStore} from '@/hooks/useStore'
import {groundHeight} from './terrain'
import type {FocusId} from '@/data/focusSpots'
type V3=[number,number,number]
function Strut({a,b,r=.025,color='#8c7b98'}:{a:V3;b:V3;r?:number;color?:string}){const d=new THREE.Vector3(...b).sub(new THREE.Vector3(...a)),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());return <mesh position={new THREE.Vector3(...a).add(new THREE.Vector3(...b)).multiplyScalar(.5)} quaternion={q} castShadow><cylinderGeometry args={[r,r*1.12,d.length(),16]}/><meshStandardMaterial color={color} metalness={.65} roughness={.35}/></mesh>}
function pick(id:FocusId,action:()=>void){return {onClick:(e:ThreeEvent<MouseEvent>)=>{if(e.delta>5||useStore.getState().mode!=='exterior'||useObservatory.getState().open||useArtModal.getState().current)return;e.stopPropagation();approachObject(id,action)},onPointerOver:()=>{document.body.style.cursor='pointer'},onPointerOut:()=>{document.body.style.cursor=''}}}
function Telescope(){return <group position={OBSERVATORY.telescope} {...pick('observatory',()=>useObservatory.getState().show())}>
 <InteractionGlow mode="exterior" position={[.23,1.68,.22]} size={.35}/>
 {[0,2.094,4.189].map(a=><group key={a}><Strut a={[Math.cos(a)*.12,1.05,Math.sin(a)*.12]} b={[Math.cos(a)*.68,.06,Math.sin(a)*.68]} r={.045}/><Strut a={[0,.45,0]} b={[Math.cos(a)*.43,.45,Math.sin(a)*.43]} r={.014}/><mesh position={[Math.cos(a)*.68,.035,Math.sin(a)*.68]}><cylinderGeometry args={[.075,.095,.07,16]}/><meshStandardMaterial color="#49434f" roughness={.9}/></mesh></group>)}
 <mesh position={[0,1.05,0]}><cylinderGeometry args={[.13,.17,.18,32]}/><meshStandardMaterial color="#74677f" metalness={.55} roughness={.35}/></mesh>
 <Strut a={[0,1.1,0]} b={[0,1.42,0]} r={.065}/>
 <mesh position={[.21,1.27,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.09,.09,.1,24]}/><meshStandardMaterial color="#bda6ce" metalness={.55} roughness={.3}/></mesh>
 <group position={[0,1.45,0]} rotation={[-.82,0,0]}>
  <mesh castShadow><cylinderGeometry args={[.15,.135,1.04,48]}/><meshStandardMaterial color="#d5c4e6" metalness={.35} roughness={.3}/></mesh>
  {[-.3,.26].map(y=><group key={y}><mesh position={[0,y,0]}><cylinderGeometry args={[.163,.163,.07,40]}/><meshStandardMaterial color="#a893b6" metalness={.6} roughness={.3}/></mesh>{[-1,1].map(s=><mesh key={s} position={[s*.17,y,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.024,.024,.035,12]}/><meshStandardMaterial color="#dbcaad" metalness={.8} roughness={.3}/></mesh>)}</group>)}
  <mesh position={[0,.58,0]} castShadow><cylinderGeometry args={[.178,.16,.22,48,1,true]}/><meshStandardMaterial color="#f0e7f5" metalness={.35} roughness={.3} side={THREE.DoubleSide}/></mesh>
  <mesh position={[0,.61,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.148,48]}/><meshPhysicalMaterial color="#496787" metalness={.45} roughness={.08} clearcoat={1}/></mesh>
  <mesh position={[0,-.6,0]}><cylinderGeometry args={[.075,.07,.2,32]}/><meshStandardMaterial color="#62576f" metalness={.65} roughness={.25}/></mesh>
  <mesh position={[0,-.73,0]}><cylinderGeometry args={[.085,.085,.1,32]}/><meshStandardMaterial color="#39333f" roughness={.8}/></mesh>
  <mesh position={[.12,-.54,0]} rotation={[0,0,Math.PI/2]}><cylinderGeometry args={[.04,.04,.08,20]}/><meshStandardMaterial color="#cab89f" metalness={.65} roughness={.35}/></mesh>
  <group position={[.19,.15,0]}><Strut a={[-.07,0,0]} b={[0,0,0]} r={.02}/><mesh><cylinderGeometry args={[.036,.03,.35,24]}/><meshStandardMaterial color="#a898b9" metalness={.5} roughness={.3}/></mesh></group>
 </group>
 <Html center position={[0,2.18,0]} distanceFactor={8} occlude zIndexRange={[8,0]}><button className="easel-next" onClick={e=>{e.stopPropagation();approachObject('observatory',()=>useObservatory.getState().show())}}>白羊座观星</button></Html>
 </group>}
function NoteTable(){const texture=useTexture(INFP_NOTE.src);useEffect(()=>{texture.colorSpace=THREE.SRGBColorSpace;texture.anisotropy=4},[texture]);return <group position={OBSERVATORY.table}>
 <Block p={[0,.75,0]} s={[1.35,.08,.95]} color="#bfa28f" r={.08}/>
 {[-.5,.5].flatMap(x=>[-.32,.32].map(z=><Strut key={`${x}${z}`} a={[x,.7,z]} b={[x*1.05,0,z*1.05]} r={.035} color="#8b778e"/>))}
 <group position={[-.08,.797,.03]} rotation={[0,-.1,0]} {...pick('starNote',()=>useArtModal.getState().open(INFP_NOTE))}>
  <InteractionGlow mode="exterior" position={[.21,.06,.22]} size={.24}/>
  <Block p={[0,0,0]} s={[.53,.009,.6]} color="#f5e9d8" kind="paint" r={.006}/>
  <mesh position={[0,.006,0]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.51,.51]}/><meshBasicMaterial map={texture}/></mesh>
  <mesh position={[.21,.014,-.25]} rotation={[-Math.PI/2,0,.3]}><torusGeometry args={[.033,.004,7,20]}/><meshStandardMaterial color="#a690b4" metalness={.7} roughness={.3}/></mesh>
 </group>
 <group position={[.48,.8,-.24]}><mesh position={[0,.08,0]}><cylinderGeometry args={[.075,.09,.16,24]}/><CraftMaterial color="#ba9bce" kind="paint"/></mesh><mesh position={[0,.22,0]}><sphereGeometry args={[.065,16,12]}/><meshStandardMaterial color="#ffda9d" emissive="#ffc37a" emissiveIntensity={.8}/></mesh><pointLight position={[0,.25,0]} intensity={.5} color="#ffd9ad" distance={2}/></group>
 </group>}
export function Observatory(){const [x,y,z]=OBSERVATORY.center;const path=useMemo(()=>[[4.85,-3.8],[4.5,-4.6],[3.65,-4.98],[2.65,-5.03],[1.6,-5.07],[.5,-5.06]],[]);return <group>
 <group position={OBSERVATORY.center}>
  <Block p={[0,-.13,0]} s={[4.8,.16,3.2]} color="#9c8186" r={.08}/>
  {Array.from({length:18},(_,i)=><Block key={i} p={[0,-.03,-1.51+i*.178]} s={[4.74,.06,.166]} color={i%3?'#c6aa9d':'#bba095'} r={.012}/>)}
  {[-2.22,2.22].flatMap(px=>[-1.45,0,1.45].map(pz=><group key={`${px}${pz}`}><Strut a={[px,0,pz]} b={[px,.75,pz]} r={.03}/><mesh position={[px,.81,pz]}><sphereGeometry args={[.06,12,10]}/><meshStandardMaterial color="#ead4a9" emissive="#f1c987" emissiveIntensity={.6}/></mesh></group>))}
  {[-2.22,2.22].map(px=><Strut key={px} a={[px,.68,-1.45]} b={[px,.68,1.45]} r={.018}/>)}
  <Strut a={[-2.22,.68,-1.45]} b={[2.22,.68,-1.45]} r={.018}/>
  <Block p={[0,-.165,1.77]} s={[1.45,.11,.38]} color="#b49b91" r={.025}/>
 </group>
 {path.map(([px,pz],i)=><mesh key={i} position={[px,groundHeight(px,pz)+.035,pz]} rotation={[0,i*.2,0]} receiveShadow><cylinderGeometry args={[.3,.33,.07,9]}/><CraftMaterial kind="stone" color="#d1c3d8"/></mesh>)}
 {[-1,1].flatMap(a=>[-1,1].map(b=><Strut key={`${a}${b}`} a={[x+a*2.05,groundHeight(x+a*2.05,z+b*1.3),z+b*1.3]} b={[x+a*2.05,y-.1,z+b*1.3]} r={.07}/>))}
 <Telescope/><NoteTable/>
 </group>}
