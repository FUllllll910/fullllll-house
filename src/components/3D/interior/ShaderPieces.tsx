import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import gsap from 'gsap'
import { L } from './progress'
import { TV_POS, TV_SIZE } from './Rooms'
import { interiorProgress } from './progress'
import { paintVertex, tvNoiseFragment, morphVertex, morphFragment } from './interiorShaders'
import { useStore } from '@/hooks/useStore'

/** 形变粒子雕塑：四种几何体间循环形变（悬浮在二层中央） */
export function MorphSculpture() {
  const pointsRef = useRef<THREE.Points>(null)
  const reduceMotion = useStore((s) => s.reduceMotion)

  const { geometry, material, state } = useMemo(() => {
    const geos = [
      new THREE.TorusGeometry(0.32, 0.1, 14, 40),
      new THREE.DodecahedronGeometry(0.4, 2),
      new THREE.BoxGeometry(0.5, 0.5, 0.5, 8, 8, 8),
      new THREE.TorusKnotGeometry(0.28, 0.08, 90, 8),
    ]
    const positions = geos.map((g) => g.attributes.position)
    const maxCount = Math.max(...positions.map((p) => p.count))

    const sampled = positions.map((pos) => {
      const arr = new Float32Array(maxCount * 3)
      for (let i = 0; i < maxCount; i++) {
        const src = i % pos.count
        arr[i * 3] = pos.array[src * 3]
        arr[i * 3 + 1] = pos.array[src * 3 + 1]
        arr[i * 3 + 2] = pos.array[src * 3 + 2]
      }
      return new THREE.BufferAttribute(arr, 3)
    })

    const geometry = new THREE.BufferGeometry()
    geometry.setAttribute('position', sampled[0].clone())
    geometry.setAttribute('aPositionTarget', sampled[1].clone())

    const material = new THREE.ShaderMaterial({
      vertexShader: morphVertex,
      fragmentShader: morphFragment,
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uProgress: { value: 0 },
        uSize: { value: 0.02 },
        uColorA: { value: new THREE.Color('#ffb347') },
        uColorB: { value: new THREE.Color('#f3e6cb') },
      },
    })
    return { geometry, material, state: { sampled, index: 0, next: 1 } }
  }, [])

  useEffect(() => {
    if (reduceMotion) {
      material.uniforms.uProgress.value = 0
      return
    }
    const tween = gsap.fromTo(
      material.uniforms.uProgress,
      { value: 0 },
      {
        value: 1,
        duration: 3.2,
        ease: 'power1.inOut',
        repeat: -1,
        repeatDelay: 1.2,
        onRepeat: () => {
          state.index = state.next
          state.next = (state.index + 1) % state.sampled.length
          geometry.setAttribute('position', state.sampled[state.index].clone())
          geometry.setAttribute('aPositionTarget', state.sampled[state.next].clone())
        },
      },
    )
    return () => {
      tween.kill()
    }
  }, [geometry, material, state, reduceMotion])

  return (
    <points
      ref={pointsRef}
      geometry={geometry}
      material={material}
      position={[1.5, L.F2 + 1.25, -1.75]}
    />
  )
}

/** 电视雪花屏：滚动到结尾时噪点收束，露出链接（链接层在 TvLinksHtml） */
export function TvScreenShader() {
  const reduceMotion = useStore((s) => s.reduceMotion)
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: paintVertex,
        fragmentShader: tvNoiseFragment,
        uniforms: {
          uTime: { value: 0 },
          uProgress: { value: 0.55 },
        },
      }),
    [],
  )

  useFrame((_, d) => {
    if (!reduceMotion) material.uniforms.uTime.value += d
    // 导览最后 4%：噪点收束
    const t = THREE.MathUtils.clamp((interiorProgress.offset - 0.96) / 0.04, 0, 1)
    material.uniforms.uProgress.value = 0.55 - t * 0.5
  })

  return (
    <mesh
      position={[TV_POS.x - 0.045, TV_POS.y, TV_POS.z]}
      rotation={[0, -Math.PI / 2, 0]}
    >
      <planeGeometry args={[TV_SIZE.w, TV_SIZE.h]} />
      <primitive object={material} attach="material" />
    </mesh>
  )
}
