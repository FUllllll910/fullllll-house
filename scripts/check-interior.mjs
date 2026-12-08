import assert from 'node:assert/strict'
import * as THREE from 'three'
import {WALL_FACES,EXTERIOR_WALLS,STAIRS,STAIR_OPENING,stairTop} from '../src/components/3D/interior/buildingLayout.ts'
import {FURNITURE,NODES,EDGES,clearWalkSegment,interiorRoute,walkFloor,EYE_HEIGHT} from '../src/components/3D/interior/roomLayout.ts'
const solids=EXTERIOR_WALLS.map(o=>new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(...o.position),new THREE.Vector3(...o.size)))
let apertures=0,routeSamples=0,paths=0
for(const face of WALL_FACES)for(const h of face.holes){
 for(const x of [-.35,0,.35])for(const y of [.15,.5,.85]){
  const local=new THREE.Vector3(h.c+x*h.w,h.y0+y*(h.y1-h.y0),0),q=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),face.angle)
  const center=local.applyQuaternion(q).add(new THREE.Vector3(...face.center)),normal=new THREE.Vector3(0,0,1).applyQuaternion(q)
  const ray=new THREE.Ray(center.clone().addScaledVector(normal,-.4),normal)
  assert(!solids.some(b=>{const p=ray.intersectBox(b,new THREE.Vector3());return p&&p.distanceTo(ray.origin)<.8}),`${h.id}: outer wall blocks opening`)
 }
 apertures++
}
for(let i=0;i<FURNITURE.length;i++)for(let j=i+1;j<FURNITURE.length;j++){
 const a=FURNITURE[i],b=FURNITURE[j];if(a.floor!==b.floor)continue
 assert(Math.abs(a.p[0]-b.p[0])>=(a.size[0]+b.size[0])/2||Math.abs(a.p[2]-b.p[2])>=(a.size[2]+b.size[2])/2,`${a.id} intersects ${b.id}`)
}
for(const o of FURNITURE){
 const b=new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(o.p[0],o.p[1]+o.size[1]/2,o.p[2]),new THREE.Vector3(...o.size))
 assert(solids.every(s=>!s.intersectsBox(b)),`${o.id} intersects shell`)
 assert(o.p[0]+o.size[0]/2<STAIR_OPENING.left||o.p[0]-o.size[0]/2>STAIR_OPENING.right||o.p[2]+o.size[2]/2<STAIR_OPENING.back||o.p[2]-o.size[2]/2>STAIR_OPENING.front,`${o.id} blocks staircase`)
}
for(const [a,b] of EDGES)for(const [from,to] of [[a,b],[b,a]]){
 const p=new THREE.Vector3(...NODES[from].p),q=new THREE.Vector3(...NODES[to].p)
 assert(clearWalkSegment(p,q),`${from} -> ${to} not walkable`)
 for(let i=0;i<=80;i++){
  const v=p.clone().lerp(q,i/80)
  assert(solids.every(b=>!b.clone().expandByScalar(.1).containsPoint(v)),`${from} -> ${to} camera enters wall`)
  // Head/body pass through the stair opening rather than through the upper slab.
  if(v.y>5.5&&v.y<5.84)assert(v.x>STAIR_OPENING.left+.1&&v.x<STAIR_OPENING.right-.1&&v.z>STAIR_OPENING.back&&v.z<STAIR_OPENING.front,'Camera crosses solid upper floor')
  routeSamples++
 }
}
for(const a of ['entry','living','kitchen','coffee','bedroom','desk','balcony','tv','sofa','brewer','closet','cabinet','records','tennis','photos'])for(const b of ['entry','living','kitchen','coffee','bedroom','desk','balcony','tv','sofa','brewer','closet','cabinet','records','tennis','photos']){
 const from=new THREE.Vector3(...NODES[a].p),path=interiorRoute(from,b);assert(path.length,`No route ${a} -> ${b}`)
 let p=from;for(const q of path){assert(clearWalkSegment(p,q),`Invalid approach ${a} -> ${b}`);p=q}paths++
}
assert.equal(STAIRS.count,16);assert((STAIRS.top-STAIRS.bottom)/STAIRS.count<.2)
assert(Math.abs(STAIR_OPENING.back-(STAIRS.front-STAIRS.count*STAIRS.run))<1e-8,'Stair does not meet landing')
assert.equal(stairTop(STAIRS.front-STAIRS.count*STAIRS.run+.01),STAIRS.top)
assert.equal(walkFloor(0,.8,5.72,false),undefined,'Closed balcony door can be crossed')
assert.equal(walkFloor(0,.8,5.72,true),5.72,'Open balcony door cannot be crossed')
assert.equal(walkFloor(0,2.2,5.72,true),undefined,'Player can walk through balcony rail')
assert.equal(walkFloor(2.34,-.2,5.72,true),undefined,'Player can step into upper-floor void')
for(const x of [-3.4,3.4])assert.equal(walkFloor(x,-1,2.56,true),undefined)
// Every stair center is reachable with a foot position and eye above its own tread.
for(let i=0;i<16;i++){const p=NODES[`step${i}`].p;assert(Math.abs(walkFloor(p[0],p[2],p[1]-EYE_HEIGHT,true)-(p[1]-EYE_HEIGHT))<1e-8)}
console.log(`PASS: ${apertures} shared apertures (11 windows, entrance and balcony door); ${FURNITURE.length} furniture envelopes separated from walls/stairs/each other; ${paths} destination routes; ${routeSamples} stair/room path samples; 16 treads; balcony threshold and void containment.`)
console.log('Scope: authored envelopes and camera-center paths. Small decorative contacts, actual GPU rendering, dragging and latte drawing still require visual QA.')
