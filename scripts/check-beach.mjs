import assert from 'node:assert/strict'
import * as THREE from 'three'
import { BEACH_SHELLS } from '../src/data/beachLayout.ts'
import { FOCUS_SPOTS, sandView } from '../src/data/focusSpots.ts'
import { sandGeometry, SAND_MAP_WORLD } from '../src/components/3D/beachGeometry.ts'
import { groundHeight, shoreWobble } from '../src/components/3D/terrain.ts'
import { focusRoute, FOCUS_BLOCKERS } from '../src/components/3D/focusRoute.ts'
import { seaWave, hullWaterHalfWidth } from '../src/components/3D/marineWater.ts'
import { hullPoint } from '../src/components/3D/marineGeometry.ts'
import { SUN_DIR, SEA_LEVEL } from '../src/components/3D/palette.ts'
import { NAME_SIGN_POSITION, NAME_SIGN_SIZE } from '../src/components/3D/houseDetailsLayout.ts'
import { EXTERIOR_WALLS, FLOOR_TRIM } from '../src/components/3D/interior/buildingLayout.ts'

const surface=new THREE.Mesh(sandGeometry(),new THREE.MeshBasicMaterial());surface.updateMatrixWorld()
let beachHits=0,routeSamples=0
for(let degree=0;degree<360;degree+=3){
 const a=degree*Math.PI/180,w=shoreWobble(a)
 for(const r of [9.6,10.5,11.4,12.1]){
  const x=Math.cos(a)*r*w,z=Math.sin(a)*r*w
  const ray=new THREE.Raycaster(new THREE.Vector3(x,8,z),new THREE.Vector3(0,-1,0))
  const hit=ray.intersectObject(surface)[0]
  assert(hit,`Missing writing surface at angle ${degree}, radius ${r}`)
  assert(Math.abs(hit.uv.x-(.5+x/SAND_MAP_WORLD))<1e-6)
  assert(Math.abs(hit.uv.y-(.5-z/SAND_MAP_WORLD))<1e-6)
  beachHits++
 }
 const view=sandView(Math.cos(a)*11,Math.sin(a)*11),eye=new THREE.Vector3(...view.eye)
 for(const start of [new THREE.Vector3(3,15,47),new THREE.Vector3(...sandView(Math.cos(a-.4)*11,Math.sin(a-.4)*11).eye)]){
  const route=focusRoute(start,eye)
  for(let i=1;i<route.length;i++)for(let j=0;j<=30;j++){
   const p=route[i-1].clone().lerp(route[i],j/30)
   assert(FOCUS_BLOCKERS.every(b=>!b.containsPoint(p)),`Beach camera enters structure at ${p.toArray()}`);routeSamples++
  }
 }
}
assert.equal(new THREE.Raycaster(new THREE.Vector3(0,8,0),new THREE.Vector3(0,-1,0)).intersectObject(surface).length,0,'Writing must not cover the central house/grass')
assert.equal(new Set(BEACH_SHELLS.map(s=>s.id)).size,12)
for(const s of BEACH_SHELLS){assert(groundHeight(s.x,s.z)>.5);assert(FOCUS_SPOTS[s.id])}

// Sample the actual piecewise-planar water grid, including the coarser mobile mesh.
function renderedWater(x,z,t,n){
 const step=480/n,gx=(x+240)/step,gz=(z+240)/step,ix=Math.floor(gx),iz=Math.floor(gz),u=gx-ix,v=gz-iz
 const h=(dx,dz)=>seaWave((ix+dx)*step-240,(iz+dz)*step-240,t)
 return SEA_LEVEL+(u+v<=1?h(0,0)*(1-u-v)+h(1,0)*u+h(0,1)*v:h(1,1)*(u+v-1)+h(0,1)*(1-u)+h(1,0)*(1-v))
}
let clearance=Infinity,waterChecks=0
for(const n of [96,168]){
 let y=SEA_LEVEL+.32
 for(let frame=0;frame<1800;frame++){
  const t=frame/15
  y=THREE.MathUtils.damp(y,SEA_LEVEL+.32+seaWave(15.2,9.4,t),5,1/15)
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(Math.cos(t*.55)*.014,-.5,Math.sin(t*.7)*.018))
  const matrix=new THREE.Matrix4().compose(new THREE.Vector3(15.2,y,9.4),q,new THREE.Vector3(1,1,1)),inverse=matrix.clone().invert()
  for(const u of [.08,.25,.5,.75,.92])for(const side of [-1,1]){
   const p=hullPoint(u,1,side).applyMatrix4(matrix)
   clearance=Math.min(clearance,p.y-renderedWater(p.x,p.z,t,n));waterChecks++
  }
  for(const x of [-1.6,-.8,0,.8,1.6]){
   const p=new THREE.Vector3(x,-.32,0).applyMatrix4(matrix)
   p.y=renderedWater(p.x,p.z,t,n);p.applyMatrix4(inverse)
   assert(hullWaterHalfWidth(p.x,p.y)>Math.abs(p.z),'Water in the central cockpit must be excluded at every wave phase')
  }
 }
}
assert(clearance>.1,`Waves reach gunwale: ${clearance}`)
// The exclusion follows the modeled curved hull, not an over-wide rectangular cutout.
for(const t of [.1,.25,.5,.75,.9])for(const v of [.2,.5,.8]){
 const p=hullPoint(t,v,1)
 assert(Math.abs(hullWaterHalfWidth(p.x,p.y)-p.z)<1e-6)
}

const blockers=[...EXTERIOR_WALLS,...FLOOR_TRIM].map(b=>new THREE.Mesh(new THREE.BoxGeometry(...b.size),new THREE.MeshBasicMaterial()))
blockers.forEach((m,i)=>m.position.set(...[...EXTERIOR_WALLS,...FLOOR_TRIM][i].position))
const canopy=new THREE.Mesh(new THREE.BoxGeometry(6,.12,2.7),new THREE.MeshBasicMaterial());canopy.position.set(0,4.94,2.3);canopy.rotation.x=.14;blockers.push(canopy)
const slab=new THREE.Mesh(new THREE.BoxGeometry(4.5,.16,1.35),new THREE.MeshBasicMaterial());slab.position.set(0,5.48,1.475);blockers.push(slab)
blockers.forEach(m=>m.updateMatrixWorld())
for(const eye of [[3,15,47],[6.8,5,12.8],[0,3,10]])for(const dx of [-1.5,0,1.5])for(const dy of [-.28,0,.28]){
 const target=new THREE.Vector3(...NAME_SIGN_POSITION).add(new THREE.Vector3(dx,dy,NAME_SIGN_SIZE[2]/2+.01)),origin=new THREE.Vector3(...eye)
 const ray=new THREE.Raycaster(origin,target.clone().sub(origin).normalize(),0,origin.distanceTo(target)-.01)
 assert.equal(ray.intersectObjects(blockers).length,0,'Name sign hidden by house/slab/canopy')
}
for(const aspect of [9/16,16/9]){
 const s=FOCUS_SPOTS.seat,camera=new THREE.PerspectiveCamera(s.fov,aspect,.1,700)
 camera.position.set(...s.eye);camera.lookAt(...s.target);camera.updateMatrixWorld()
 const sun=camera.position.clone().addScaledVector(SUN_DIR,200).project(camera)
 assert(Math.abs(sun.x)<.65&&Math.abs(sun.y)<.65,'Sun outside central chair view')
 assert(SUN_DIR.y>.026,'Solar disk must clear horizon')
}
console.log(`PASS: ${beachHits} beach ray hits with continuous UVs; ${routeSamples} camera samples; 12 shells; ${waterChecks} gunwale wave samples (minimum clearance ${clearance.toFixed(3)}m); hull exclusion; 27 sign sightlines; portrait/landscape sunset framing.`)
console.log('CPU geometry/animation checks only; GPU shader output and interaction ergonomics require WebGL visual QA.')
