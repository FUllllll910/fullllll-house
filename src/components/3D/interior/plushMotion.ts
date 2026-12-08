import * as THREE from 'three'
const faceViewer=new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),Math.PI)
export function plushPose(home:THREE.Vector3,camera:THREE.Camera,lift:number,yaw:number){
 const t=Math.max(0,Math.min(1,lift))
 const held=new THREE.Vector3(0,.1,-.72).applyQuaternion(camera.quaternion).add(camera.position)
 const liftUp=THREE.MathUtils.smoothstep(t,0,.28),travel=THREE.MathUtils.smoothstep(t,.28,1)
 const position=home.clone().lerp(held,travel);position.y+=.42*liftUp*(1-travel)+Math.sin(travel*Math.PI)*.08
 const q=camera.quaternion.clone().multiply(faceViewer).multiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw))
 return {position,quaternion:new THREE.Quaternion().slerp(q,travel)}
}

/** Keep the last held view while returning: walking away must not drag the toy along. */
export class PlushMotion {
 private view=new THREE.Camera()
 private lift=0
 private yaw=0
 step(home:THREE.Vector3,camera:THREE.Camera,picked:boolean,turn:number,delta:number,reduceMotion=false){
  const dt=Math.min(delta,.05)
  if(picked){
   this.view.position.copy(camera.position);this.view.quaternion.copy(camera.quaternion)
   this.yaw=reduceMotion?turn:THREE.MathUtils.damp(this.yaw,turn,8,dt)
  }
  this.lift=reduceMotion?(picked?1:0):THREE.MathUtils.damp(this.lift,picked?1:0,6,dt)
  const settled=!picked&&this.lift<.001
  if(settled){this.lift=0;this.yaw=0}
  return {...plushPose(home,this.view,this.lift,this.yaw),settled}
 }
}
