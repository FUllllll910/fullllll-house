import * as THREE from 'three'
/** Human head motion: yaw and pitch only. Never interpolate a banked quaternion. */
export function uprightLook(camera:THREE.Camera,target:THREE.Vector3,dt:number,instant=false){
 const d=target.clone().sub(camera.position),e=new THREE.Euler().setFromQuaternion(camera.quaternion,'YXZ')
 const horizontal=Math.hypot(d.x,d.z),yaw=horizontal>.08?Math.atan2(-d.x,-d.z):e.y
 const pitch=THREE.MathUtils.clamp(Math.atan2(d.y,horizontal),-1.35,1.35)
 const turn=Math.atan2(Math.sin(yaw-e.y),Math.cos(yaw-e.y)),k=instant?1:1-Math.exp(-dt*6)
 const yawStep=instant?turn:THREE.MathUtils.clamp(turn*k,-dt*1.8,dt*1.8),pitchStep=instant?pitch-e.x:THREE.MathUtils.clamp((pitch-e.x)*k,-dt*1.2,dt*1.2)
 e.set(e.x+pitchStep,e.y+yawStep,0,'YXZ');camera.up.set(0,1,0);camera.quaternion.setFromEuler(e)
 return Math.abs(turn-yawStep)+Math.abs(pitch-e.x)<.008
}
