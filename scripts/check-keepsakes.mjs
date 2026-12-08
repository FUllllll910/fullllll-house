import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {upperFloorGeometry,FLOOR_SLAB} from '../src/components/3D/interior/floorGeometry.ts'
import {STAIR_OPENING,WALL_FACES} from '../src/components/3D/interior/buildingLayout.ts'
import {CAMPFIRE,ALBUM_TABLE,PERGOLA,PATH_LAMPS} from '../src/data/gardenLayout.ts'
import {PLUSH_TOYS,gardenPhotos,personalCertificates} from '../src/data/keepsakes.ts'
import {plushPose,PlushMotion} from '../src/components/3D/interior/plushMotion.ts'
import {NODES,furniture} from '../src/components/3D/interior/roomLayout.ts'
const floor=new T.Mesh(upperFloorGeometry(),new T.MeshBasicMaterial({side:T.DoubleSide}));floor.position.y=FLOOR_SLAB.top;floor.updateMatrixWorld(true)
let seals=0
for(let x=-3.48;x<=3.48;x+=.12)for(let z=-4.18;z<=1.22;z+=.12){
 if(x>STAIR_OPENING.left&&x<STAIR_OPENING.right&&z>STAIR_OPENING.back&&z<STAIR_OPENING.front)continue
 const hits=new T.Raycaster(new T.Vector3(x,5.2,z),new T.Vector3(0,1,0)).intersectObject(floor);assert(hits.length,`Unsealed ceiling at ${x},${z}`);assert(Math.abs(hits[0].point.y-5.5)<1e-5);seals++
}
for(let x=-2.2;x<=2.2;x+=.2)for(let z=.65;z<2.12;z+=.1){const hits=new T.Raycaster(new T.Vector3(x,6,z),new T.Vector3(0,-1,0)).intersectObject(floor);assert(hits.length);assert(Math.abs(hits[0].point.y-5.72)<1e-5)}
assert.equal(new T.Raycaster(new T.Vector3(2.34,6,-1),new T.Vector3(0,-1,0)).intersectObject(floor).length,0,'Stair void sealed by mistake')
for(const wall of WALL_FACES.filter(w=>!w.id.startsWith('upper')))assert(wall.y1>FLOOR_SLAB.top-FLOOR_SLAB.thickness)
assert(Math.hypot(CAMPFIRE[0]-ALBUM_TABLE[0],CAMPFIRE[2]-ALBUM_TABLE[2])>2.1,'Fire touches album table')
const delta=new T.Vector3(CAMPFIRE[0]-ALBUM_TABLE[0],0,CAMPFIRE[2]-ALBUM_TABLE[2]).applyAxisAngle(new T.Vector3(0,1,0),-PERGOLA.yaw);assert(Math.abs(delta.x)<1e-6&&delta.z>2,'Fire must be in front of table')
assert(CAMPFIRE[0]+1.2 < -3.52,'Fire touches house')
for(const [x,z] of PATH_LAMPS)assert(Math.hypot(x-CAMPFIRE[0],z-CAMPFIRE[2])>1.4)
assert.equal(gardenPhotos.length,16);assert(gardenPhotos.every(p=>p.src&&p.big&&fs.existsSync('public/'+p.src.slice(2))&&fs.existsSync('public/'+p.big.slice(2))),'All supplied cat photos have thumbnails and full-size assets');assert.equal(personalCertificates.length,4);assert(personalCertificates.every(c=>!c.image))
const buffer=fs.readFileSync('public/models/sofa-plush-preview.glb'),gltf=await new GLTFLoader().parseAsync(buffer.buffer.slice(buffer.byteOffset,buffer.byteOffset+buffer.byteLength),'')
const cam=new T.PerspectiveCamera(60,1.5,.01,100);cam.position.set(...NODES.living.p);cam.lookAt(...NODES.living.look);cam.updateMatrixWorld(true)
const sofa=furniture('sofa'),parts=[[-.93,.53,0,.19,.5,.88],[.93,.53,0,.19,.5,.88],[0,.65,.35,1.95,.6,.2]]
let motion=0
for(const toy of PLUSH_TOYS){
 const model=gltf.scene.getObjectByName(toy.node);assert(model);model.updateMatrixWorld(true);const box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3()),home=center.clone().add(new T.Vector3(...sofa.p)).add(new T.Vector3(toy.dx,0,0)),local=box.clone().translate(center.clone().negate())
 assert(box.min.y>.55&&box.min.y<.6,'Toy not resting on cushion')
 assert(box.min.x>-.84&&box.max.x<.84,'Toy intersects sofa arm at rest')
 for(let i=0;i<=100;i++){
  const pose=plushPose(home,cam,i/100,0),m=new T.Matrix4().compose(pose.position,pose.quaternion,new T.Vector3(1,1,1)),bounds=local.clone().applyMatrix4(m)
  for(const [x,y,z,w,h,d] of parts){const furnitureBox=new T.Box3().setFromCenterAndSize(new T.Vector3(sofa.p[0]+x,sofa.p[1]+y,z),new T.Vector3(w,h,d));assert(!bounds.intersectsBox(furnitureBox),`${toy.id} lift intersects sofa at ${i}%`)}
  assert(bounds.min.y>3.09,'Toy sinks into cushion');motion++
 }
 const p=plushPose(home,cam,0,0);assert(p.position.distanceTo(home)<1e-9);assert(p.quaternion.equals(new T.Quaternion()))
}
const architecture=fs.readFileSync('src/components/3D/interior/Architecture.tsx','utf8');assert(!architecture.includes('2.86,s.top+.86,.52'));assert(architecture.includes('1.68,s.top+.86,-2.65'));assert(architecture.includes('1.895,s.bottom+rise+.82'))
console.log(`PASS: ${seals} ceiling seal rays, continuous balcony slab, stair opening retained; fire/table/house/lamp clearance; ${motion} actual GLB pickup envelope samples; four named certificates and 16 supplied cat photos; only wall-side cross rail removed.`)

// Compare identical releases while one camera walks/turns away. The toy must return identically.
let releaseSamples=0
for(const toy of PLUSH_TOYS){
 const model=gltf.scene.getObjectByName(toy.node),center=new T.Box3().setFromObject(model).getCenter(new T.Vector3()),home=center.add(new T.Vector3(...sofa.p)).add(new T.Vector3(toy.dx,0,0))
 for(const heldFrames of [8,180])for(const turn of [0,Math.PI/2,Math.PI,Math.PI*3/2]){
  const still=new PlushMotion(),leaving=new PlushMotion(),walking=cam.clone()
  for(let i=0;i<heldFrames;i++){still.step(home,cam,true,turn,1/60);leaving.step(home,cam,true,turn,1/60)}
  let last
  for(let i=0;i<150;i++){
   walking.position.add(new T.Vector3(.025,.01,-.02));walking.rotateY(.025)
   const a=still.step(home,cam,false,0,1/60),b=leaving.step(home,walking,false,0,1/60)
   assert(a.position.distanceTo(b.position)<1e-10,'Return follows moving camera');assert(a.quaternion.angleTo(b.quaternion)<1e-7,'Return follows camera rotation');last=b;releaseSamples++
  }
  assert(last.settled);assert(last.position.distanceTo(home)<1e-10);assert(last.quaternion.angleTo(new T.Quaternion())<1e-7)
 }
 const reduced=new PlushMotion();reduced.step(home,cam,true,Math.PI/2,1/60,true);assert(reduced.step(home,cam,false,0,1/60,true).settled)
}
console.log(`PASS: ${releaseSamples} early/full release samples at four toy orientations; return remains independent of walking/turning camera; exact home pose and reduced-motion settle.`)
