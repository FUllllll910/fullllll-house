import assert from 'node:assert/strict'
import fs from 'node:fs'
import * as T from 'three'
import {uprightLook} from '../src/components/3D/interior/uprightCamera.ts'
import {NODES,FURNITURE,CHAIR_YAW} from '../src/components/3D/interior/roomLayout.ts'
import {indoorView} from '../src/components/3D/interior/interactionViews.ts'
import {OBSERVATORY,ARIES_STARS,ARIES_LINES,starPosition,INFP_NOTE} from '../src/data/observatory.ts'
const chair=FURNITURE.find(o=>o.id==='chair'),table=FURNITURE.find(o=>o.id==='coffee-table'),kitchen=FURNITURE.find(o=>o.id==='kitchen')
assert(chair.p[0]>table.p[0]+table.size[0]/2+.5)
assert(chair.p[0]-chair.size[0]/2-(kitchen.p[0]+kitchen.size[0]/2)>2)
assert(new T.Vector3(0,0,-1).applyAxisAngle(new T.Vector3(0,1,0),CHAIR_YAW.chair).x<-.99)
let poses=0
const view=indoorView('kitchen'),target=new T.Vector3(...view.target)
for(const start of Object.values(NODES).filter(n=>n.p[1]<5)){
 const cam=new T.PerspectiveCamera();cam.position.set(...start.p);cam.lookAt(...start.look)
 for(let i=0;i<260;i++){cam.position.lerp(new T.Vector3(...view.eye),.035);const before=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ');uprightLook(cam,target,1/60);const after=new T.Euler().setFromQuaternion(cam.quaternion,'YXZ');assert(Math.abs(after.z)<1e-8,'Camera banks during kitchen arrival');const yaw=Math.atan2(Math.sin(after.y-before.y),Math.cos(after.y-before.y));assert(Math.abs(yaw)<=1.8/60+1e-8,'Single-frame yaw jump');poses++}
 assert(uprightLook(cam,target,1/60,true));assert(Math.abs(new T.Euler().setFromQuaternion(cam.quaternion,'YXZ').z)<1e-8)
}
assert(OBSERVATORY.center[2]+OBSERVATORY.depth/2 < -4.8,'Platform touches house')
assert(OBSERVATORY.table[0]-.675>OBSERVATORY.telescope[0]+.8,'Table intersects telescope')
for(const s of ARIES_STARS){const p=starPosition(s);assert(Math.hypot(p.x-500,p.y-500)<440,'Aries star outside lens')}
for(const [a,b] of ARIES_LINES)assert(ARIES_STARS.some(s=>s.id===a)&&ARIES_STARS.some(s=>s.id===b))
assert(starPosition(ARIES_STARS.find(s=>s.id==='bharani')).x<starPosition(ARIES_STARS[0]).x,'East must be left')
const image=fs.readFileSync('public/'+INFP_NOTE.src.slice(2));assert.equal(image.subarray(1,4).toString(),'PNG')
for(const file of ['src/components/3D/House.tsx','src/components/3D/Particles.tsx'])assert(!/Chimney|烟囱|炊烟/.test(fs.readFileSync(file,'utf8')))
console.log(`PASS: chair clearance/facing, ${poses} upright camera frames with bounded yaw, rear platform and furniture separation, Aries projection/links and bundled note image.`)
