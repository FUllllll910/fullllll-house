import * as THREE from 'three'
import { RECORD_LANDING } from './roomLayout.ts'
export function recordPath(index:number,t:number){
 const start=new THREE.Vector3(-2.48+index*.46,7.34,-3.54)
 if(t<.22)return start.add(new THREE.Vector3(0,-.23*(t/.22)**2,.18*t/.22))
 if(t<.75){const u=(t-.22)/.53,e=u*u*(3-2*u);return start.set(-2.48+index*.46,7.11,-3.36).lerp(new THREE.Vector3(RECORD_LANDING[0],7.11,RECORD_LANDING[2]),e)}
 const u=(t-.75)/.25;return new THREE.Vector3(RECORD_LANDING[0],7.11,RECORD_LANDING[2]).lerp(new THREE.Vector3(...RECORD_LANDING),u*u*(3-2*u))
}
