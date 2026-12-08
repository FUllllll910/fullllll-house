import * as THREE from 'three'
export const BOAT_CENTER = new THREE.Vector3(15.2,0,9.4)
// The ocean receives this same matrix object, updated after every boat movement.
export const boatWaterState = {inverse:new THREE.Matrix4().makeTranslation(-15.2,.35,-9.4),time:0,amplitude:1}
export function harborAttenuation(x:number,z:number){
 const d=Math.hypot(x-BOAT_CENTER.x,z-BOAT_CENTER.z)
 const t=THREE.MathUtils.clamp((d-3)/5,0,1)
 return .16+.84*t*t*(3-2*t)
}
export function seaWave(x:number,z:number,t:number,amplitude=1){
 return (Math.sin(x*.22+t*.9)*.42+Math.sin((x*.6+z*.5)*.35+t*1.25)*.24+Math.sin(z*.85-t*1.6)*.12+Math.sin((x-z)*1.7+t*2.2)*.05)*amplitude*harborAttenuation(x,z)
}
/** Shared cross-section contract used by the ocean shader's water exclusion. */
export function hullWaterHalfWidth(x:number,y:number){
 const t=x/4.1+.5
 if(t<0||t>1)return 0
 const sheer=.12+.25*Math.pow(Math.abs(t-.5)*2,3)
 if(y<-.57||y>sheer+.08)return 0
 const width=.08+.87*Math.pow(Math.sin(Math.PI*t),.68)
 const q=THREE.MathUtils.clamp((sheer-y)/(.57+sheer),0,1)
 return width*Math.sqrt(1-q*q)
}
