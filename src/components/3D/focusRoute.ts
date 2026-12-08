import * as THREE from 'three'
import {PROJECT_BOARD} from '../../data/gardenLayout.ts'
export const FOCUS_BLOCKERS = [
 new THREE.Box3(new THREE.Vector3(-6.72,1.8,.97),new THREE.Vector3(-4.31,3.6,3.38)),
 new THREE.Box3(new THREE.Vector3(-1.48,2,-8.2),new THREE.Vector3(.2,4.1,-6.55)),
 new THREE.Box3(new THREE.Vector3(.9,2,-7.95),new THREE.Vector3(2.4,3.2,-6.75)),
 new THREE.Box3(new THREE.Vector3(-4.5,1.6,-4.8),new THREE.Vector3(4.5,11.5,3.9)),
 new THREE.Box3(new THREE.Vector3(-8.2,1.8,-3.3),new THREE.Vector3(-4.3,5.4,-.3)),
 new THREE.Box3().setFromCenterAndSize(new THREE.Vector3(PROJECT_BOARD.position[0],3.2,PROJECT_BOARD.position[2]),new THREE.Vector3(4,2.8,1.9)),
 new THREE.Box3(new THREE.Vector3(4.05,1.8,2.1),new THREE.Vector3(5.4,4.4,3.9)),
]
/** Use an elevated route when a straight camera move crosses the house or garden structures. */
export function focusRoute(from:THREE.Vector3,to:THREE.Vector3){
 const length=from.distanceTo(to),ray=new THREE.Ray(from.clone(),to.clone().sub(from).normalize())
 const hit=FOCUS_BLOCKERS.some(box=>{const p=ray.intersectBox(box,new THREE.Vector3());return p&&p.distanceTo(from)<=length})
 if(!hit)return [from.clone(),to.clone()]
 const h=Math.max(from.y,to.y,13.8)
 return [from.clone(),new THREE.Vector3(from.x,h,from.z),new THREE.Vector3(to.x,h,to.z),to.clone()]
}
