import assert from 'node:assert/strict'
import * as THREE from 'three'
import {actionRect,fitAction} from '../src/components/3D/interactionFraming.ts'
import {indoorView} from '../src/components/3D/interior/interactionViews.ts'
import {outdoorActionPoints} from '../src/components/3D/outdoorActionViews.ts'
import {FOCUS_SPOTS} from '../src/data/focusSpots.ts'
import {NODES,MACHINE_ANCHOR,MACHINE_SCALE} from '../src/components/3D/interior/roomLayout.ts'
import {recordPath} from '../src/components/3D/interior/recordMotion.ts'
const places=['entry','living','kitchen','coffee','bedroom','desk','balcony','tv','brewer','sofa','closet','cabinet','records','tennis','photos']
const specs=[...places.map(id=>[id,indoorView(id)]),...Object.entries(FOCUS_SPOTS).map(([id,s])=>[id,{eye:s.eye,target:s.target,points:outdoorActionPoints(id,s),fov:s.fov}])]
let points=0,maxFov=0
for(const [w,h] of [[1440,900],[1024,768],[768,1024],[390,844],[375,667],[844,390]]){
 const panel=w>=768?{left:w-390,top:h*.52}:{left:12,top:h*.53},rect=actionRect(w,h,panel)
 for(const [id,v] of specs){const cam=new THREE.PerspectiveCamera();cam.position.set(...v.eye);cam.up.set(...(v.up??[0,1,0]));cam.lookAt(...v.target);cam.updateMatrixWorld(true);fitAction(cam,v.eye,v.target,v.points,w,h,rect,v.fov,v.up);maxFov=Math.max(maxFov,cam.fov)
  for(const p of v.points){const q=new THREE.Vector3(...p).project(cam),x=(q.x+1)*w/2,y=(1-q.y)*h/2;assert(q.z>-1&&q.z<1,`${id}: target behind camera`);assert(x>=rect.left&&x<=rect.left+rect.width&&y>=rect.top&&y<=rect.top+rect.height,`${id} ${w}x${h}: action hidden by UI at ${x},${y}`);points++}
 }
}
// Exact pan profile: rays to the food must clear the raised rim.
const pan=new THREE.Mesh(new THREE.LatheGeometry([new THREE.Vector2(0,0),new THREE.Vector2(.18,0),new THREE.Vector2(.225,.07),new THREE.Vector2(.215,.08),new THREE.Vector2(.175,.018),new THREE.Vector2(0,.018)],40),new THREE.MeshBasicMaterial({side:THREE.DoubleSide}));pan.position.set(-2.94,3.5345,-2.48);pan.updateMatrixWorld(true)
const kitchen=indoorView('kitchen'),eye=new THREE.Vector3(...kitchen.eye)
assert(eye.clone().sub(new THREE.Vector3(-2.94,3.57,-2.48)).normalize().y>.85,'Pan view is not overhead enough')
for(let i=0;i<24;i++){const target=new THREE.Vector3(-2.94+Math.cos(i)*.13,3.574,-2.48+Math.sin(i)*.12),ray=new THREE.Raycaster(eye,target.clone().sub(eye).normalize(),0,eye.distanceTo(target)-.005);assert.equal(ray.intersectObject(pan).length,0,'Pan rim hides egg')}
// Continuous arrival/return path stays inside the room, above the furniture and below the ceiling.
for(const id of ['kitchen','coffee','records','sofa']){const v=indoorView(id),route=[NODES[id].p,...v.arrival];for(let i=1;i<route.length;i++)for(let j=0;j<=50;j++){const p=new THREE.Vector3(...route[i-1]).lerp(new THREE.Vector3(...route[i]),j/50);assert(p.x> -3.14&&p.x<3.14&&p.z> -3.84&&p.z<.87);assert(p.y>3.4&&p.y<(id==='records'?7.9:5.5))}}
// Sleeve-to-player rays clear the raised headboard, not just the camera frustum.
const head=new THREE.Box3(new THREE.Vector3(-2.63,2.56+3.16+.115,-3.46),new THREE.Vector3(-.97,6.885,-3.36)),rEye=new THREE.Vector3(...indoorView('records').eye)
for(let album=0;album<4;album++)for(let i=0;i<=100;i++){const target=recordPath(album,i/100),ray=new THREE.Ray(rEye,target.clone().sub(rEye).normalize()),hit=ray.intersectBox(head,new THREE.Vector3());assert(!hit||hit.distanceTo(rEye)>target.distanceTo(rEye),'Headboard blocks vinyl')}
const blocks=[{p:[0,.265,-.12],s:[.35,.43,.14]},{p:[0,.49,-.01],s:[.37,.14,.36]}].map(o=>new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(MACHINE_ANCHOR[0]-o.p[0]*MACHINE_SCALE,MACHINE_ANCHOR[1]+o.p[1]*MACHINE_SCALE,MACHINE_ANCHOR[2]-o.p[2]*MACHINE_SCALE),new THREE.Vector3(...o.s).multiplyScalar(MACHINE_SCALE)))
const bEye=new THREE.Vector3(...indoorView('brewer').eye)
for(const target of [new THREE.Vector3(-2.16,3.48,-1.831),new THREE.Vector3(-2.16,3.4,-1.88)]){const ray=new THREE.Ray(bEye,target.clone().sub(bEye).normalize());for(const b of blocks){const hit=ray.intersectBox(b,new THREE.Vector3());assert(!hit||hit.distanceTo(bEye)>target.distanceTo(bEye),'Machine housing hides stream/cup')}}
console.log(`PASS: ${specs.length} action views, 6 viewport sizes, ${points} projected action-envelope points; pan-rim, record/headboard and espresso sightlines. Largest fitted vertical FOV ${maxFov.toFixed(1)}°.`)
