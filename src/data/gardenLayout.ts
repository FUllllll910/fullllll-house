export const PERGOLA={position:[-6.3,1.8,-1.7] as [number,number,number],yaw:.2}
export function pergolaPoint(x:number,y:number,z:number):[number,number,number]{const c=Math.cos(PERGOLA.yaw),s=Math.sin(PERGOLA.yaw);return [PERGOLA.position[0]+x*c+z*s,PERGOLA.position[1]+y,PERGOLA.position[2]-x*s+z*c]}
export const ALBUM_TABLE=pergolaPoint(0,.48,1.75)
export const CAMPFIRE=pergolaPoint(0,0,3.95)
export const PATH_LAMPS=[[-7,1.3],[-4.1,5.5],[1.9,7.2],[6.5,5],[8.4,.4]] as const

export const PROJECT_BOARD={position:[6.1,1.8,-2.4] as [number,number,number],yaw:-.38,target:[6.1,3.4,-2.4] as [number,number,number],eye:[7.35,3.6,.9] as [number,number,number]}

export const GARDEN_PATH_STONES=[
 ...Array.from({length:42},(_,i)=>{const a=-.06+i/41*Math.PI*1.12;return {x:Math.cos(a)*7.4,z:Math.sin(a)*6.7+.3,w:.4,d:.29,yScale:1,yaw:a+.3,raise:.045,color:i%3===0?'#c4b8c5':'#e0d3ce'}}),
 ...Array.from({length:5},(_,i)=>({x:0,z:4.5+i*.47,w:.45,d:.22,yScale:1,yaw:0,raise:.04,color:'#e4d7ca'})),
 ...Array.from({length:6},(_,i)=>({x:7.6+i*.32,z:2.2+i*.18,w:.3,d:.24,yScale:.8,yaw:0,raise:.03,color:'#d6c6bf'}))
]
