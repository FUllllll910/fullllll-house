import assert from 'node:assert/strict'
import * as THREE from 'three'
import { FOCUS_SPOTS } from '../src/data/focusSpots.ts'
import { focusRoute, FOCUS_BLOCKERS } from '../src/components/3D/focusRoute.ts'
import { hullPoint,hullStrake,paddleBlade } from '../src/components/3D/marineGeometry.ts'
let samples=0
const eyes=[new THREE.Vector3(3,15,47),...Object.values(FOCUS_SPOTS).map(s=>new THREE.Vector3(...s.eye))]
for(const a of eyes)for(const b of eyes){
 if(a.equals(b))continue
 const path=focusRoute(a,b)
 for(let i=1;i<path.length;i++)for(let j=0;j<=80;j++){
  const p=path[i-1].clone().lerp(path[i],j/80)
  assert(FOCUS_BLOCKERS.every(box=>!box.containsPoint(p)),`Camera route crosses structure: ${a.toArray()} -> ${b.toArray()}, at ${p.toArray()}`)
  samples++
 }
}
for(const [id,s] of Object.entries(FOCUS_SPOTS)){
 const a=new THREE.Vector3(...s.eye),b=new THREE.Vector3(...s.target)
 assert(a.distanceTo(b)>.8,`${id}: unusable near clip distance`)
 assert(s.fov>=40&&s.fov<=70)
}
let triangles=0
for(const side of [-1,1])for(let row=0;row<6;row++){
 const g=hullStrake(row,side),positions=g.attributes.position,normals=g.attributes.normal,uv=g.attributes.uv
 assert(positions.array.every(Number.isFinite));assert(normals.array.every(Number.isFinite));assert.equal(uv.count,positions.count)
 g.computeBoundingBox();assert(g.boundingBox.min.y>=-.6);assert(g.boundingBox.max.y<=.5)
 const idx=g.index.array
 for(let i=0;i<idx.length;i+=3){
  const a=new THREE.Vector3().fromBufferAttribute(positions,idx[i]),b=new THREE.Vector3().fromBufferAttribute(positions,idx[i+1]),c=new THREE.Vector3().fromBufferAttribute(positions,idx[i+2])
  assert(b.sub(a).cross(c.sub(a)).length()>1e-9,`Degenerate hull triangle, row ${row}`);triangles++
 }
 // Every strake has a physical inner face, not a two-sided zero-thickness sheet.
 for(const t of [0,.25,.5,.75,1])assert(hullPoint(t,(row+.5)/6,side).distanceTo(hullPoint(t,(row+.5)/6,side,true))>.06)
 g.dispose()
}
const paddle=paddleBlade();assert(paddle.attributes.position.array.every(Number.isFinite));paddle.dispose()
console.log(`PASS: ${Object.keys(FOCUS_SPOTS).length} close-up viewpoints; ${samples} route samples outside house/pergola/display/easel envelopes; ${triangles} finite, nondegenerate hull triangles with UVs and physical thickness.`)
console.log('Scope: route centers and authored structure envelopes, not GPU appearance or every decorative prop.')
