import * as THREE from 'three'
export type Point3 = [number,number,number]
export type FrameRect = {left:number;top:number;width:number;height:number}
export function boxPoints(center:Point3,size:Point3):Point3[]{return [-1,1].flatMap(x=>[-1,1].flatMap(y=>[-1,1].map(z=>[center[0]+x*size[0]/2,center[1]+y*size[1]/2,center[2]+z*size[2]/2] as Point3)))}
/** Keep the action in the unobstructed part of the canvas, including portrait screens. */
export function actionRect(width:number,height:number,panel?:{left:number;top:number}):FrameRect{
 const top=Math.min(76,height*.13),pad=18
 if(width>=768)return {left:pad,top,width:Math.max(180,(panel?.left??width-410)-pad*2),height:Math.max(120,height-top-pad)}
 return {left:pad,top,width:width-pad*2,height:Math.max(100,(panel?.top??height*.52)-top-pad)}
}
export function fitAction(camera:THREE.PerspectiveCamera,eye:Point3,target:Point3,points:Point3[],width:number,height:number,rect:FrameRect,minimumFov=35,up:Point3=[0,1,0]){
 const view=new THREE.PerspectiveCamera();view.position.set(...eye);view.up.set(...up);view.lookAt(...target);view.updateMatrixWorld(true)
 let tangent=Math.tan(THREE.MathUtils.degToRad(minimumFov)/2)
 for(const point of points){const q=new THREE.Vector3(...point).applyMatrix4(view.matrixWorldInverse);if(q.z>=-.02)continue;tangent=Math.max(tangent,Math.abs(q.x)*height/(rect.width*.86*-q.z),Math.abs(q.y)*height/(rect.height*.86*-q.z))}
 const fov=THREE.MathUtils.radToDeg(2*Math.atan(tangent))
 camera.aspect=width/height;camera.fov=fov
 camera.setViewOffset(width,height,width/2-(rect.left+rect.width/2),height/2-(rect.top+rect.height/2),width,height)
 camera.updateProjectionMatrix();return fov
}
