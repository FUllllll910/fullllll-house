import { WALL_FACES } from './buildingLayout.ts'
export const CURTAINS=WALL_FACES.filter(f=>f.id.startsWith('upper')).flatMap(face=>face.holes.map(hole=>({
 face,hole,width:hole.kind==='door'?.24:.25,height:hole.kind==='door'?2.02:1.12,
 top:hole.y1+.1,spread:hole.kind==='door'?.87:hole.w/2-.08,
 offset:hole.id==='upper-front-right'?-.38:-.22,
})))
export function sheerOffset(x:number,width:number,drop:number,time:number,open:boolean,reduced:boolean){
 const pleat=.014*Math.cos(x/width*Math.PI*6)
 const wind=reduced?0:(open?.065:.012)*drop*drop*(.55+.45*Math.sin(time*1.25+x*8+drop*2))
 return pleat-wind
}
