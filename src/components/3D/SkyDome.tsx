import { useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { skyVertex, skyFragment } from '@/shaders/sky'
import { palette, SUN_DIR } from './palette'
import { useStore } from '@/hooks/useStore'

/** 黄昏天空穹顶：三段渐变 + 太阳光晕 + 星野 */
export function SkyDome() {
  const reduceMotion = useStore((s) => s.reduceMotion)

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: skyVertex,
        fragmentShader: skyFragment,
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uSunDir: { value: SUN_DIR.clone() },
          uHorizonColor: { value: palette.horizon.clone() },
          uPinkColor: { value: palette.pink.clone() },
          uMidColor: { value: palette.mid.clone() },
          uZenithColor: { value: palette.zenith.clone() },
          uSunColor: { value: palette.sun.clone() },
          uStarIntensity: { value: .25 },
        },
      }),
    [],
  )

  useEffect(()=>()=>material.dispose(),[material])

  useFrame((_, delta) => {
    if (!reduceMotion) material.uniforms.uTime.value += delta
  })

  return (
    <mesh renderOrder={-10} frustumCulled={false}>
      <sphereGeometry args={[320, 40, 28]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}
