import { InteractionGlow } from '../InteractionGlow'
import { SofaPlushies } from './SofaPlushies'
import { useKeepsakes } from '@/hooks/useKeepsakes'
import { keepsakeTexture } from '../KeepsakeDetails'
import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { useTexture } from '@react-three/drei'
import { useInterior } from '@/hooks/useInterior'
import { useArtModal } from '@/hooks/useArtModal'
import { useObjectStory } from '@/hooks/useObjectStory'
import { useSceneDetails } from '@/hooks/useSceneDetails'
import { CraftMaterial } from '../CraftMaterial'
import { Block, Bed, Sofa, Table, Chair, Vase, Lamp } from './FineFurniture'
import { CookingStation, CoffeeMachine } from './KitchenPlay'
import { StairNook } from './StairNook'
import { indoorAction as action } from './indoorActions'
import { FURNITURE, CHAIR_YAW, TENNIS_WALL_FRAMES } from './roomLayout'
import { RecordCorner } from './RecordCorner'
import { SheerCurtains } from './SheerCurtains'
import { CoffeeStation } from './CoffeeStation'
import { certificateTexture, bookSpineTexture, badgeTexture } from './textures'
import { artworks, tennisPhotos, eduPhotos, courseBooks, mugs, certificate } from '@/data/interior'
export const TV_POS=new THREE.Vector3(0,3.8,-3.86)
export const TV_SIZE={w:1.35,h:.82}
export const PHOTO_SPOTS:[number,number,number][]=[[-1.05,3.45,1.025],[-1.05,4.25,1.025]]
function Picture({src,title,p,size=[.5,.4],rotation=0,big,gallery}:{src:string;big?:string;gallery?:'tennis';title:string;p:[number,number,number];size?:[number,number];rotation?:number}){
 const t=useTexture(src);useEffect(()=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4},[t])
 const image=t.image as {width:number;height:number},ratio=image.width/image.height,w=Math.min(size[0],size[1]*ratio),h=w/ratio
 return <group position={p} rotation={[0,rotation,0]} {...action(()=>useArtModal.getState().open({src:big??src,title,gallery}))}><InteractionGlow position={[size[0]/2-.03,size[1]/2-.03,.055]} size={.19}/><Block s={[size[0]+.08,size[1]+.08,.04]} r={.012} color="#a98e7d"/><mesh position={[0,0,.022]}><planeGeometry args={[size[0]+.03,size[1]+.03]}/><meshStandardMaterial color="#f4ecdf"/></mesh><mesh position={[0,0,.025]}><planeGeometry args={[w,h]}/><meshBasicMaterial map={t}/></mesh></group>
}
function Book({title,index,p}:{title:string;index:number;p:[number,number,number]}){
 const color=['#91b4a2','#bc9cba','#c1ad85','#8f9db6'][index%4],t=useMemo(()=>bookSpineTexture(title,color),[title,color]);useEffect(()=>()=>t.dispose(),[t])
 return <group position={p} {...action(()=>useObjectStory.getState().open('courses'))}><Block s={[.1,.29,.2]} r={.006} color={color}/><Block s={[.085,.26,.18]} p={[0,.002,.005]} color="#e5daca" r={.004}/><mesh position={[0,0,.106]}><planeGeometry args={[.1,.28]}/><meshBasicMaterial map={t}/></mesh></group>
}
function Cup({i,p}:{i:number;p:[number,number,number]}){
 const m=mugs[i%mugs.length],t=useMemo(()=>badgeTexture(m.badge,m.badgeColor),[m]);useEffect(()=>()=>t.dispose(),[t])
 return <group position={p} scale={.75} {...action(()=>useObjectStory.getState().open('tools'))}><mesh><cylinderGeometry args={[.09,.075,.21,28,1,true]}/><meshStandardMaterial color={m.color} roughness={.28} side={THREE.DoubleSide}/></mesh><mesh position={[0,.095,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.078,28]}/><meshStandardMaterial color="#644033"/></mesh><mesh position={[.085,0,0]}><torusGeometry args={[.05,.012,9,20]}/><meshStandardMaterial color={m.color} roughness={.3}/></mesh><mesh position={[0,0,.091]}><planeGeometry args={[.12,.12]}/><meshBasicMaterial map={t} transparent/></mesh></group>
}
function CupCabinet(){return <group rotation={[0,-Math.PI/2,0]}><InteractionGlow position={[.28,1.52,.26]} size={.28}/>
 <Block s={[.85,.28,.4]} p={[0,.16,0]} color="#9e8790"/>
 <Block s={[.85,.06,.4]} p={[0,1.98,0]} color="#b29785"/>
 {[-.405,.405].map(x=><Block key={x} s={[.04,1.76,.4]} p={[x,1.08,0]} color="#b29785"/>)}
 <Block s={[.77,1.7,.025]} p={[0,1.1,-.185]} color="#827776"/>
 {[0,1,2,3,4].map(row=><group key={row}>
  <Block s={[.77,.03,.36]} p={[0,.45+row*.28,0]} color="#c1a88f"/>
  {[0,1,2].map(col=><Cup key={col} i={row*3+col} p={[-.25+col*.25,.545+row*.28,.025]}/>)}
 </group>)}
 <Block s={[.75,.03,.4]} p={[0,1.85,0]} color="#e8d5aa" kind="paint"/>
</group>}
function Kitchen(){return <group>
 <Block s={[.62,.83,2.45]} p={[0,.445,0]} color="#a9c6b5" kind="paint"/>
 <Block s={[.67,.06,2.48]} p={[0,.89,0]} color="#e5dace" kind="stone" r={.025}/>
 {[-.8,0,.8].map(z=><group key={z}><Block s={[.035,.69,.73]} p={[.33,.46,z]} kind="paint" color="#bfd0bf"/><mesh position={[.365,.65,z]} rotation={[0,0,Math.PI/2]}><capsuleGeometry args={[.012,.13,4,8]}/><meshStandardMaterial color="#ab9175" metalness={.65} roughness={.3}/></mesh></group>)}

 <Block p={[-.1,2.25,0]} s={[.3,.045,2.35]} color="#bb9d87"/>
 <group position={[-.08,2.275,-.8]}><Vase/></group>
 {[-.1,.1].map((z,i)=><Block key={z} s={[.16,.2,.16]} p={[-.06,2.41,z+.65]} color={i?'#e1c5b1':'#d4c2da'} kind="paint"/>)}
</group>}
function Console(){return <group {...action(()=>useInterior.setState({tvOpen:true}))}><InteractionGlow position={[.62,1.55,-.12]} size={.24}/>
 {[-.72,.72].flatMap(x=>[-.13,.13].map(z=><Block key={`${x}${z}`} s={[.06,.15,.06]} p={[x,.075,z]}/>))}
 <Block s={[1.8,.38,.44]} p={[0,.35,0]}/>{[-.57,0,.57].map(x=><group key={x}><Block s={[.52,.28,.03]} p={[x,.35,.23]} color="#cbb098"/>{[-.15,-.1,-.05,0,.05,.1,.15].map(dx=><Block key={dx} s={[.012,.22,.012]} p={[x+dx,.35,.25]} color="#9e8472" r={.004}/>)}</group>)}
 <group position={[0,1.24,-.18]}><Block s={[1.48,.93,.065]} color="#403746" r={.035}/><mesh position={[0,0,.037]}><planeGeometry args={[1.35,.82]}/><meshStandardMaterial color="#566a82" emissive="#8ba7ba" emissiveIntensity={.28} roughness={.22}/></mesh><mesh position={[0,0,.04]}><planeGeometry args={[1.15,.018]}/><meshBasicMaterial color="#d7c2dd"/></mesh><mesh position={[0,-.16,.04]}><planeGeometry args={[.65,.012]}/><meshBasicMaterial color="#e9d4b6"/></mesh>{[-.42,.42].map(x=><Block key={x} s={[.035,.27,.04]} p={[x,-.57,.02]} color="#514650" rotation={[0,0,-x*.4]}/>)}</group>
</group>}
function Bookcase(){return <group {...action(()=>useObjectStory.getState().open('courses'))}><InteractionGlow position={[.28,.9,.21]} size={.24}/>
 {[-.4,.4].map(x=><Block key={x} p={[x,.72,0]} s={[.05,1.44,.3]}/>)}
 {[.05,.48,.91,1.41].map(y=><Block key={y} p={[0,y,0]} s={[.85,.045,.3]}/>)}
 <Block p={[0,.72,-.14]} s={[.8,1.4,.025]} color="#a38e81"/>
 {[...courseBooks.bachelor.titles,...courseBooks.master.titles].map((title,i)=><Book key={title} title={title} index={i} p={[-.26+(i%4)*.16,i<4?.2175:.6475,.02]}/>)}
 <group position={[.12,1.433,0]} scale={.85}><Vase/></group>
</group>}
function Certificate(){const t=useMemo(()=>certificateTexture(certificate.title,certificate.lines),[]);useEffect(()=>()=>t.dispose(),[t]);return <group position={[0,4.95,-3.99]} {...action(()=>useObjectStory.getState().open('certificate'))}><InteractionGlow position={[.4,.2,.06]} size={.2}/><Block s={[1,.6,.035]}/><mesh position={[0,0,.023]}><planeGeometry args={[.92,.52]}/><meshBasicMaterial map={t}/></mesh></group>}
function Nightstand(){return <group><Block s={[.5,.46,.5]} p={[0,.3,0]}/><Block s={[.43,.18,.03]} p={[0,.37,.26]} color="#dac2aa"/><mesh position={[0,.37,.29]}><sphereGeometry args={[.02,10,8]}/><meshStandardMaterial color="#aa8e6c" metalness={.6} roughness={.3}/></mesh></group>}
function Desk(){const paper=useMemo(()=>keepsakeTexture('certificates'),[]);useEffect(()=>()=>paper.dispose(),[paper]);return <group><Table w={1.3} d={.6} h={.78}/><Block s={[.52,.12,.42]} p={[.25,.67,.01]} color="#ad9584"/><group position={[-.1,.8,0]} {...action(()=>useKeepsakes.getState().open('certificates'))}><InteractionGlow position={[-.16,.055,.1]} size={.23}/>
 {[0,1,2].map(i=><group key={i} position={[i*.009,i*.006,i*.005]} rotation={[0,(i-1)*.06,0]}><Block s={[.43,.004,.32]} color={i%2?'#e5d4dc':'#f1e8e0'} r={.001}/></group>)}
 <mesh position={[.018,.015,.01]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[.43,.32]}/><meshStandardMaterial map={paper} roughness={.9}/></mesh>
 </group><mesh position={[.2,.84,0]} rotation={[Math.PI/2,0,.3]}><cylinderGeometry args={[.007,.007,.25,8]}/><meshStandardMaterial color="#b092bc"/></mesh><group position={[-.47,.78,.05]}><Lamp small interactive/></group><group position={[.48,.78,.08]}><Vase interactive/></group></group>}
export function Rooms(){return <group>
 {FURNITURE.map(o=><group key={o.id} position={[...o.p]}>
  {o.id==='sofa'?<group {...action(()=>useInterior.getState().go('sofa'))}><InteractionGlow position={[.8,.55,.26]} size={.27}/><Sofa pillows={false}/></group>:o.id==='coffee-table'?<Table w={1.6} d={1.05} h={.7}/>:o.id==='chair'||o.id==='desk-chair'?<group rotation={[0,CHAIR_YAW[o.id],0]}><Chair/></group>:o.id==='cup-cabinet'?<CupCabinet/>:o.id==='kitchen'?<Kitchen/>:o.id==='console'?<Console/>:o.id==='bed'?<Bed/>:o.id==='books'?<Bookcase/>:o.id==='desk'?<Desk/>:<Nightstand/>}
 </group>)}
 <SofaPlushies/>
 {tennisPhotos.map((photo,i)=><Picture key={photo.id} src={photo.src} big={photo.big} gallery="tennis" title={photo.title} p={TENNIS_WALL_FRAMES[i].p} size={TENNIS_WALL_FRAMES[i].size}/>)}
 <RecordCorner/><SheerCurtains/><CoffeeStation/><CoffeeMachine/><CookingStation/><StairNook/>
 <mesh position={[-1.55,2.57,-.95]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[2.35,2.4]}/><CraftMaterial kind="fabric" color="#b89dc9"/></mesh>
 <mesh position={[-1.8,5.73,-2.1]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[2,2.6]}/><CraftMaterial kind="fabric" color="#c0a8d7"/></mesh>
 <Certificate/>
 {eduPhotos.map((p,i)=><Picture key={p.id} src={p.src} title={p.title} p={PHOTO_SPOTS[i]} size={[.52,.36]} rotation={Math.PI}/>)}
 {artworks.slice(0,2).map((a,i)=><Picture key={a.id} src={a.big} title={a.title} p={[-2.89,7.2,-2.8+i*2.6]} size={[.44,.38]} rotation={Math.PI/2}/>)}
 <Picture src={artworks[2].big} title={artworks[2].title} p={[1.2,7.38,-3.59]} size={[.44,.38]}/>
 <group position={[-1.09,3.267,-1.88]} rotation={[-Math.PI/2,0,.1]} {...action(()=>useSceneDetails.setState({resumeOpen:true}))}><InteractionGlow position={[.09,.12,.04]} size={.18}/><mesh><planeGeometry args={[.22,.32]}/><meshStandardMaterial color="#f3eadc"/></mesh>{[0,1,2,3].map(i=><mesh key={i} position={[0,.09-i*.05,.002]}><planeGeometry args={[.16,.008]}/><meshBasicMaterial color="#9c879d"/></mesh>)}</group>
 <pointLight position={[0,4.95,-1.6]} color="#ffe2c5" intensity={9} distance={8}/>
 <pointLight position={[-2.2,4.4,-2.6]} color="#e9e0f4" intensity={4} distance={4}/>
 <pointLight position={[2.34,7.4,-2.8]} color="#ffe4cc" intensity={7} distance={6}/>
 <pointLight position={[0,7.5,-1.3]} color="#f1dfef" intensity={6} distance={6}/>
</group>}
