import { useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { oceanVertex, oceanFragment } from '@/shaders/ocean'
import { palette, SUN_DIR, SEA_LEVEL, ISLAND_RADIUS } from './palette'
import { boatWaterState, BOAT_CENTER } from './marineWater'
import { useStore } from '@/hooks/useStore'

/**
 * 海面：自定义 GLSL 着色器平面
 * 移动端自动降低细分，保证帧率。
 */
export function Ocean() {
  const reduceMotion = useStore((s) => s.reduceMotion)

  const isMobile = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 768px)').matches,
    [],
  )

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: oceanVertex,
        fragmentShader: oceanFragment,
        uniforms: {
          uTime: { value: 0 },
          uBoatCenter: { value: BOAT_CENTER },
          uBoatInverse: { value: boatWaterState.inverse },
          uWaveAmp: { value: 1 },
          uSunDir: { value: SUN_DIR.clone() },
          uDeepColor: { value: palette.deepWater.clone() },
          uShallowColor: { value: palette.shallowWater.clone() },
          uHorizonColor: { value: palette.horizon.clone() },
          uZenithColor: { value: palette.zenith.clone() },
          uFoamColor: { value: palette.foam.clone() },
          uIslandRadius: { value: ISLAND_RADIUS },
        },
      }),
    [],
  )

  useEffect(()=>()=>material.dispose(),[material])

  useFrame((_, delta) => {
    // 减弱动效时冻结波浪时间
    if (!reduceMotion) material.uniforms.uTime.value += delta
    material.uniforms.uWaveAmp.value = reduceMotion ? 0.25 : 1
    boatWaterState.time=material.uniforms.uTime.value
    boatWaterState.amplitude=material.uniforms.uWaveAmp.value
  })

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, SEA_LEVEL, 0]} frustumCulled={false}>
      <planeGeometry args={[480, 480, isMobile ? 96 : 168, isMobile ? 96 : 168]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}
