import assert from 'node:assert/strict'
import * as T from 'three'
import {PROJECT_BOARD,GARDEN_PATH_STONES} from '../src/data/gardenLayout.ts'
import {TENNIS_WALL_FRAMES,NODES} from '../src/components/3D/interior/roomLayout.ts'
import {EXTERIOR_WALLS} from '../src/components/3D/interior/buildingLayout.ts'
import {nearestIndoorPlace,nearbyActions,DESTINATIONS} from '../src/data/interactionMenu.ts'
const board=PROJECT_BOARD,localBox=new T.Box3(new T.Vector3(-1.925,-1,-.09),new T.Vector3(1.925,1,.53))
let clearance=Infinity
for(const stone of GARDEN_PATH_STONES){const p=new T.Vector3(stone.x-board.position[0],0,stone.z-board.position[2]).applyAxisAngle(new T.Vector3(0,1,0),-board.yaw),gap=localBox.distanceToPoint(p)-Math.max(stone.w,stone.d);clearance=Math.min(clearance,gap);assert(gap>.3,'Project board overlaps promenade stones or their walking margin')}
const structures=EXTERIOR_WALLS.map(w=>new T.Box3().setFromCenterAndSize(new T.Vector3(...w.position),new T.Vector3(...w.size)))
structures.push(new T.Box3(new T.Vector3(1.855,2.56,-2.78),new T.Vector3(2.84,5.72,.64)))
const eye=new T.Vector3(...NODES.photos.p)
let sightlines=0
for(const frame of TENNIS_WALL_FRAMES){
 const [x,y,z]=frame.p,[w,h]=frame.size
 assert(y-h/2-.04>4.4,'Frame intersects rear window casing');assert(y+h/2+.04<5.5,'Frame intersects ceiling');assert(z-.02> -4.02,'Frame embedded in rear wall');assert(x-w/2-.04>.5,'Frame overlaps existing central certificate')
 for(const dx of [-w/2,0,w/2])for(const dy of [-h/2,0,h/2]){
  const end=new T.Vector3(x+dx,y+dy,z+.026),ray=new T.Ray(eye,end.clone().sub(eye).normalize())
  for(const b of structures){const hit=ray.intersectBox(b,new T.Vector3());assert(!hit||eye.distanceTo(hit)>eye.distanceTo(end),'Wall or stair enclosure hides tennis photographs')};sightlines++
 }
}
for(const id of ['entry','living','kitchen','brewer','closet','cabinet','tv','bedroom','records','desk','balcony']){const p=new T.Vector3(...NODES[id].p);assert.equal(nearestIndoorPlace(p,'entry'),id,`Wrong nearby context for ${id}`)}
for(const id of DESTINATIONS)for(const target of nearbyActions(id))assert(NODES[target],`No interaction viewpoint for ${target}`)
assert(nearbyActions('closet').includes('photos'));assert(!nearbyActions('desk').includes('kitchen'));assert(!nearbyActions('living').includes('records'))
console.log(`PASS: board clears all ${GARDEN_PATH_STONES.length} path stones by at least ${clearance.toFixed(2)}m; ${sightlines} tennis-wall sightlines, window/ceiling/certificate clearance; actual-position context selection and valid interaction destinations.`)
