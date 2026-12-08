import { useEffect } from 'react'
import * as THREE from 'three'
import { extend, useThree, type ThreeElement } from '@react-three/fiber'

// Nearest-filtered light bands preserve real 3D lighting, parallax and shadows.
const ramp = new THREE.DataTexture(new Uint8Array([75, 156, 229]), 3, 1, THREE.RedFormat)
ramp.minFilter = ramp.magFilter = THREE.NearestFilter
ramp.generateMipmaps = false
ramp.needsUpdate = true

type CelParameters = THREE.MeshToonMaterialParameters & { roughness?: number; metalness?: number; flatShading?: boolean }
export class CelMaterial extends THREE.MeshToonMaterial {
  // Compatibility with original JSX. These do not introduce glossy PBR shading.
  roughness = 1
  metalness = 0
  flatShading = false
  constructor(parameters: CelParameters = {}) {
    const clean = { ...parameters }
    delete clean.roughness
    delete clean.metalness
    delete clean.flatShading
    super({ ...clean, gradientMap: ramp })
    this.flatShading = parameters.flatShading ?? false
    this.onBeforeCompile = shader => {
      shader.vertexShader = 'varying vec3 vPaintPosition;\n' + shader.vertexShader
      shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaintPosition = position;')
      shader.fragmentShader = 'varying vec3 vPaintPosition;\n' + shader.fragmentShader
      // Fine pigment variation is tied to object space, so it never crawls with the camera.
      // Photographs and readable material maps retain their original colors.
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        #ifndef USE_MAP
          float pigment = sin(vPaintPosition.x * 91.0 + vPaintPosition.y * 57.0) * sin(vPaintPosition.z * 83.0 - vPaintPosition.y * 49.0);
          outgoingLight *= 0.985 + 0.015 * pigment;
          float shade = 1.0 - smoothstep(0.13, 0.75, dot(reflectedLight.directDiffuse, vec3(0.333)));
          outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.94, 0.88, 1.05), shade * 0.2);
        #endif
        #include <opaque_fragment>
      `)
    }
  }
  customProgramCacheKey() { return 'house-cel-pigment-v1' }
}
extend({ CelMaterial })
declare module '@react-three/fiber' {
  interface ThreeElements { celMaterial: ThreeElement<typeof CelMaterial> }
}

/** Sparse structural ink contours. Attached to real meshes, never screen-space stickers. */
export function InkContours() {
  const scene = useThree(s => s.scene)
  useEffect(() => {
    const entries: { mesh: THREE.Mesh; line: THREE.LineSegments; geometry: THREE.EdgesGeometry }[] = []
    const ink = new THREE.LineBasicMaterial({ color: '#655172', transparent: true, opacity: .3, depthWrite: false })
    scene.traverse(object => {
      const mesh = object as THREE.Mesh
      if (!mesh.isMesh || Array.isArray(mesh.material) || !(mesh.material instanceof CelMaterial)) return
      if (!['BoxGeometry','ExtrudeGeometry'].includes(mesh.geometry.type)) return
      mesh.geometry.computeBoundingBox()
      const size = mesh.geometry.boundingBox!.getSize(new THREE.Vector3())
      if (Math.max(size.x,size.y,size.z)<.9 || entries.length>=110) return
      const geometry = new THREE.EdgesGeometry(mesh.geometry, 35)
      const line = new THREE.LineSegments(geometry, ink)
      line.raycast = () => {}
      mesh.add(line)
      entries.push({mesh,line,geometry})
    })
    return () => { entries.forEach(({mesh,line,geometry})=>{mesh.remove(line);geometry.dispose()});ink.dispose() }
  }, [scene])
  return null
}
