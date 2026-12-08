import { createRef } from 'react'
import type * as THREE from 'three'

/** 房门铰链组的共享引用：House.tsx 挂载，HouseTransition 驱动开合 */
export const doorRef = createRef<THREE.Group>()
