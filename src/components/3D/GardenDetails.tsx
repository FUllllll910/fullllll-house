import { InteractionGlow } from './InteractionGlow'
import { AlbumBook, PathLamp } from './KeepsakeDetails'
import { PERGOLA, PATH_LAMPS, PROJECT_BOARD, GARDEN_PATH_STONES } from '@/data/gardenLayout'
import { useKeepsakes } from '@/hooks/useKeepsakes'
import { useExploration, approachObject } from '@/hooks/useExploration'
import type { FocusId } from '@/data/focusSpots'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import * as THREE from 'three'
import { Html, RoundedBox, useTexture } from '@react-three/drei'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { groundHeight } from './terrain'
import { useStore } from '@/hooks/useStore'
import { useObjectStory } from '@/hooks/useObjectStory'
import { useArtModal } from '@/hooks/useArtModal'
import { artworks } from '@/data/interior'
import { projects } from '@/data/projects'

type Vec = [number, number, number]
type Instance = {p: Vec; s: Vec; r?: Vec; color: string}
const ink = '#766781', wood = '#c6a9a0', cream = '#f0e5d7'
function Batch({items, shape}: {items: Instance[]; shape: 'stone' | 'leaf' | 'flower'}) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useEffect(() => {
    if(!ref.current) return
    const m = new THREE.Object3D()
    items.forEach((v,i)=>{m.position.set(...v.p);m.scale.set(...v.s);m.rotation.set(...(v.r??[0,0,0]));m.updateMatrix();ref.current!.setMatrixAt(i,m.matrix);ref.current!.setColorAt(i,new THREE.Color(v.color))})
    ref.current.instanceMatrix.needsUpdate = true
    if(ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
    ref.current.computeBoundingSphere()
  },[items])
  return <instancedMesh ref={ref} args={[undefined,undefined,items.length]} receiveShadow castShadow>
    {shape==='stone'?<cylinderGeometry args={[1,1,.18,7]}/>:shape==='leaf'?<sphereGeometry args={[1,7,5]}/>:<icosahedronGeometry args={[1,0]}/>}
    <celMaterial />
  </instancedMesh>
}
function Rod({a,b,r=.04,color=ink}:{a:Vec;b:Vec;r?:number;color?:string}) {
  const {mid,q,len}=useMemo(()=>{const u=new THREE.Vector3(...a),v=new THREE.Vector3(...b),dir=v.clone().sub(u);return {mid:u.add(v).multiplyScalar(.5),q:new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),dir.clone().normalize()),len:dir.length()}},[a,b])
  return <mesh position={mid} quaternion={q} castShadow><cylinderGeometry args={[r,r,len,7]}/><celMaterial color={color}/></mesh>
}
function Box({p,s,color=wood}:{p:Vec;s:Vec;color?:string}) {
  return <mesh position={p} castShadow receiveShadow><boxGeometry args={s}/><celMaterial color={color}/></mesh>
}
function Pickable({label,onPick,children,position=[0,0,0],focus}:{label:string;onPick:()=>void;children:ReactNode;position?:Vec;focus:FocusId}) {
  const [hover,setHover]=useState(false)
  const mode=useStore(s=>s.mode)
  const activate=(e:ThreeEvent<MouseEvent>)=>{if(mode!=='exterior'||e.delta>5)return;e.stopPropagation();approachObject(focus,onPick)}
  useEffect(()=>()=>{document.body.style.cursor=''},[])
  return <group position={position} onClick={activate} onPointerOver={e=>{if(mode!=='exterior')return;e.stopPropagation();setHover(true);document.body.style.cursor='pointer'}} onPointerOut={()=>{setHover(false);document.body.style.cursor=''}}>
    {children}
    <InteractionGlow mode="exterior" position={focus==='reading'?[.1,.22,.05]:focus==='swing'?[0,.35,.2]:[.35,.2,.1]} size={focus==='swing'?.42:.3}/>
    {hover&&<Html center zIndexRange={[8,0]} position={[0,1.3,0]} style={{pointerEvents:'none'}}><span className="quiet-hint">{label}</span></Html>}
  </group>
}
function Cable({a,b,sag=.4,bulbs=8}:{a:Vec;b:Vec;sag?:number;bulbs?:number}) {
  const curve=useMemo(()=>new THREE.QuadraticBezierCurve3(new THREE.Vector3(...a),new THREE.Vector3(...a).lerp(new THREE.Vector3(...b),.5).add(new THREE.Vector3(0,-sag,0)),new THREE.Vector3(...b)),[a,b,sag])
  return <group><mesh><tubeGeometry args={[curve,24,.014,5,false]}/><celMaterial color={ink}/></mesh>{Array.from({length:bulbs},(_,i)=>{const p=curve.getPoint((i+.5)/bulbs);return <group key={i} position={p}><Rod a={[0,0,0]} b={[0,-.17,0]} r={.012}/><mesh position={[0,-.22,0]}><sphereGeometry args={[.065,8,7]}/><celMaterial color={cream} emissive="#f5cb91" emissiveIntensity={1.3}/></mesh></group>})}</group>
}
function Landscape() {
  const data=useMemo(()=>{
    const stones:Instance[]=[], leaves:Instance[]=[],flowers:Instance[]=[]
    GARDEN_PATH_STONES.forEach(p=>stones.push({p:[p.x,groundHeight(p.x,p.z)+p.raise,p.z],s:[p.w,p.yScale,p.d],r:[0,p.yaw,0],color:p.color}))
    // Small clusters, not an evenly-spaced ring of copied plants.
    const beds=[[-5,-4.5],[-7.6,-4.8],[-8,-.4],[-8,2],[-4.5,6.7],[3.6,7.6],[7.5,-4.9],[5,-5.7],[6.8,1.2],[-3.9,-6.2]]
    beds.forEach(([cx,cz],b)=>{
      for(let j=0;j<7;j++){
        const a=j*2.399+b, x=cx+Math.cos(a)*(.25+j*.09), z=cz+Math.sin(a)*(.25+j*.09), y=groundHeight(x,z)
        for(let k=0;k<4;k++){
          const angle=k*1.57+j
          leaves.push({p:[x+Math.sin(angle)*.14,y+.14,z+Math.cos(angle)*.14],s:[.11,.28,.045],r:[Math.cos(angle)*.65,angle,Math.sin(angle)*.65],color:['#6d9e86','#8fb69a','#bdd0a4'][(j+k+b)%3]})
        }
        if(j%2===0)for(let k=0;k<5;k++)flowers.push({p:[x+Math.cos(k*1.257)*.07,y+.36,z+Math.sin(k*1.257)*.07],s:[.075,.035,.075],color:b%2?'#e4bfd0':'#f1dfb3'})
      }
    })
    // Tide-worn stones along the back coast, kept off the front beach.
    for(let i=0;i<40;i++){
      const a=Math.PI+(i/39)*Math.PI, r=10.6+.5*Math.sin(i*1.8),x=Math.cos(a)*r,z=Math.sin(a)*r
      stones.push({p:[x,groundHeight(x,z)+.1,z],s:[.25+(i%4)*.1,2+(i%3),.4],r:[.15,i*.8,.1],color:['#b8a8be','#c9bbc8','#a1b2ac'][i%3]})
    }
    return {stones,leaves,flowers}
  },[])
  return <group><Batch items={data.stones} shape="stone"/><Batch items={data.leaves} shape="leaf"/><Batch items={data.flowers} shape="flower"/>
    {PATH_LAMPS.map((_,i)=><PathLamp key={i} index={i}/>)}
  </group>
}
function ReadingPergola() {
  const rocking=useExploration(s=>s.swinging), swing=useRef<THREE.Group>(null)
  const paused=useStore(s=>s.reduceMotion)
  useFrame(({clock},dt)=>{if(swing.current)swing.current.rotation.x=THREE.MathUtils.damp(swing.current.rotation.x,rocking&&!paused?Math.sin(clock.elapsedTime*1.55)*.17:0,5,dt)})
  return <group position={PERGOLA.position} rotation={[0,PERGOLA.yaw,0]}>
    {[-1.45,1.45].flatMap(x=>[-1.05,1.05].map(z=><Box key={`${x}-${z}`} p={[x,1.6,z]} s={[.13,3.2,.13]}/>))}
    {[-1.1,1.1].map(z=><Box key={z} p={[0,3.17,z]} s={[3.3,.15,.13]} color={ink}/>)}
    {Array.from({length:7},(_,i)=><Box key={i} p={[-1.5+i*.5,3.29,0]} s={[.12,.12,2.7]}/>)}
    <Cable a={[-1.45,3.1,1.1]} b={[1.45,3.1,1.1]} bulbs={6}/>
    <group ref={swing} position={[0,2.9,-.3]}>
      {[-.85,.85].map(x=><Rod key={x} a={[x,0,0]} b={[x,-2.15,0]} r={.022} color="#b4a1ac"/>)}
      <Pickable focus="swing" label={rocking?'让秋千停一会儿':'轻轻摇动秋千'} onPick={()=>useExploration.setState({swinging:!rocking})} position={[0,-2.15,0]}>
        <RoundedBox args={[2,.15,.85]} radius={.05} castShadow><celMaterial color={wood}/></RoundedBox>
        <RoundedBox args={[1.8,.12,.7]} radius={.05} position={[0,.12,0]}><celMaterial color="#c5b4d7"/></RoundedBox>
        <Box p={[0,.45,-.35]} s={[1.9,.65,.1]}/>
        <RoundedBox args={[.5,.4,.18]} radius={.08} position={[-.55,.37,-.2]} rotation={[0,0,.1]}><celMaterial color="#e4c4cb"/></RoundedBox>
      </Pickable>
    </group>
    <Pickable focus="reading" position={[0,.48,1.75]} label="翻开猫咪救助日志" onPick={()=>useKeepsakes.getState().open('album')}>
      <mesh castShadow><cylinderGeometry args={[.58,.58,.09,24]}/><celMaterial color={wood}/></mesh>
      <Rod a={[0,-.04,0]} b={[0,-.48,0]} r={.08}/>
      <AlbumBook/>
      <mesh position={[-.3,.15,0]}><cylinderGeometry args={[.085,.06,.19,16,1,true]}/><celMaterial color="#e7c2cf" side={THREE.DoubleSide}/></mesh>
      <mesh position={[-.3,.224,0]} rotation={[-Math.PI/2,0,0]}><circleGeometry args={[.075,16]}/><celMaterial color="#74584e"/></mesh>
    </Pickable>
  </group>
}
function ProjectCard({index}: {index:number}) {
  const project=projects[index]
  const map=useMemo(()=>{
    const c=document.createElement('canvas');c.width=640;c.height=480;const ctx=c.getContext('2d')!
    ctx.fillStyle=['#d7e6d9','#eee0bf','#e3cfe0'][index];ctx.fillRect(0,0,640,480)
    ctx.fillStyle='#66566e';ctx.font='24px sans-serif';ctx.fillText('CHENLU FU / SELECTED WORK',38,55)
    ctx.font='bold 46px sans-serif';ctx.fillText(project.title,38,132)
    ctx.font='27px sans-serif';ctx.fillText(['把回忆种进花园','让周末，从这里出发','陪伴，就在桌面'][index],38,185)
    ctx.strokeStyle='#88738e';ctx.lineWidth=3;ctx.strokeRect(38,225,560,170)
    for(let i=0;i<3;i++){ctx.fillStyle=['#9bbba4','#c1afcf','#d6b3b0'][i];ctx.fillRect(65+i*173,255,140,110)}
    ctx.fillStyle='#66566e';ctx.font='23px sans-serif';ctx.fillText('点击翻阅项目手记',38,443)
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t
  },[index,project.title])
  useEffect(()=>()=>map.dispose(),[map])
  return <Pickable focus="projects" position={[(index-1)*1.12,1.6,.09]} label={`翻阅 ${project.title}`} onPick={()=>useObjectStory.getState().open(project.id)}>
    <Box p={[0,0,0]} s={[1.04,.82,.055]} color={cream}/>
    <mesh position={[0,0,.03]}><planeGeometry args={[.94,.72]}/><meshBasicMaterial map={map}/></mesh>
    <Box p={[0,.43,.01]} s={[.065,.13,.06]} color={ink}/>
  </Pickable>
}
function ProjectBoard() {
  return <group position={PROJECT_BOARD.position} rotation={[0,PROJECT_BOARD.yaw,0]}>
    {[-1.85,1.85].map(x=><Box key={x} p={[x,1.15,0]} s={[.13,2.3,.14]}/>)}
    <Box p={[0,1.65,-.04]} s={[3.85,1.35,.1]}/>
    {[0,1,2].map(i=><ProjectCard key={i} index={i}/>)}
    <Cable a={[-1.85,2.45,.05]} b={[1.85,2.45,.05]} bulbs={7} sag={.2}/>
    <Box p={[0,.65,.23]} s={[3.85,.1,.6]}/>
  </group>
}
function GardenEasel() {
  const index=useExploration(s=>s.artIndex)
  const art=artworks[index]
  const texture=useTexture(art.src)
  useEffect(()=>{texture.colorSpace=THREE.SRGBColorSpace},[texture])
  return <group position={[4.7,1.8,3.15]} rotation={[0,-.35,0]}>
    <Rod a={[-.6,0,.1]} b={[0,2.55,-.15]} r={.05}/><Rod a={[.6,0,.1]} b={[0,2.55,-.15]} r={.05}/><Rod a={[0,0,-.8]} b={[0,2.25,-.15]} r={.05}/>
    <Pickable focus="easel" label={`看看《${art.title}》`} onPick={()=>useArtModal.getState().open({src:art.big,title:art.title,gallery:'artworks'})} position={[0,1.65,0]}>
      <Box p={[0,0,0]} s={[1.13,1.3,.07]} color={cream}/>
      <mesh position={[0,0,.04]}><planeGeometry args={[1,1.16]}/><meshBasicMaterial map={texture}/></mesh>
    </Pickable>
    <Box p={[0,.93,.1]} s={[1.38,.09,.2]}/>
    <Html center position={[0,.55,.13]} distanceFactor={10} occlude zIndexRange={[8,0]}><button className="easel-next" onClick={e=>{e.stopPropagation();approachObject('easel',()=>useExploration.setState({artIndex:(index+1)%artworks.length}))}}>换一幅画</button></Html>
  </group>
}
function ShoreSeat() {
  return <group position={[-2.7,groundHeight(-2.7,9.3),9.3]} rotation={[0,.18,0]} onClick={e=>{if(e.delta>5)return;e.stopPropagation();approachObject('seat')}} onPointerOver={()=>{document.body.style.cursor='pointer'}} onPointerOut={()=>{document.body.style.cursor=''}}>
  <InteractionGlow mode="exterior" position={[.42,.75,.3]} size={.35}/>
    {[-.65,.65].map(x=><group key={x}><Rod a={[x,0,-.6]} b={[x,.55,.6]} r={.045}/><Rod a={[x,0,.6]} b={[x,1.25,-.65]} r={.045}/></group>)}
    <RoundedBox args={[1.4,.08,1.15]} radius={.04} position={[0,.52,.15]}><celMaterial color={cream}/></RoundedBox>
    <RoundedBox args={[1.4,.08,1.05]} radius={.04} position={[0,.93,-.62]} rotation={[-.7,0,0]}><celMaterial color="#d1bedb"/></RoundedBox>
    <group position={[-1.5,0,-.4]}>
      <Rod a={[0,0,0]} b={[0,2.9,0]} r={.035}/>
      <mesh position={[0,2.85,0]}><coneGeometry args={[1.7,.65,12,1,true]}/><celMaterial color="#e2d5e8" side={THREE.DoubleSide}/></mesh>
      {Array.from({length:6},(_,i)=>{const a=i/6*Math.PI*2;return <Rod key={i} a={[0,3.18,0]} b={[Math.cos(a)*1.7,2.53,Math.sin(a)*1.7]} r={.015} color={cream}/>})}
    </group>
  </group>
}
export function GardenDetails(){return <group><Landscape/><ReadingPergola/><ProjectBoard/><GardenEasel/><ShoreSeat/></group>}
