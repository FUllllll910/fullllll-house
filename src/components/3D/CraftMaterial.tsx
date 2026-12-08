import { useMemo } from 'react'
import * as THREE from 'three'
export type SurfaceKind='wood'|'paint'|'tile'|'stone'|'rope'|'fabric'
const maps=new Map<string,{map:THREE.DataTexture;bump:THREE.DataTexture;rough:THREE.DataTexture}>()
/** Deterministic seamless grain, pores and roughness. No external texture dependency. */
function textures(kind:SurfaceKind,grain="vertical"){
 const key=kind+grain
 const cached=maps.get(key);if(cached)return cached
 const size=256,rgb=new Uint8Array(size*size*4),height=new Uint8Array(size*size),rough=new Uint8Array(size*size*4)
 const hash=(x:number,y:number)=>{const n=Math.sin(x*127.1+y*311.7+13.7)*43758.5453;return n-Math.floor(n)}
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(grain==='horizontal'?y:x)/size,v=(grain==='horizontal'?x:y)/size,noise=hash(x,y),warp=Math.sin(v*Math.PI*2)*1.7+Math.sin(v*Math.PI*6)*.55
  const grainSignal=Math.sin(u*Math.PI*96+warp)+.3*Math.sin(u*Math.PI*222+warp*1.4)
  // Knot rings and compressed grain run longitudinally rather than checkerboard UV noise.
  const du=Math.sin((u-.34)*Math.PI),dv=Math.sin((v-.55)*Math.PI)
  const knot=Math.exp(-(du*du*24+dv*dv*90))*Math.sin(Math.sqrt(du*du+dv*dv*4)*190)
  let value=.88+grainSignal*.045+knot*.07+(noise-.5)*.055
  let bump=.5+grainSignal*.12+knot*.14+(noise-.5)*.2
  if(kind==='stone'||kind==='tile'){value=.87+(noise-.5)*.1+Math.sin(u*31.4)*Math.cos(v*37.7)*.035;bump=.5+(noise-.5)*.5}
  if(kind==='rope'){const weave=Math.sin((u*18+v*7)*Math.PI*2);value=.85+weave*.1;bump=.5+weave*.3}
  if(kind==='fabric'){const weave=Math.sin(u*Math.PI*128)*Math.sin(v*Math.PI*128);value=.93+weave*.04;bump=.5+weave*.25}
  if(kind==='paint')value=.94+(value-.88)*.35
  const i=y*size+x;const c=Math.max(0,Math.min(255,Math.round(value*255)))
  rgb.set([c,c,c,255],i*4);height[i]=Math.max(0,Math.min(255,bump*255));const roughness=Math.round(190+noise*45);rough.set([roughness,roughness,roughness,255],i*4)
 }
 const make=(data:Uint8Array,format:THREE.PixelFormat)=>{const t=new THREE.DataTexture(data,size,size,format);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=THREE.LinearFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t}
 const result={map:make(rgb,THREE.RGBAFormat),bump:make(height,THREE.RedFormat),rough:make(rough,THREE.RGBAFormat)}
 result.map.colorSpace=THREE.SRGBColorSpace;maps.set(key,result);return result
}
export function CraftMaterial({kind='wood',color='#c3a9a2',bumpScale,side=THREE.FrontSide,grain='vertical'}:{kind?:SurfaceKind;color?:THREE.ColorRepresentation;bumpScale?:number;side?:THREE.Side;grain?:string}){
 const t=useMemo(()=>textures(kind,grain),[kind,grain])
 return <meshStandardMaterial color={color} map={t.map} bumpMap={t.bump} bumpScale={bumpScale??(kind==='stone'?.035:kind==='wood'?.018:.008)} roughnessMap={t.rough} roughness={kind==='paint'?.72:.94} metalness={0} side={side}/>
}

export function createCraftMaterial(kind:SurfaceKind,color:THREE.ColorRepresentation,grain='vertical'){
 const t=textures(kind,grain)
 return new THREE.MeshStandardMaterial({color,map:t.map,bumpMap:t.bump,bumpScale:kind==='wood'?.018:.007,roughnessMap:t.rough,roughness:kind==='paint'?.8:.95})
}
