import { OperableWindows } from './interior/OperableWindows'
import { EXTERIOR_WALLS, FLOOR_TRIM } from './interior/buildingLayout'
import { NAME_SIGN_POSITION, NAME_SIGN_SIZE } from './houseDetailsLayout'
import { createCraftMaterial, CraftMaterial } from './CraftMaterial'
import { RoundedBox } from '@react-three/drei'
import { useMemo, useEffect } from 'react'
import * as THREE from 'three'
import { palette } from './palette'
import { doorRef } from './interior/doorRef'
import { Architecture } from './interior/Architecture'
import { Rooms } from './interior/Rooms'

/** 房屋地基的海拔（草地台地顶面） */
const GROUND = 1.8
/** 房屋中心（z 方向靠岛后侧，正面朝 +z） */
const CZ = -1.5

/* ────────────────────────── 小组件 ────────────────────────── */

function RoundWindow({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      <mesh>
        <torusGeometry args={[0.42, 0.08, 10, 24]} />
        <CraftMaterial kind="paint" color={palette.trim} />
      </mesh>
      <mesh position={[0, 0, -0.02]}>
        <circleGeometry args={[0.42, 24]} />
        <celMaterial
          color="#3a2a1a"
          emissive={palette.windowGlow}
          emissiveIntensity={1.2}
        />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[0.06, 0.84, 0.04]} />
        <celMaterial color={palette.trim} />
      </mesh>
      <mesh position={[0, 0, 0.02]}>
        <boxGeometry args={[0.84, 0.06, 0.04]} />
        <celMaterial color={palette.trim} />
      </mesh>
    </group>
  )
}

/** 门廊招牌：Canvas 绘制的木质名牌（无外部字体依赖） */
function NameSign({ position }: { position: [number, number, number] }) {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 1024
    canvas.height = 224
    const ctx = canvas.getContext('2d')!
    // 木板底
    ctx.fillStyle = '#3a2317'
    ctx.fillRect(0, 0, 1024, 224)
    ctx.strokeStyle = '#f3e6cb'
    ctx.lineWidth = 10
    ctx.strokeRect(18, 18, 988, 188)
    // 文字
    ctx.fillStyle = '#f3e6cb'
    ctx.font = '700 108px "Space Grotesk", "Arial Black", sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText("FUllllll'S HOUSE", 512, 122)
    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = 4
    return tex
  }, [])

  useEffect(()=>()=>texture.dispose(),[texture])
  return (
    <group position={position}>
      {/* Mounted to the outer balcony railing, ahead of both slab and porch roof. */}
      <RoundedBox args={NAME_SIGN_SIZE} radius={.045} smoothness={3} castShadow receiveShadow><CraftMaterial color="#72586c"/></RoundedBox>
      <mesh position={[0,0,.067]}><planeGeometry args={[3.58,.72]}/><meshStandardMaterial map={texture} roughness={.8} emissive="#f3d8b9" emissiveIntensity={.12}/></mesh>
      {[-1.55,1.55].map(x=><mesh key={x} position={[x,.36,0]}><torusGeometry args={[.045,.012,7,16]}/><meshStandardMaterial color="#b9a080" metalness={.65} roughness={.35}/></mesh>)}
    </group>
  )
}

/** 门廊灯串：悬垂的暖光小灯泡 */
function StringLights({
  from,
  to,
  sag = 0.42,
  count = 9,
}: {
  from: [number, number, number]
  to: [number, number, number]
  sag?: number
  count?: number
}) {
  const lightCurve = useMemo(() => {
    const a = new THREE.Vector3(...from)
    const b = new THREE.Vector3(...to)
    const mid = a.clone().lerp(b, 0.5)
    mid.y -= sag
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b)
    return curve
  }, [from, to, sag])
  const bulbs = useMemo(() => lightCurve.getPoints(count - 1), [lightCurve, count])

  return (
    <group>
      <mesh><tubeGeometry args={[lightCurve,24,.013,5,false]}/><celMaterial color={palette.woodDark}/></mesh>
      {bulbs.map((p, i) => (
        <mesh key={i} position={p}>
          <sphereGeometry args={[0.06, 8, 8]} />
          <celMaterial
            color="#fff2d0"
            emissive={palette.lantern}
            emissiveIntensity={2.4}
          />
        </mesh>
      ))}
    </group>
  )
}

/* ────────────────────────── 主建筑 ────────────────────────── */

/**
 * FUllllll's House 主屋
 * 两层深青色木屋 + 赤陶屋顶 + 前廊 + 阳台
 * 正面朝 +z（朝向初始相机）
 */
export function House() {
  /** 三角形屋顶（棱柱）：屋脊沿 z 轴，山墙朝 ±z */
  const roofGeo = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(-3.9, 0)
    shape.lineTo(3.9, 0)
    shape.lineTo(0, 2.35)
    shape.closePath()
    const geo = new THREE.ExtrudeGeometry(shape, { depth: 6.0, bevelEnabled: false })
    geo.translate(0, 0, -3.0)
    return geo
  }, [])

  const wallMat = useMemo(
    () => createCraftMaterial('paint',palette.wall,'horizontal'),
    [],
  )
  const trimMat = useMemo(
    () => createCraftMaterial('paint',palette.trim),
    [],
  )
  const roofMat = useMemo(
    () => createCraftMaterial('tile',palette.roof),
    [],
  )
  const woodMat = useMemo(
    () => createCraftMaterial('wood',palette.wood,'horizontal'),
    [],
  )
  const darkWoodMat = useMemo(
    () => createCraftMaterial('wood',palette.woodDark),
    [],
  )

  return (
    <group position={[0, 0, 0]}>
      {/* 石基座 */}
      <mesh position={[0, GROUND + 0.22, CZ]} receiveShadow castShadow>
        <boxGeometry args={[7.7, 0.5, 6.3]} />
        <celMaterial color="#8a7663" roughness={0.95} flatShading />
      </mesh>

      {/* Preserve the complete two-storey exterior, with genuinely hollow rooms. */}
      {EXTERIOR_WALLS.map((wall,i)=>(
        <mesh key={`wall-${i}`} position={[...wall.position]} material={wallMat} castShadow receiveShadow>
          <boxGeometry args={[...wall.size]} />
        </mesh>
      ))}
      {FLOOR_TRIM.map((band,i)=>(
        <mesh key={`band-${i}`} position={[...band.position]} material={trimMat} castShadow>
          <boxGeometry args={[...band.size]} />
        </mesh>
      ))}

      {/* 屋顶 */}
      <mesh geometry={roofGeo} position={[0, GROUND + 6.27, CZ]} material={roofMat} castShadow />
      {/* 屋脊压条 */}
      <mesh position={[0, GROUND + 8.62, CZ]} rotation={[0, 0, 0]} material={darkWoodMat} castShadow>
        <boxGeometry args={[0.24, 0.18, 6.1]} />
      </mesh>

      {/* ── 正面门窗（一层，z = 1.2） ── */}
      {/* 门洞门框：两侧立柱 + 门楣，让门口成为真正的「门洞」 */}
      <group position={[0, 0, 1.24]}>
        {[-0.68, 0.68].map((x) => (
          <mesh key={x} position={[x, GROUND + 1.53, 0]} material={trimMat} castShadow>
            <boxGeometry args={[0.16, 2.36, 0.22]} />
          </mesh>
        ))}
        <mesh position={[0, GROUND + 2.78, 0]} material={trimMat} castShadow>
          <boxGeometry args={[1.52, 0.16, 0.22]} />
        </mesh>
        {/* 门槛石 */}
        <mesh position={[0, GROUND + 0.34, 0]} material={trimMat} receiveShadow>
          <boxGeometry args={[1.52, 0.08, 0.3]} />
        </mesh>
      </group>
      {/* 大门：铰链组在右缘（x=+0.58），进屋过场时绕铰链向内旋开 */}
      <group ref={doorRef} position={[0.58, GROUND + 1.53, 1.24]}>
        <mesh position={[-0.58, 0, 0]} castShadow>
          <boxGeometry args={[1.16, 2.2, 0.14]} />
          <primitive object={darkWoodMat} attach="material" />
        </mesh>
        {[-.56,.56].map(y=><group key={y} position={[-.58,y,.09]}>
          <RoundedBox args={[.84,.88,.045]} radius={.025} smoothness={2}><CraftMaterial kind="paint" color="#9c869f"/></RoundedBox>
          <RoundedBox args={[.69,.71,.045]} radius={.025} smoothness={2} position={[0,0,.015]}><CraftMaterial color="#85708e"/></RoundedBox>
        </group>)}
        <mesh position={[-0.22, 0, 0.09]}>
          <sphereGeometry args={[0.06, 10, 10]} />
          <celMaterial color="#e8c06a" metalness={0.7} roughness={0.3} />
        </mesh>
      </group>
      <OperableWindows />
      {/* 山墙舷窗 + 屋名牌 */}
      <RoundWindow position={[0, GROUND + 7.35, 1.51]} />
      <NameSign position={NAME_SIGN_POSITION} />

      {/* ── 阳台：楼面与二层齐平 ── */}
      <group position={[0, 0.16, 0]}>
        {/* Balcony floor is part of the continuous shared upper slab. */}
        {/* 顶栏 */}
        <mesh position={[0, GROUND + 4.62, 2.1]} material={darkWoodMat} castShadow>
          <boxGeometry args={[4.5, 0.09, 0.09]} />
        </mesh>
        <mesh position={[-2.2, GROUND + 4.62, 1.45]} material={darkWoodMat} castShadow>
          <boxGeometry args={[0.09, 0.09, 1.35]} />
        </mesh>
        <mesh position={[2.2, GROUND + 4.62, 1.45]} material={darkWoodMat} castShadow>
          <boxGeometry args={[0.09, 0.09, 1.35]} />
        </mesh>
        {/* 栏杆立杆 */}
        {Array.from({ length: 11 }, (_, i) => (
          <mesh key={`b${i}`} position={[-2.2 + i * 0.44, GROUND + 4.15, 2.1]} material={darkWoodMat}>
            <boxGeometry args={[0.07, 0.85, 0.07]} />
          </mesh>
        ))}
        {[-2.2, 2.2].map((x) =>
          [1.0, 1.55].map((z) => (
            <mesh key={`s${x}${z}`} position={[x, GROUND + 4.15, z]} material={darkWoodMat}>
              <boxGeometry args={[0.07, 0.85, 0.07]} />
            </mesh>
          )),
        )}
        {/* 斜撑 */}
        {[-1.8, 1.8].map((x) => (
          <mesh
            key={`k${x}`}
            position={[x, GROUND + 3.3, 1.1]}
            rotation={[Math.PI / 5, 0, 0]}
            material={darkWoodMat}
            castShadow
          >
            <boxGeometry args={[0.12, 0.12, 1.1]} />
          </mesh>
        ))}
      </group>

      {/* ── 前廊 ── */}
      <group>
        {/* 平台 z 1.2 → 3.5 */}
        <mesh position={[0, GROUND + 0.42, 2.35]} material={woodMat} castShadow receiveShadow>
          <boxGeometry args={[5.6, 0.3, 2.3]} />
        </mesh>
        {/* 台阶 */}
        <mesh position={[0, GROUND + 0.18, 3.75]} material={woodMat} castShadow receiveShadow>
          <boxGeometry args={[3.2, 0.18, 0.55]} />
        </mesh>
        <mesh position={[0, GROUND + 0.02, 4.15]} material={woodMat} receiveShadow>
          <boxGeometry args={[3.2, 0.16, 0.55]} />
        </mesh>
        {/* 廊柱 */}
        {[-2.55, 2.55].map((x) => (
          <mesh key={`p${x}`} position={[x, GROUND + 1.72, 3.25]} material={trimMat} castShadow>
            <boxGeometry args={[0.18, 2.6, 0.18]} />
          </mesh>
        ))}
        {/* 雨棚（微倾） */}
        <mesh position={[0, GROUND + 3.14, 2.3]} rotation={[0.14, 0, 0]} material={roofMat} castShadow>
          <boxGeometry args={[6.0, 0.12, 2.7]} />
        </mesh>
        {/* 门廊吊灯 */}
        <mesh position={[0, GROUND + 2.7, 2.6]}>
          <sphereGeometry args={[0.13, 12, 12]} />
          <celMaterial color="#fff2d0" emissive={palette.lantern} emissiveIntensity={3} />
        </mesh>
        <pointLight
          position={[0, GROUND + 2.6, 2.9]}
          color={palette.lantern}
          intensity={6}
          distance={9}
          decay={2}
        />
        {/* 灯串 */}
        <StringLights from={[-2.55, GROUND + 3.0, 3.3]} to={[2.55, GROUND + 3.0, 3.3]} />
      </group>

      {/* 屋内透出的整体暖光 */}
      <pointLight
        position={[0, GROUND + 2.4, CZ]}
        color={palette.windowGlow}
        intensity={14}
        distance={16}
        decay={2}
      />

      {/* ══════════ 屋内世界（滚轮导览场景，灵感同原版 KameHouse） ══════════ */}
      <Architecture />
      <Rooms />

    </group>
  )
}
