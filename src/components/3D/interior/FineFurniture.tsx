import { useMemo, useEffect, type ReactNode } from 'react'
import * as THREE from 'three'
import { RoundedBox } from '@react-three/drei'
import { CraftMaterial } from '../CraftMaterial'
import { Rail } from './Architecture'
export function Block({p=[0,0,0],s,color='#bca08e',kind='wood',r=.025,rotation,children}:{p?:[number,number,number];s:[number,number,number];color?:string;kind?:'wood'|'fabric'|'paint'|'stone';r?:number;rotation?:[number,number,number];children?:ReactNode}){return <RoundedBox args={s} position={p} rotation={rotation} radius={Math.min(r,...s.map(v=>v*.45))} smoothness={3} castShadow receiveShadow><CraftMaterial color={color} kind={kind}/>{children}</RoundedBox>}
export function Cushion({p,s,color}:{p:[number,number,number];s:[number,number,number];color:string}){return <group position={p}><Block s={s} color={color} kind="fabric" r={.09}/><mesh rotation={[-Math.PI/2,0,0]} position={[0,s[1]/2-.025,0]}><tubeGeometry args={[new THREE.CatmullRomCurve3([new THREE.Vector3(-s[0]*.43,-s[2]*.43,0),new THREE.Vector3(s[0]*.43,-s[2]*.43,0),new THREE.Vector3(s[0]*.43,s[2]*.43,0),new THREE.Vector3(-s[0]*.43,s[2]*.43,0)],true,'centripetal'),48,.006,5,true]}/><meshStandardMaterial color={color} roughness={1}/></mesh></group>}
export function Sofa({pillows=true}:{pillows?:boolean}){return <group>
 {[-.8,.8].flatMap(x=>[-.3,.3].map(z=><mesh key={`${x}${z}`} position={[x,.1,z]}><cylinderGeometry args={[.035,.05,.2,12]}/><CraftMaterial color="#836e65"/></mesh>))}
 <Block s={[2.05,.25,.9]} p={[0,.3,0]} color="#9e80b6" kind="fabric" r={.1}/>
 <Block s={[1.95,.6,.2]} p={[0,.65,.35]} color="#9e80b6" kind="fabric" r={.095}/>
 {[-.93,.93].map(x=><Block key={x} s={[.19,.5,.88]} p={[x,.53,0]} color="#9e80b6" kind="fabric" r={.09}/>)}
 {[-.44,.44].map(x=><group key={x}><Cushion p={[x,.48,-.08]} s={[.83,.18,.65]} color="#bfa5d5"/><Cushion p={[x,.76,.22]} s={[.8,.36,.18]} color="#af91c9"/></group>)}
 {pillows&&<><group rotation={[0,.1,-.2]}><Cushion p={[-.65,.71,-.08]} s={[.32,.32,.13]} color="#e5d7ef"/></group>
 <group rotation={[0,-.1,.15]}><Cushion p={[.65,.71,-.08]} s={[.3,.3,.13]} color="#8970a4"/></group></>}
</group>}
export function Table({w=1.15,d=.75,h=.62}:{w?:number;d?:number;h?:number}){return <group><Block s={[w,.075,d]} p={[0,h-.0375,0]} r={.06} color="#cfb198"/>{[-1,1].flatMap(x=>[-1,1].map(z=><mesh key={`${x}${z}`} position={[x*w*.38,(h-.075)/2,z*d*.34]} rotation={[z*.06,0,-x*.07]}><cylinderGeometry args={[.027,.042,h-.075,12]}/><CraftMaterial color="#9b8172"/></mesh>))}</group>}
export function Chair(){const back=useMemo(()=>new THREE.CatmullRomCurve3([new THREE.Vector3(-.22,.5,.18),new THREE.Vector3(-.22,.87,.2),new THREE.Vector3(0,.92,.23),new THREE.Vector3(.22,.87,.2),new THREE.Vector3(.22,.5,.18)]),[]);return <group>
 {[-.18,.18].flatMap(x=>[-.18,.18].map(z=><Rail key={`${x}${z}`} a={[x*1.1,0,z*1.1]} b={[x,.48,z]} r={.026}/>))}
 <Block p={[0,.46,0]} s={[.48,.07,.48]} r={.05}/><Cushion p={[0,.51,0]} s={[.42,.07,.4]} color="#b79aca"/>
 <mesh><tubeGeometry args={[back,36,.026,9,false]}/><CraftMaterial color="#b69884"/></mesh>
 {[-.13,0,.13].map(x=><Rail key={x} a={[x,.52,.2]} b={[x,.87,.22]} r={.012}/>)}
</group>}
export function Duvet(){const g=useMemo(()=>{const geo=new THREE.PlaneGeometry(1.72,1.55,48,40);geo.rotateX(-Math.PI/2);const p=geo.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),drape=Math.max(0,Math.abs(x)-.75)*2.8;p.setY(i,.59-drape+.025*Math.sin(z*20+x*4)*Math.cos(x*9)+.012*Math.sin(x*38+z*7))}geo.computeVertexNormals();return geo},[]);useEffect(()=>()=>g.dispose(),[g]);return <mesh geometry={g} position={[0,0,.25]} castShadow receiveShadow><CraftMaterial kind="fabric" color="#a186c0" side={THREE.DoubleSide}/></mesh>}
export function Bed(){return <group>
 {[-.65,.65].flatMap(x=>[-.93,.93].map(z=><Block key={`${x}${z}`} p={[x,.09,z]} s={[.1,.18,.1]}/>))}
 <Block p={[0,.25,0]} s={[1.62,.2,2.18]} r={.05}/><Cushion p={[0,.43,0]} s={[1.52,.23,2.08]} color="#e6ddee"/>
 <Block p={[0,.64,-1.06]} s={[1.65,1.05,.1]} r={.045} color="#b59b8a"/>
 {Array.from({length:11},(_,i)=><Block key={i} p={[-.72+i*.144,.77,-.998]} s={[.045,.64,.025]} r={.01} color="#cfb6a0"/>)}
 <Duvet/>{[-.39,.39].map(x=><Cushion key={x} p={[x,.62,-.73]} s={[.66,.18,.4]} color="#d8c4ed"/>)}
</group>}
export function Lamp({small=false}:{small?:boolean}){return <group scale={small?.42:1}><mesh position={[0,.04,0]}><cylinderGeometry args={[.18,.2,.08,24]}/><CraftMaterial color="#a38a78"/></mesh><Rail a={[0,.06,0]} b={[0,1.1,0]} r={.018}/><mesh position={[0,1.16,0]}><cylinderGeometry args={[.16,.28,.35,32,1,true]}/><CraftMaterial kind="fabric" color="#e2d1ec" side={THREE.DoubleSide}/></mesh><mesh position={[0,1.1,0]}><sphereGeometry args={[.07,16,12]}/><meshStandardMaterial color="#ffdfb8" emissive="#ffc27d" emissiveIntensity={1}/></mesh><pointLight position={[0,1.07,0]} color="#ffd5ac" intensity={small?1:2.5} distance={small?2.5:4}/></group>}
export function Vase(){const g=useMemo(()=>new THREE.LatheGeometry([new THREE.Vector2(.055,0),new THREE.Vector2(.09,.04),new THREE.Vector2(.1,.13),new THREE.Vector2(.045,.2),new THREE.Vector2(.04,.27),new THREE.Vector2(.033,.27),new THREE.Vector2(.038,.2)],24),[]);useEffect(()=>()=>g.dispose(),[g]);return <group><mesh geometry={g} castShadow><meshStandardMaterial color="#d3b2c7" roughness={.35} side={THREE.DoubleSide}/></mesh>{[-1,0,1].map(i=><group key={i}><Rail a={[0,.15,0]} b={[i*.08,.45+Math.abs(i)*.05,i*.035]} r={.006}/><mesh position={[i*.08,.45+Math.abs(i)*.05,i*.035]} rotation={[.3,0,i*.6]} scale={[.035,.12,.018]}><sphereGeometry args={[1,12,8]}/><CraftMaterial kind="paint" color="#8eaf99"/></mesh></group>)}</group>}
