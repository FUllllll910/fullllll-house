import * as THREE from 'three'
import { STAIR_OPENING } from './buildingLayout.ts'
export const FLOOR_SLAB={top:5.72,thickness:.22,left:-3.52,right:3.52,back:-4.22,front:1.26,balconyHalfWidth:2.25,balconyFront:2.15}
/** One continuous floor/ceiling, including the setback ledges and balcony; only the stair void is open. */
export function upperFloorGeometry(){
 const a=FLOOR_SLAB,s=new THREE.Shape()
 for(const [i,p] of [[a.left,a.back],[a.right,a.back],[a.right,a.front],[a.balconyHalfWidth,a.front],[a.balconyHalfWidth,a.balconyFront],[-a.balconyHalfWidth,a.balconyFront],[-a.balconyHalfWidth,a.front],[a.left,a.front]].entries()){if(i===0)s.moveTo(...p as [number,number]);else s.lineTo(...p as [number,number])}s.closePath()
 const h=new THREE.Path(),o=STAIR_OPENING;h.moveTo(o.left,o.back);h.lineTo(o.right,o.back);h.lineTo(o.right,o.front);h.lineTo(o.left,o.front);h.closePath();s.holes.push(h)
 const g=new THREE.ExtrudeGeometry(s,{depth:a.thickness,bevelEnabled:false});g.rotateX(Math.PI/2);return g
}
