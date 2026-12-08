import * as THREE from 'three'
import { STAIRS, STAIR_OPENING, stairTop } from './buildingLayout.ts'
export const EYE_HEIGHT=1.2
export const nookDoorSweep=(x:number,z:number)=>x<2.02&&z> -2.68&&Math.hypot(x-1.83,z+2.5)<1.25
export const MACHINE_YAW=Math.PI
export const MACHINE_SCALE=.78
export const CUP_SCALE=.75
export const NOOK={doorBack:-2.5,doorFront:-1.42,doorHeight:1.72,left:1.855,right:2.825}
export const HOBBY_PROPS=[
 {id:'guitar',p:[2.46,2.6,-2.21],size:[.22,1.22,.43]},
 {id:'racket',p:[2.49,2.6,-1.57],size:[.13,1.01,.32]},
 {id:'balls',p:[2.07,2.6,-1.57],size:[.2,.17,.26]},
 {id:'box',p:[2.34,2.6,-.75],size:[.62,.33,.46]},
] as const

export const FURNITURE=[
 {id:'sofa',floor:1,p:[-1.75,2.56,0],size:[2.05,1,.95]},
 {id:'coffee-table',floor:1,p:[-1.65,2.56,-1.55],size:[1.6,.7,1.05]},
 {id:'chair',floor:1,p:[-.27,2.56,-1.55],size:[.5,.9,.48]},
 {id:'kitchen',floor:1,p:[-2.97,2.56,-2.5],size:[.62,.9,2.45]},
 {id:'cup-cabinet',floor:1,p:[3.05,2.56,-3.4],size:[.4,2,.85]},
 {id:'console',floor:1,p:[0,2.56,-3.65],size:[1.8,.58,.44]},
 {id:'bed',floor:2,p:[-1.8,5.72,-2.35],size:[1.65,1.15,2.25]},
 {id:'nightstand',floor:2,p:[-.55,5.72,-2.55],size:[.5,.56,.5]},
 {id:'desk',floor:2,p:[-1.8,5.72,.2],size:[1.3,.78,.6]},
 {id:'desk-chair',floor:2,p:[-1.8,5.72,-.5],size:[.55,.9,.55]},
 {id:'books',floor:2,p:[.3,5.72,-3.4],size:[.85,1.45,.3]},
] as const
export const CHAIR_YAW:Record<string,number>={'chair':Math.PI/2,'desk-chair':Math.PI}
export const TABLE_TOP=3.26
export const COFFEE_ANCHOR:[number,number,number]=[-1.58,TABLE_TOP+.005,-1.4]
export const MACHINE_ANCHOR:[number,number,number]=[-2.16,TABLE_TOP,-1.78]
export const furniture=(id:string)=>FURNITURE.find(f=>f.id===id)!
const inside=(x:number,z:number,l:number,r:number,b:number,f:number)=>x>=l&&x<=r&&z>=b&&z<=f
export function walkFloor(x:number,z:number,current:number,balconyOpen:boolean,closetOpen=false){
 const radius=.17
 const onStair=inside(x,z,STAIRS.x-STAIRS.width/2+.11,STAIRS.x+STAIRS.width/2-.11,STAIRS.front-STAIRS.count*STAIRS.run,STAIRS.front)
 if(current<4.9&&!onStair&&inside(x,z,STAIRS.x-STAIRS.width/2-.17,STAIRS.x+STAIRS.width/2+.17,STAIR_OPENING.back-.17,STAIRS.front))return undefined
 let level:number|undefined
 if(onStair)level=stairTop(z)
 else if(current>4.9){
  const hole=inside(x,z,STAIR_OPENING.left-.12,STAIR_OPENING.right+.12,STAIR_OPENING.back+.05,STAIR_OPENING.front+.12)
  if(inside(x,z,-2.74,2.74,-3.43,.47)&&!hole)level=5.72
  // Shared floor height through the actual balcony doorway and out onto the deck.
  if(inside(x,z,-.5,.5,.3,1.8)&&balconyOpen)level=5.72
  if(inside(x,z,-2.02,2.02,.99,1.86))level=5.72
 }else if(inside(x,z,-3.14,3.14,-3.84,.87))level=2.56
 // Keep the hinge sweep clear, including while its door animates.
 if(closetOpen&&current<4.9&&nookDoorSweep(x,z))return undefined
 if(level===undefined||Math.abs(level-current)>.27)return undefined
 if(FURNITURE.some(o=>Math.abs(level-o.p[1])<.3&&inside(x,z,o.p[0]-o.size[0]/2-radius,o.p[0]+o.size[0]/2+radius,o.p[2]-o.size[2]/2-radius,o.p[2]+o.size[2]/2+radius)))return undefined
 return level
}
export type Node={p:[number,number,number];look:[number,number,number]}
export const NODES:Record<string,Node>={
 entry:{p:[0,3.76,.3],look:[0,3.5,-3]},hall:{p:[.65,3.76,-.9],look:[-1.7,3.2,0]},
 living:{p:[.15,3.76,-.76],look:[-1.75,3.2,0]},tv:{p:[.35,3.76,-2.4],look:[0,3.8,-3.8]},tvApproach:{p:[.35,3.76,-2.85],look:[0,3.8,-3.8]},
 coffee:{p:[-.55,3.76,-2.5],look:[-1.58,3.43,-1.4]},prep:{p:[-1.3,3.76,-3.25],look:[-2.95,3.55,-2.5]},kitchen:{p:[-1.9,3.76,-3.3],look:[-2.95,3.55,-2.5]},
 brewer:{p:[-1.3,3.76,-3.25],look:[-2.16,3.55,-1.78]},
 sofa:{p:[-1.7,3.76,-.76],look:[0,3.8,-3.8]},closet:{p:[.55,3.76,-1.7],look:[2.35,3.4,-1.9]},cabinet:{p:[1.25,3.76,-3.35],look:[3.05,3.65,-3.4]},
 approach:{p:[1.2,3.76,.82],look:[2.34,4,-1]},bottom:{p:[2.34,3.76,.82],look:[2.34,5,-2]},
 landing:{p:[2.34,6.92,-3.1],look:[1.1,6.8,-3.1]},upperHall:{p:[1.1,6.92,-3.1],look:[-1.8,6.4,-2.35]},
 photos:{p:[.55,3.76,-1.7],look:[1.3,4.85,-3.99]},
 tennis:{p:[.55,3.76,-1.7],look:[1.2,3.35,-.94]},
 records:{p:[.65,6.92,-2],look:[-.55,6.37,-2.55]},
 bedroom:{p:[1.1,6.92,-1.3],look:[-1.8,6.4,-2.35]},desk:{p:[.1,6.92,-.7],look:[-1.8,6.5,.2]},
 balconyDoor:{p:[0,6.92,.22],look:[0,6.8,3]},balcony:{p:[0,6.92,1.55],look:[3,7,40]},
}
for(let i=0;i<STAIRS.count;i++)NODES[`step${i}`]={p:[STAIRS.x,STAIRS.bottom+(i+1)*(STAIRS.top-STAIRS.bottom)/STAIRS.count+EYE_HEIGHT,STAIRS.front-(i+.5)*STAIRS.run],look:[STAIRS.x,6.9,-3.1]}
const stairNodes=['bottom',...Array.from({length:STAIRS.count},(_,i)=>`step${i}`),'landing']
export const EDGES:[string,string][]=[['entry','hall'],['hall','living'],['hall','tvApproach'],['tvApproach','tv'],['living','sofa'],['hall','closet'],['closet','tennis'],['closet','photos'],['tvApproach','cabinet'],['coffee','brewer'],['tvApproach','coffee'],['coffee','prep'],['prep','kitchen'],['entry','approach'],['approach','bottom'],...stairNodes.slice(1).map((n,i)=>[stairNodes[i],n] as [string,string]),['landing','upperHall'],['upperHall','bedroom'],['bedroom','records'],['bedroom','desk'],['desk','balconyDoor'],['balconyDoor','balcony']]
export function clearWalkSegment(from:THREE.Vector3,to:THREE.Vector3){
 let floor=from.y-EYE_HEIGHT
 for(let i=1;i<=Math.ceil(from.distanceTo(to)/.04);i++){
  const n=Math.ceil(from.distanceTo(to)/.04),p=from.clone().lerp(to,i/n),next=walkFloor(p.x,p.z,floor,true,true)
  if(next===undefined)return false
  floor=next
 }
 return true
}
export function interiorRoute(from:THREE.Vector3,destination:string){
 const names=Object.keys(NODES),cost:Record<string,number>={},parent:Record<string,string>={},pending=new Set(names)
 for(const id of names){const p=new THREE.Vector3(...NODES[id].p);cost[id]=Math.abs(p.y-from.y)<.35&&clearWalkSegment(from,p)?from.distanceTo(p):Infinity}
 while(pending.size){const id=[...pending].sort((a,b)=>cost[a]-cost[b])[0];if(!Number.isFinite(cost[id]))break;pending.delete(id);if(id===destination)break
  for(const [a,b] of EDGES){const next=a===id?b:b===id?a:null;if(!next||!pending.has(next))continue;const d=cost[id]+new THREE.Vector3(...NODES[id].p).distanceTo(new THREE.Vector3(...NODES[next].p));if(d<cost[next]){cost[next]=d;parent[next]=id}}
 }
 if(!Number.isFinite(cost[destination]))return []
 const result=[destination];while(parent[result[0]])result.unshift(parent[result[0]])
 return result.map(id=>new THREE.Vector3(...NODES[id].p))
}

export const CUP_MACHINE:[number,number,number]=[MACHINE_ANCHOR[0],TABLE_TOP+.056*MACHINE_SCALE-.025*CUP_SCALE,MACHINE_ANCHOR[2]-.12*MACHINE_SCALE]
export function coffeeCupPosition(progress:number){
 const points=[CUP_MACHINE,[CUP_MACHINE[0],CUP_MACHINE[1],-2.14],[-1.58,3.65,-1.9],COFFEE_ANCHOR]
 const t=Math.min(1,Math.max(0,progress))*3,i=Math.min(2,Math.floor(t)),f=t-i,e=f*f*(3-2*f)
 return new THREE.Vector3(...points[i]).lerp(new THREE.Vector3(...points[i+1]),e)
}
export const RECORD_PLAYER:[number,number,number]=[-.55,6.25,-2.55]
export const RECORD_LANDING:[number,number,number]=[-.61,6.35,-2.56]

export const TENNIS_WALL_FRAMES=Array.from({length:4},(_,i)=>({p:[.9+(i%2)*.8,i<2?4.65:5.12,-3.99] as [number,number,number],size:[.55,.34] as [number,number]}))
