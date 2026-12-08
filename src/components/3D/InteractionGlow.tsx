import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { useStore } from '@/hooks/useStore'
import { useInterior } from '@/hooks/useInterior'
import { useKeepsakes } from '@/hooks/useKeepsakes'
import { useArtModal } from '@/hooks/useArtModal'
import { useObjectStory } from '@/hooks/useObjectStory'
import { useSceneDetails } from '@/hooks/useSceneDetails'
import { useObservatory } from '@/hooks/useObservatory'
import { useBoatTour } from '@/hooks/useBoatTour'

/** A small, depth-tested glimmer. Its saturated purple stays visible on pale sand; clicks bubble to the object. */
export function InteractionGlow({ position = [0, 0, 0], size = .25, mode = 'interior', enabled = true, hovered = false }: {
  position?: [number, number, number]
  size?: number
  mode?: 'interior' | 'exterior'
  enabled?: boolean
  hovered?: boolean
}) {
  const sprite = useRef<THREE.Sprite>(null)
  const world = useMemo(() => new THREE.Vector3(), [])
  const texture = useMemo(() => {
    const n = 64, data = new Uint8Array(n * n * 4)
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      const u = (x + .5) / n * 2 - 1, v = (y + .5) / n * 2 - 1
      const r = Math.hypot(u, v)
      const halo = Math.exp(-r * r * 4.5) * .64
      const star = Math.exp(-Math.min(Math.abs(u), Math.abs(v)) * 65) * Math.pow(Math.max(0, 1 - r), 3)
      const a = Math.min(1, halo + star) * (1 - THREE.MathUtils.smoothstep(r, .8, 1))
      const i = (y * n + x) * 4
      data[i] = 101; data[i + 1] = 43; data[i + 2] = 164; data[i + 3] = Math.round(a * 255)
    }
    const t = new THREE.DataTexture(data, n, n)
    t.colorSpace = THREE.SRGBColorSpace
    t.magFilter = t.minFilter = THREE.LinearFilter
    t.needsUpdate = true
    return t
  }, [])
  useEffect(() => () => texture.dispose(), [texture])
  useFrame(({ camera, clock }, dt) => {
    const node = sprite.current
    if (!node) return
    const state = useStore.getState(), indoor = useInterior.getState()
    const blocked = useKeepsakes.getState().dialog || useArtModal.getState().current || useObjectStory.getState().selected || useSceneDetails.getState().resumeOpen || indoor.tvOpen || useObservatory.getState().open || useBoatTour.getState().open || useSceneDetails.getState().sandMode
    node.getWorldPosition(world)
    const distance = world.distanceTo(camera.position)
    const near = THREE.MathUtils.smoothstep(distance, .45, 1.15)
    const far = 1 - THREE.MathUtils.smoothstep(distance, mode === 'interior' ? 6 : 30, mode === 'interior' ? 10 : 55)
    const available = enabled && state.ready && state.mode === mode && !blocked && !(mode === 'interior' && indoor.moving)
    const phase = position[0] * 2.3 + position[1] * 1.7 + position[2]
    const breath = state.reduceMotion ? 1 : 1 + Math.sin(clock.elapsedTime * 1.25 + phase) * .06
    const target = available ? near * far * (hovered ? 1 : .9) * breath : 0
    node.material.opacity = THREE.MathUtils.damp(node.material.opacity, target, 6, Math.min(dt, .1))
    node.visible = node.material.opacity > .008
    node.scale.setScalar(size * (state.reduceMotion ? 1 : 1 + Math.sin(clock.elapsedTime * 1.25 + phase) * .045))
  })
  return <sprite ref={sprite} position={position} scale={size} >
    <spriteMaterial map={texture} transparent opacity={0} depthTest depthWrite={false} toneMapped={false} blending={THREE.NormalBlending}/>
  </sprite>
}
