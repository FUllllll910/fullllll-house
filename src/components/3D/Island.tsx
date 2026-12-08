import { useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { shoreWobble, groundHeight } from './terrain'

/** A continuous sculpted shore, with vertex-painted grass, dry sand and wet sand. */
export function Island() {
  const geometry = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const positions: number[] = [], colors: number[] = [], indices: number[] = []
    const radii = [0, 3, 5, 7, 8.3, 8.8, 9.5, 10.1, 10.8, 11.6, 12.2, 13, 14.3, 16]
    const n = 112
    radii.forEach((r, ring) => {
      for (let i = 0; i <= n; i++) {
        const a = i / n * Math.PI * 2
        const x = Math.cos(a) * r * shoreWobble(a), z = Math.sin(a) * r * shoreWobble(a)
        positions.push(x, groundHeight(x, z), z)
        const grass = new THREE.Color('#a9c5a6'), sand = new THREE.Color('#e6d3bc'), wet = new THREE.Color('#bdaea9')
        const color = r < 8.3 ? grass : r < 9.5 ? grass.lerp(sand, (r - 8.3) / 1.2) : sand.lerp(wet, Math.max(0, Math.min(1, (r - 11.1) / 2.2)))
        color.multiplyScalar(1 + .016 * Math.sin(a * 19 + ring))
        colors.push(color.r, color.g, color.b)
        if (ring < radii.length - 1 && i < n) {
          const k = ring * (n + 1) + i
          indices.push(k, k + 1, k + n + 1, k + 1, k + n + 2, k + n + 1)
        }
      }
    })
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3))
    g.setIndex(indices); g.computeVertexNormals()
    return g
  }, [])
  useEffect(() => () => geometry.dispose(), [geometry])
  return <mesh geometry={geometry} receiveShadow><celMaterial vertexColors /></mesh>
}
