import { Component, Suspense, useMemo, useState, type ReactNode } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, useGLTF } from '@react-three/drei'
import { Sofa } from './3D/interior/FineFurniture'
import './3D/CelMaterial'
function PlushModels(){const {scene}=useGLTF('./models/sofa-plush-preview.glb');useMemo(()=>scene.traverse(o=>{o.castShadow=true;o.receiveShadow=true}),[scene]);return <primitive object={scene}/>}
class PreviewBoundary extends Component<{children:ReactNode;onError:()=>void},{failed:boolean}>{
 state={failed:false};static getDerivedStateFromError(){return {failed:true}}
 componentDidCatch(){this.props.onError()}
 render(){return this.state.failed?null:this.props.children}
}
function supports3D(){try{const c=document.createElement('canvas'),gl=c.getContext('webgl2');if(!gl)return false;gl.getExtension('WEBGL_lose_context')?.loseContext();return true}catch{return false}}
export default function PlushPreview(){
 const [live,setLive]=useState(false),[failed,setFailed]=useState(false)
 return <main className="plush-review"><header><div><small>FUllllll’s House · 沙发玩偶试摆</small><h1>四位新室友</h1><p>库洛米 · 美乐蒂 · 乌萨奇 · 星之卡比</p></div><a href="./">回到海岛</a></header>
 <div className="plush-review-stage">
  {live?<PreviewBoundary onError={()=>{setLive(false);setFailed(true)}}><Canvas shadows camera={{position:[2.6,2.9,-5.5],fov:28}} dpr={[1,1.5]}><color attach="background" args={['#30233c']}/><ambientLight intensity={1.3}/><directionalLight position={[2,5,-4]} intensity={3} color="#ffe0ed" castShadow/><directionalLight position={[-3,3,-1]} intensity={1.4} color="#cbdcff"/><Suspense fallback={null}><Sofa pillows={false}/><PlushModels/></Suspense><mesh rotation={[-Math.PI/2,0,0]} position={[0,-.012,0]} receiveShadow><planeGeometry args={[20,20]}/><meshStandardMaterial color="#392a45" roughness={1}/></mesh><OrbitControls target={[0,.58,0]} minDistance={1.7} maxDistance={6} maxPolarAngle={Math.PI*.49}/></Canvas></PreviewBoundary>:<img src="./previews/sofa-plush.png" alt="四个实际三维玩偶模型摆在紫色沙发上的渲染预览"/>}
 </div><footer><p>{live?'拖动旋转，滚轮拉近查看。':'实际模型渲染图；沙发沿用现有尺寸和紫色配色。'}<br/>四位小伙伴已住进一楼沙发；进屋后点击可拿起、转动和放下。</p><button onClick={()=>{if(live)setLive(false);else if(supports3D())setLive(true);else setFailed(true)}}>{live?'查看渲染图':'旋转查看模型'}</button>{failed&&<p role="status">此浏览器无法开启 3D，已保留实际模型渲染图。</p>}<small>网页实时材质与离线渲染的光影会略有差异。</small></footer></main>
}
