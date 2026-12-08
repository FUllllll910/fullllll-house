import assert from 'node:assert/strict'
import * as THREE from 'three'
import {MACHINE_ANCHOR,MACHINE_SCALE,CUP_MACHINE,COFFEE_ANCHOR,coffeeCupPosition,RECORD_LANDING} from '../src/components/3D/interior/roomLayout.ts'
import {recordPath} from '../src/components/3D/interior/recordMotion.ts'
import {CURTAINS,sheerOffset} from '../src/components/3D/interior/curtainLayout.ts'
import {useRecordPlayer as rec} from '../src/hooks/useRecordPlayer.ts'
import {ALBUM_AUDIO} from '../src/data/albumAudio.ts'
import {useHobbyPlay as hobby} from '../src/hooks/useHobbyPlay.ts'
const machine=new THREE.Box3(new THREE.Vector3(MACHINE_ANCHOR[0]-.2*MACHINE_SCALE,MACHINE_ANCHOR[1],MACHINE_ANCHOR[2]-.21*MACHINE_SCALE),new THREE.Vector3(MACHINE_ANCHOR[0]+.2*MACHINE_SCALE,MACHINE_ANCHOR[1]+.71*MACHINE_SCALE,MACHINE_ANCHOR[2]+.21*MACHINE_SCALE))
const eye=new THREE.Vector3(-1.7,3.57,-.08)
let rays=0
for(let x=-.675;x<=.676;x+=.135)for(let y=3.39;y<=4.211;y+=.082){const end=new THREE.Vector3(x,y,-3.79),ray=new THREE.Ray(eye,end.clone().sub(eye).normalize()),hit=ray.intersectBox(machine,new THREE.Vector3());assert(!hit||eye.distanceTo(hit)>eye.distanceTo(end),'Coffee machine blocks TV');rays++}
assert(coffeeCupPosition(0).distanceTo(new THREE.Vector3(...CUP_MACHINE))<1e-8);assert(coffeeCupPosition(1).distanceTo(new THREE.Vector3(...COFFEE_ANCHOR))<1e-8)
let previous=coffeeCupPosition(0);for(let i=1;i<=240;i++){const p=coffeeCupPosition(i/240);assert(p.distanceTo(previous)<.035,'Cup teleports during transfer');assert(p.y>=3.26,'Cup crosses tabletop');previous=p}
for(let i=0;i<4;i++){assert(recordPath(i,1).distanceTo(new THREE.Vector3(...RECORD_LANDING))<1e-8);for(let j=0;j<100;j++){const p=recordPath(i,j/100);if(p.x<-.975&&p.z<-3.3)assert(p.y-.14>6.885,'Vinyl intersects bed headboard')}}
for(const id of Object.keys(ALBUM_AUDIO)){rec.getState().select(id);for(let i=0;i<70;i++)rec.getState().advance(.05);assert.equal(rec.getState().stage,'loading')}
rec.getState().select('xjl');rec.getState().advance(.1);rec.getState().select('dt');assert.equal(rec.getState().progress,0);rec.getState().advance(.1,true);assert.equal(rec.getState().stage,'loading');rec.getState().eject();assert.equal(rec.getState().album,null)
const original=ALBUM_AUDIO.xjl;ALBUM_AUDIO.xjl=null;rec.getState().select('xjl');rec.getState().advance(.1,true);assert.equal(rec.getState().stage,'missing');ALBUM_AUDIO.xjl=original
hobby.setState({muted:true});for(let i=0;i<6;i++){hobby.getState().pluck(i);assert.equal(hobby.getState().string,i)}hobby.getState().startTennis();hobby.getState().hit();assert.equal(hobby.getState().tennis,false);hobby.getState().startTennis();for(let i=0;i<24;i++)hobby.getState().tick(.05);hobby.getState().hit();assert.equal(hobby.getState().score,1);for(let i=0;i<40;i++)hobby.getState().tick(.05);assert.equal(hobby.getState().tennis,false);assert.equal(hobby.getState().best,1)
assert.equal(CURTAINS.length,5)
for(const c of CURTAINS){assert(c.top<7.94);if(c.hole.kind==='door')assert(c.spread-c.width/2>.7,'Balcony fabric blocks doorway');for(const side of [-1,1])for(const time of [0,1,3,8])for(const drop of [0,.5,1]){const z=c.offset+sheerOffset(side*.1,c.width,drop,time,true,false);assert(z<-.15,'Curtain intersects sash');assert(z>-.5,'Curtain blows too far indoors')}assert.equal(sheerOffset(.05,c.width,1,0,true,true),sheerOffset(.05,c.width,1,9,true,true),'Reduced-motion curtain still animates')}
console.log(`PASS: ${rays} sofa-to-TV rays; continuous single-cup path; four vinyl paths and audio-ready/missing states; six guitar note events; tennis timing/miss/restart; five curtain pairs and balcony clearance.`)

const housing=[{p:[0,.265,-.12],s:[.35,.43,.14]},{p:[0,.49,-.01],s:[.37,.14,.36]}].map(o=>new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(MACHINE_ANCHOR[0]-o.p[0]*MACHINE_SCALE,MACHINE_ANCHOR[1]+o.p[1]*MACHINE_SCALE,MACHINE_ANCHOR[2]-o.p[2]*MACHINE_SCALE),new THREE.Vector3(...o.s).multiplyScalar(MACHINE_SCALE)))
for(let i=0;i<=240;i++){const p=coffeeCupPosition(i/240),cupBox=new THREE.Box3(new THREE.Vector3(p.x-.1125,p.y+.01875,p.z-.1125),new THREE.Vector3(p.x+.16,p.y+.16125,p.z+.1125));assert(housing.every(b=>!b.intersectsBox(cupBox)),'Cup crosses coffee-machine housing during transfer')}
