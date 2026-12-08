import { BoatTourRuntime } from './BoatTourRuntime'
import { Observatory } from './Observatory'
import { FocusCamera } from './FocusCamera'
import { GardenDetails } from './GardenDetails'
import { HouseCraft } from './HouseCraft'
import { QuietEasterEggs, BuildingDetails } from './PersonalDetails'
import { InkContours } from './CelMaterial'
import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Ocean } from './Ocean'
import { SkyDome } from './SkyDome'
import { Island } from './Island'
import { House } from './House'
import { PalmTrees } from './PalmTrees'
import { Props } from './Props'
import { Particles } from './Particles'
import { Hotspots } from './Hotspots'
import { CameraRig } from './CameraRig'
import { HouseTransition } from './interior/HouseTransition'
import { InteriorCamera } from './interior/InteriorCamera'

import { useStore } from '@/hooks/useStore'
import { palette, SUN_DIR } from './palette'

/** 在挂载 R3F 前先验证 WebGL；失败时不再让加载层误判为成功。 */
function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl')
    if (!gl) return false
    gl.getExtension('WEBGL_lose_context')?.loseContext()
    return true
  } catch {
    return false
  }
}

/** R3F 创建上下文或场景渲染抛错时，切换到完整的二维浏览模式。 */
class SceneErrorBoundary extends Component<
  { children: ReactNode; onError: () => void },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch() {
    this.props.onError()
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

/** Suspense 中的资源就绪后，首个真实渲染帧才把场景标记为 ready。 */
function SceneReady() {
  const announced = useRef(false)
  const setSceneStatus = useStore((s) => s.setSceneStatus)
  useFrame(() => {
    if (announced.current) return
    announced.current = true
    setSceneStatus('ready')
  })
  return null
}

/** 运行中丢失 GPU 上下文也进入同一降级路径。 */
function ContextLossGuard() {
  const gl = useThree((s) => s.gl)
  const setSceneStatus = useStore((s) => s.setSceneStatus)
  useEffect(() => {
    const canvas = gl.domElement
    const onLost = (event: Event) => {
      event.preventDefault()
      setSceneStatus('error')
    }
    canvas.addEventListener('webglcontextlost', onLost)
    return () => canvas.removeEventListener('webglcontextlost', onLost)
  }, [gl, setSceneStatus])
  return null
}

/**
 * 3D 体验总入口
 * - ACES 电影级色调映射
 * - 黄昏定向光 + 半球环境光
 * - 移动端自动降级：更低 DPR、无阴影
 * - 初始化失败：卸载 Canvas，由 App 提供静态封面与二维内容
 */
export function Experience() {
  const isMobile = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches,
    [],
  )
  const sceneStatus = useStore((s) => s.sceneStatus)
  const sceneAttempt = useStore((s) => s.sceneAttempt)
  const setSceneStatus = useStore((s) => s.setSceneStatus)
  const [checkedAttempt, setCheckedAttempt] = useState(-1)
  // 预检后的重渲染会取得 App 根节点；屋内画框点击仍由根节点统一分发。
  const eventSource = typeof document === 'undefined'
    ? undefined
    : document.getElementById('app-root') ?? undefined

  useEffect(() => {
    let active = true
    if (!supportsWebGL()) {
      if (active) setSceneStatus('error')
      return () => {
        active = false
      }
    }
    const timer = window.setTimeout(() => {
      if (active) setCheckedAttempt(sceneAttempt)
    }, 0)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [sceneAttempt, setSceneStatus])

  // 防止资源或驱动异常让加载层无限停留；用户也可在静态模式中重试。
  useEffect(() => {
    if (sceneStatus !== 'loading') return
    const timer = window.setTimeout(() => {
      if (useStore.getState().sceneStatus === 'loading') setSceneStatus('error')
    }, 30000)
    return () => window.clearTimeout(timer)
  }, [sceneAttempt, sceneStatus, setSceneStatus])

  if (sceneStatus === 'error' || checkedAttempt !== sceneAttempt) return null

  return (
    <>
      <SceneErrorBoundary key={sceneAttempt} onError={() => setSceneStatus('error')}>
        <Canvas
          className="!absolute inset-0"
          eventSource={eventSource}
          shadows={isMobile ? false : 'soft'}
          dpr={isMobile ? [1, 1.5] : [1, 1.8]}
          camera={{ fov: isMobile ? 52 : 45, near: 0.1, far: 700, position: [3, 15, 47] }}
          gl={{
            antialias: true,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            gl.setClearColor(palette.zenith)
            gl.shadowMap.type = THREE.PCFSoftShadowMap
          }}
          role="img"
          aria-label="粉紫橙蓝渐变天空与落日海面上的三维小岛，岛中央有一座亮着暖光的两层小屋，屋旁有棕榈树、木栈道、篝火与信箱。拖动可环绕查看。"
        >
          <ContextLossGuard />
          {/* 屋内自由行走相机（常驻挂载，内部按模式启停） */}
          <InteriorCamera />
          <Suspense fallback={null}>
            {/* 大气 */}
            <SkyDome />
            <Ocean />
            <fog attach="fog" args={['#d5abc8', 55, 230]} />

            {/* 光照 */}
            <hemisphereLight args={['#dce8f3', '#b5a191', 1.1]} />
            {/* 房屋正面补光（落日在海面前方，冷色补光保留背面细节） */}
            <directionalLight position={[-26, 22, -40]} color="#d6def2" intensity={0.65} />
            <directionalLight
              position={[SUN_DIR.x * 90, SUN_DIR.y * 90, SUN_DIR.z * 90]}
              color="#ffcf9f"
              intensity={2.1}
              castShadow={!isMobile}
              shadow-mapSize={isMobile ? 1024 : 2048}
              shadow-camera-left={-24}
              shadow-camera-right={24}
              shadow-camera-top={24}
              shadow-camera-bottom={-24}
              shadow-camera-far={220}
              shadow-bias={-0.00015}
              shadow-normalBias={0.025}
              shadow-radius={3}
            />

            {/* 场景主体 */}
            <Island />
            <House />
            <BuildingDetails />
            <HouseCraft />
            <GardenDetails />
            <Observatory />
            <QuietEasterEggs />
            <PalmTrees />
            <Props />
            <Particles />
            <Hotspots />
            <CameraRig />
            <FocusCamera />
            <BoatTourRuntime />

            {/* 进屋 / 出门过场 */}
            <HouseTransition />
            <InkContours />
            <SceneReady />
          </Suspense>
        </Canvas>
      </SceneErrorBoundary>

      {/* 导览终点的电视链接菜单（DOM 覆盖层） */}

    </>
  )
}
