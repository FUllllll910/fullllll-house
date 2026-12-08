import * as THREE from 'three'
import { groundHeight, shoreWobble } from './terrain.ts'

export const SAND_MAP_SIZE = 2048
export const SAND_MAP_WORLD = 34
/** Same rings/angles as the terrain: no flat drawing board or buried overlay. */
export function sandGeometry(){
 const g=new THREE.BufferGeometry(),p:number[]=[],uv:number[]=[],idx:number[]=[]
 const radii=[8.8,9.5,10.1,10.8,11.6,12.2,13,14.3],n=112
 radii.forEach((r,ring)=>{
  for(let i=0;i<=n;i++){
   const a=i/n*Math.PI*2,x=Math.cos(a)*r*shoreWobble(a),z=Math.sin(a)*r*shoreWobble(a)
   p.push(x,groundHeight(x,z)+.032,z);uv.push(.5+x/SAND_MAP_WORLD,.5-z/SAND_MAP_WORLD)
   if(ring<radii.length-1&&i<n){const k=ring*(n+1)+i;idx.push(k,k+1,k+n+1,k+1,k+n+2,k+n+1)}
  }
 })
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g
}
