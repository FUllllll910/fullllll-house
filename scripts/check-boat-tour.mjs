import assert from 'node:assert/strict'
import * as T from 'three'
import fs from 'node:fs'
import {boatRoute,BOAT_DURATION} from '../src/components/3D/boatRoute.ts'
import {groundHeight} from '../src/components/3D/terrain.ts'
import {DOCK_START,DOCK_END} from '../src/components/3D/marinaLayout.ts'
import {BOAT_CENTER,seaWave,hullWaterHalfWidth} from '../src/components/3D/marineWater.ts'
import {hullPoint} from '../src/components/3D/marineGeometry.ts'
import {SEA_LEVEL} from '../src/components/3D/palette.ts'
let shore=Infinity,dock=Infinity,freeboard=Infinity,totalAngle=0,previous=boatRoute(0),waterY=SEA_LEVEL+.32
const dockSegment=new T.Line3(DOCK_START,DOCK_END)
function renderedWater(x,z,t,n){
 const step=480/n,gx=(x+240)/step,gz=(z+240)/step,ix=Math.floor(gx),iz=Math.floor(gz),u=gx-ix,v=gz-iz
 const h=(dx,dz)=>seaWave((ix+dx)*step-240,(iz+dz)*step-240,t)
 return SEA_LEVEL+(u+v<=1?h(0,0)*(1-u-v)+h(1,0)*u+h(0,1)*v:h(1,1)*(u+v-1)+h(0,1)*(1-u)+h(1,0)*(1-v))
}
for(let i=0;i<=4320;i++){
 const p=i/4320,t=p*BOAT_DURATION,b=boatRoute(p)
 totalAngle+=Math.atan2(Math.sin(Math.atan2(b.z,b.x)-Math.atan2(previous.z,previous.x)),Math.cos(Math.atan2(b.z,b.x)-Math.atan2(previous.z,previous.x)))
 assert(Math.hypot(b.x-previous.x,b.z-previous.z)<.063,'Boat teleports')
 assert(Math.abs(Math.atan2(Math.sin(b.yaw-previous.yaw),Math.cos(b.yaw-previous.yaw)))<.02,'Boat heading jumps')
 previous=b;BOAT_CENTER.set(b.x,0,b.z);waterY=T.MathUtils.damp(waterY,SEA_LEVEL+.32+seaWave(b.x,b.z,t),5,1/60)
 const q=new T.Quaternion().setFromEuler(new T.Euler(Math.cos(t*.55)*.014,b.yaw,Math.sin(t*.7)*.018))
 const matrix=new T.Matrix4().compose(new T.Vector3(b.x,waterY,b.z),q,new T.Vector3(1,1,1)),inv=matrix.clone().invert()
 for(const u of [.05,.25,.5,.75,.95])for(const side of [-1,1]){
  const v=hullPoint(u,1,side).applyMatrix4(matrix)
  shore=Math.min(shore,v.y-groundHeight(v.x,v.z))
  const nearest=dockSegment.closestPointToPoint(new T.Vector3(v.x,0,v.z),true,new T.Vector3())
  dock=Math.min(dock,Math.hypot(v.x-nearest.x,v.z-nearest.z)-1.25)
  for(const grid of [96,168])freeboard=Math.min(freeboard,v.y-renderedWater(v.x,v.z,t,grid))
 }
 for(const x of [-1.4,0,1.4])for(const grid of [96,168]){
  const v=new T.Vector3(x,-.32,0).applyMatrix4(matrix);v.y=renderedWater(v.x,v.z,t,grid);v.applyMatrix4(inv)
  assert(hullWaterHalfWidth(v.x,v.y)>Math.abs(v.z),'Water leaks into moving hull')
 }
}
assert(Math.abs(totalAngle-2*Math.PI)<1e-8,'Tour must complete exactly one orbit')
assert(Math.hypot(previous.x-15.2,previous.z-9.4)<1e-8,'Boat does not return to berth')
assert(shore>.6,`Terrain clearance ${shore}`);assert(dock>.2,`Dock collision ${dock}`);assert(freeboard>.08,`Water over gunwale ${freeboard}`)
BOAT_CENTER.set(15.2,0,9.4)
const src=fs.readFileSync('src/components/3D/Props.tsx','utf8');assert(!src.includes('DockLantern'))
for(const f of ['src/components/3D/GardenDetails.tsx','src/components/UI/ExplorationOverlay.tsx'])assert(fs.readFileSync(f,'utf8').includes("gallery:'artworks'"))
const glb=fs.readFileSync('public/models/sofa-plush-preview.glb'),jsonLength=glb.readUInt32LE(12),gltf=JSON.parse(glb.subarray(20,20+jsonLength).toString());for(const name of ['Kuromi','My Melody','Usagi','Kirby'])assert(gltf.nodes.some(n=>n.name===name))
console.log(`PASS: 4321 boat positions, exactly one circuit and original berth; shore ${shore.toFixed(2)}m, dock ${dock.toFixed(2)}m, moving-water freeboard ${freeboard.toFixed(2)}m; scoped artwork gallery; no dock lamp; 4 named GLB models.`)
