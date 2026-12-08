import * as THREE from 'three'
/** Symmetric lofted boat: bow/stern sheer, flared sides, rounded bilge and a continuous keel. */
export function hullPoint(t:number,v:number,side:number,inner=false){
 const x=(t-.5)*4.1
 const width=.08+.87*Math.pow(Math.sin(Math.PI*t),.68)
 const sheer=.12+.25*Math.pow(Math.abs(t-.5)*2,3)
 const angle=v*Math.PI*.5
 return new THREE.Vector3(x,-.57+(.57+sheer)*(1-Math.cos(angle))+(inner?.065:0),side*(width-(inner?.055:0))*Math.sin(angle))
}
/** Each strake has separate outer/inner surfaces and capped edges, not a stretched sphere. */
export function hullStrake(row:number,side:number){
 const g=new THREE.BufferGeometry(),p:number[]=[],uv:number[]=[],idx:number[]=[]
 const nx=48,ny=3,lo=row/6+.004,hi=(row+1)/6-.004,layerSize=(nx+1)*(ny+1)
 for(let layer=0;layer<2;layer++)for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
  const t=i/nx,v=lo+(hi-lo)*j/ny,point=hullPoint(t,v,side,layer===1)
  p.push(point.x,point.y,point.z);uv.push(v*2,t*3)
 }
 const quad=(a:number,b:number,c:number,d:number,reverse=false)=>{if(reverse)idx.push(a,c,b,b,c,d);else idx.push(a,b,c,b,d,c)}
 for(let layer=0;layer<2;layer++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
  const k=layer*layerSize+j*(nx+1)+i;quad(k,k+1,k+nx+1,k+nx+2,(side===1)!==(layer===1))
 }
 for(let i=0;i<nx;i++)for(const j of [0,ny]){const a=j*(nx+1)+i;quad(a,a+1,a+layerSize,a+1+layerSize,j===0)}
 for(let j=0;j<ny;j++)for(const i of [0,nx]){const a=j*(nx+1)+i;quad(a,a+nx+1,a+layerSize,a+nx+1+layerSize,i===0)}
 g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(idx);g.computeVertexNormals();return g
}
export function paddleBlade(){
 const shape=new THREE.Shape();shape.moveTo(0,.05);shape.bezierCurveTo(-.08,0,-.2,-.12,-.2,-.4);shape.quadraticCurveTo(-.2,-.77,0,-.79);shape.quadraticCurveTo(.2,-.77,.2,-.4);shape.bezierCurveTo(.2,-.12,.08,0,0,.05)
 const g=new THREE.ExtrudeGeometry(shape,{depth:.035,bevelEnabled:true,bevelSize:.02,bevelThickness:.012,bevelSegments:3,steps:1,curveSegments:14});g.translate(0,0,-.0175);return g
}
