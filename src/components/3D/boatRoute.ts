export const BOAT_DURATION=72
const theta=Math.atan2(9.4,15.2),r0=Math.hypot(15.2,9.4)
const smooth=(t:number)=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}
/** Eight seconds to clear the berth, exactly one offshore circuit, eight seconds back. */
export function boatRoute(progress:number){
 const t=Math.max(0,Math.min(1,progress))*BOAT_DURATION
 let r=22,a=theta
 if(t<8)r=r0+(22-r0)*smooth(t/8)
 else if(t<64)a+=Math.PI*2*smooth((t-8)/56)
 else{a+=Math.PI*2;r=22+(r0-22)*smooth((t-64)/8)}
 let yaw=t<8?-theta:t<64?-a-Math.PI/2:-theta-Math.PI*3
 // Turn at low speed near the connectors; return stern-first for the last docking metres.
 if(t>=6&&t<10)yaw=-a-Math.PI/2*smooth((t-6)/4)
 if(t>=62)yaw=-a-Math.PI/2*(1-smooth((t-62)/5))
 if(t>=69)yaw+=(-.5+theta)*smooth((t-69)/3)
 return {x:r*Math.cos(a),z:r*Math.sin(a),yaw}
}
export const boatPose={x:15.2,z:9.4,yaw:-.5}
