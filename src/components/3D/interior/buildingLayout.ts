/** One architectural contract for exterior shell, lining, cladding and operable glazing. */
export type V3=[number,number,number]
export type Opening={id:string;c:number;w:number;y0:number;y1:number;kind:'window'|'door'}
export type WallFace={id:string;center:V3;angle:number;length:number;y0:number;y1:number;holes:Opening[]}
const win=(id:string,c:number,upper=false):Opening=>({id,c,w:upper?1.05:1.25,y0:upper?6.55:3.15,y1:upper?7.5:4.35,kind:'window'})
export const DOOR_OPENING={halfWidth:.65,bottom:2.13,top:4.55}
export const STAIR_OPENING={left:1.72,right:2.9,back:-2.74,front:.64}
export const STAIRS={x:2.34,width:.92,count:16,front:.62,run:.21,bottom:2.56,top:5.72}
export const WALL_FACES:WallFace[]=[
 {id:'front',center:[0,0,1.16],angle:0,length:7,y0:2.27,y1:5.57,holes:[win('front-left',-2.15),{id:'entry',c:0,w:1.3,y0:2.13,y1:4.55,kind:'door'},win('front-right',2.15)]},
 {id:'back',center:[0,0,-4.12],angle:Math.PI,length:7,y0:2.27,y1:5.57,holes:[win('back-left',-1.8),win('back-right',1.8)]},
 {id:'left',center:[-3.42,0,-1.5],angle:-Math.PI/2,length:5.4,y0:2.27,y1:5.57,holes:[{...win('kitchen',-1.1),y0:3.55,y1:4.65},win('living',1.3)]},
 {id:'right',center:[3.42,0,-1.5],angle:Math.PI/2,length:5.4,y0:2.27,y1:5.57,holes:[win('stairs',-.6)]},
 {id:'upper-front',center:[0,0,.72],angle:0,length:6.2,y0:5.57,y1:8.17,holes:[win('desk',-1.95,true),{id:'balcony',c:0,w:1.4,y0:5.68,y1:7.78,kind:'door'},win('upper-front-right',1.95,true)]},
 {id:'upper-back',center:[0,0,-3.72],angle:Math.PI,length:6.2,y0:5.57,y1:8.17,holes:[]},
 {id:'upper-left',center:[-3.02,0,-1.5],angle:-Math.PI/2,length:4.6,y0:5.57,y1:8.17,holes:[win('bedroom',0,true)]},
 {id:'upper-right',center:[3.02,0,-1.5],angle:Math.PI/2,length:4.6,y0:5.57,y1:8.17,holes:[win('landing',0,true)]},
]
export function wallSegments(face:WallFace,thickness=.2,offset=0){
 const ranges:{x:number;w:number;lo:number;hi:number}[]=[];let cursor=-face.length/2
 for(const h of [...face.holes].sort((a,b)=>a.c-b.c)){
  const l=h.c-h.w/2,r=h.c+h.w/2
  ranges.push({x:(cursor+l)/2,w:l-cursor,lo:face.y0,hi:face.y1},{x:h.c,w:h.w,lo:face.y0,hi:h.y0},{x:h.c,w:h.w,lo:h.y1,hi:face.y1});cursor=r
 }
 ranges.push({x:(cursor+face.length/2)/2,w:face.length/2-cursor,lo:face.y0,hi:face.y1})
 const c=Math.cos(face.angle),s=Math.sin(face.angle)
 return ranges.filter(r=>r.w>.001&&r.hi-r.lo>.001).map(r=>({position:[face.center[0]+r.x*c+offset*s,(r.lo+r.hi)/2,face.center[2]-r.x*s+offset*c] as V3,size:[Math.abs(c)*r.w+Math.abs(s)*thickness,r.hi-r.lo,Math.abs(s)*r.w+Math.abs(c)*thickness] as V3}))
}
export const EXTERIOR_WALLS=WALL_FACES.flatMap(f=>wallSegments(f))
export const FLOOR_TRIM=[
 {position:[0,5.58,1.22],size:[7.2,.28,.16]}, {position:[0,5.58,-4.22],size:[7.2,.28,.16]},
 {position:[-3.52,5.58,-1.5],size:[.16,.28,5.6]}, {position:[3.52,5.58,-1.5],size:[.16,.28,5.6]},
] as const
export function stairTop(z:number){return STAIRS.bottom+(STAIRS.top-STAIRS.bottom)*Math.min(STAIRS.count,Math.max(1,Math.floor((STAIRS.front-z)/STAIRS.run)+1))/STAIRS.count}
