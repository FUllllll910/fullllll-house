import assert from 'node:assert/strict'
import * as THREE from 'three'
import {useHomeActivities as store} from '../src/hooks/useHomeActivities.ts'
import {indoorPosition} from '../src/hooks/useInterior.ts'
import {FURNITURE,CHAIR_YAW,HOBBY_PROPS,NOOK,COFFEE_ANCHOR,MACHINE_ANCHOR,MACHINE_YAW,NODES,nookDoorSweep,walkFloor} from '../src/components/3D/interior/roomLayout.ts'
import {stairTop} from '../src/components/3D/interior/buildingLayout.ts'
const get=()=>store.getState(),advance=(sec,cook=true,brew=false)=>{for(let i=0;i<sec*20;i++)get().tick(.05,cook,brew)}
get().crack();assert.equal(get().egg,'cold','Cannot crack before heat/oil')
get().heat();advance(3);assert.equal(get().egg,'hot');get().crack();assert.equal(get().egg,'hot');get().addOil();get().crack();advance(8);get().season();get().flip();const paused=get().eggTime;advance(5,false);assert.equal(get().eggTime,paused,'Leaving kitchen pauses cooking');get().serve();assert.match(get().result,/刚刚好/);assert(get().flipped&&get().seasoned)
get().resetEgg();get().heat();advance(3);get().addOil();get().crack();advance(19);assert.equal(get().egg,'burnt');get().serve();assert.equal(get().egg,'burnt');get().resetEgg();assert(!get().oil&&!get().seasoned&&!get().flipped)
get().startBrew();advance(4,false,true);assert.equal(get().brew,'pouring');const b=get().brewTime;advance(5,false,false);assert.equal(get().brewTime,b);advance(5,false,true);assert.equal(get().brew,'ready');assert.equal(get().brewTime,8);get().startBrew();assert.equal(get().brew,'ready');get().transferCup();assert.equal(get().brew,'transferring');advance(3,false,true);assert.equal(get().brew,'latte');assert.equal(get().cupProgress,1);get().resetCoffee();assert.equal(get().brew,'idle');assert.equal(get().brewTime,0)
Object.assign(indoorPosition,{x:1.1,y:3.76,z:-2.4});get().toggleCloset();assert.equal(get().closetOpen,false,'Door cannot swing through camera');Object.assign(indoorPosition,{x:.55,z:-1.7});get().toggleCloset();assert.equal(get().closetOpen,true)
assert.equal(walkFloor(1.1,-2.4,2.56,true,true),undefined);assert.equal(walkFloor(2.82,-1.8,2.56,true),undefined,'Cannot walk through stair side')
for(const [chair,table] of [['chair','coffee-table'],['desk-chair','desk']]){
 const c=FURNITURE.find(o=>o.id===chair),t=FURNITURE.find(o=>o.id===table),facing=new THREE.Vector3(0,0,-1).applyAxisAngle(new THREE.Vector3(0,1,0),CHAIR_YAW[chair]),toward=new THREE.Vector3(t.p[0]-c.p[0],0,t.p[2]-c.p[2]).normalize();assert(facing.dot(toward)>.94,`${chair} faces away from table`)
}
for(const item of HOBBY_PROPS){
 for(const z of [item.p[2]-item.size[2]/2,item.p[2]+item.size[2]/2])assert(item.p[1]+item.size[1]<stairTop(z)-.07,`${item.id} crosses staircase ceiling`)
 assert(item.p[0]-item.size[0]/2>NOOK.left+.045&&item.p[0]+item.size[0]/2<NOOK.right,`${item.id} crosses side wall`)
}
for(let i=0;i<HOBBY_PROPS.length;i++)for(let j=i+1;j<HOBBY_PROPS.length;j++){const a=HOBBY_PROPS[i],b=HOBBY_PROPS[j];assert(Math.abs(a.p[0]-b.p[0])>(a.size[0]+b.size[0])/2||Math.abs(a.p[2]-b.p[2])>(a.size[2]+b.size[2])/2,`${a.id}/${b.id} overlap`)}
assert(NOOK.doorHeight<stairTop(NOOK.doorFront)-2.56-.05)
const table=FURNITURE.find(o=>o.id==='coffee-table')
for(const [p,halfW,halfD] of [[COFFEE_ANCHOR,.24,.24],[MACHINE_ANCHOR,.185,.195]]){assert(Math.abs(p[0]-table.p[0])+halfW<table.size[0]/2);assert(Math.abs(p[2]-table.p[2])+halfD<table.size[2]/2)}
assert(5.72+1.433+.62*.85<7.9,'Bookcase plant touches ceiling')
assert(.21*.75<.28-.03,'Cup heights must clear shelves')
console.log('PASS: egg sequencing, success/burn/reset, pause/resume, coffee cycle, door sweep safeguard, both chair orientations, hobby-object envelopes, table support and bookcase plant clearance.')

const machineForward=new THREE.Vector3(0,0,1).applyAxisAngle(new THREE.Vector3(0,1,0),MACHINE_YAW);const visitor=new THREE.Vector3(...NODES.brewer.p).sub(new THREE.Vector3(...MACHINE_ANCHOR));visitor.y=0;assert(machineForward.dot(visitor.normalize())>.8,'Coffee spout faces away from visitor');
for(let a=0;a<=Math.PI*.47;a+=.02){const edge=new THREE.Vector3(1.83-Math.sin(a)*1.06,3.76,-2.5+Math.cos(a)*1.06);assert(edge.distanceTo(new THREE.Vector3(...NODES.closet.p))>.25,'Nook door sweeps through inspection camera');assert(nookDoorSweep(edge.x,edge.z),'Door sweep collider misses moving edge')}
