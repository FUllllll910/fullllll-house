import { WALL_FACES } from './interior/buildingLayout'
import { useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'
import { CraftMaterial } from './CraftMaterial'

type Opening={x:number;y:number;w:number;h:number}
/** Split every clapboard at windows and doors instead of covering the openings with trim. */
function sidingFace(width:number,height:number,base:number,center:THREE.Vector3,angle:number,openings:Opening[]){
 const pieces:THREE.BufferGeometry[]=[]
 for(let y=base+.115;y<base+height-.06;y+=.235){
  let ranges:[number,number][]=[[-width/2,width/2]]
  openings.filter(o=>Math.abs(y-o.y)<o.h/2+.12).forEach(o=>{
   ranges=ranges.flatMap(([a,b])=>{const left=o.x-o.w/2,right=o.x+o.w/2;if(right<=a||left>=b)return [[a,b]];return [...(left>a?[[a,left] as [number,number]]:[]),...(right<b?[[right,b] as [number,number]]:[])]})
  })
  ranges.forEach(([a,b])=>{
   if(b-a<.025)return
   const g=new RoundedBoxGeometry(b-a,.222,.065,2,.009)
   const uv=g.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*(b-a)*.7,uv.getY(i)*.32)
   g.translate((a+b)/2,y,0);g.rotateY(angle);g.translate(center.x,0,center.z)
   pieces.push(g)
  })
 }
 return pieces
}
function Cladding(){
 const geometry=useMemo(()=>{
  const all=WALL_FACES.flatMap(f=>sidingFace(f.length,f.y1-f.y0,f.y0,new THREE.Vector3(f.center[0]+Math.sin(f.angle)*.14,0,f.center[2]+Math.cos(f.angle)*.14),f.angle,f.holes.map(h=>({x:h.c,y:(h.y0+h.y1)/2,w:h.w+.14,h:h.y1-h.y0+.14}))))
  const g=mergeGeometries(all);all.forEach(g=>g.dispose());return g
 },[])
 useEffect(()=>()=>geometry.dispose(),[geometry])
 return <mesh geometry={geometry} castShadow receiveShadow><CraftMaterial kind="paint" color="#a9c8b8" grain="horizontal"/></mesh>
}
function Masonry(){
 const g=useMemo(()=>{
  const pieces:THREE.BufferGeometry[]=[]
  for(const side of [-1,1])for(let row=0;row<2;row++)for(let i=0;i<11;i++){
   const brick=new RoundedBoxGeometry(.67,.22,.13,2,.035);brick.translate(-3.5+i*.7,1.96+row*.24,-1.5+side*3.18);pieces.push(brick)
  }
  for(const side of [-1,1])for(let row=0;row<2;row++)for(let i=0;i<9;i++){
   const brick=new RoundedBoxGeometry(.13,.22,.67,2,.035);brick.translate(side*3.88,1.96+row*.24,-4.3+i*.7);pieces.push(brick)
  }
  const merged=mergeGeometries(pieces);pieces.forEach(g=>g.dispose());return merged
 },[])
 useEffect(()=>()=>g.dispose(),[g])
 return <mesh geometry={g} castShadow receiveShadow><CraftMaterial kind="stone" color="#b7a9ac"/></mesh>
}
/** A beveled scalloped roof tile, repeated in an instanced mesh by HouseCraft. */
export function roofTileGeometry(){
 const s=new THREE.Shape();s.moveTo(-.215,-.3);s.lineTo(.215,-.3);s.lineTo(.215,.14);s.quadraticCurveTo(0,.33,-.215,.14);s.closePath()
 const g=new THREE.ExtrudeGeometry(s,{depth:.035,bevelEnabled:true,bevelSize:.008,bevelThickness:.008,bevelSegments:2,curveSegments:8});g.rotateX(-Math.PI/2);return g
}
export function ArchitecturalSkin(){return <group><Cladding/><Masonry/></group>}
