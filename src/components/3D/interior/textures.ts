import * as THREE from 'three'

/** 通用 Canvas 纹理生成 */
function makeTexture(size: number, draw: (ctx: CanvasRenderingContext2D, s: number) => void) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const ctx = c.getContext('2d')!
  draw(ctx, size)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/** 木地板纹理：横向木板 + 色差 */
export function woodFloorTexture() {
  return makeTexture(512, (ctx, s) => {
    ctx.fillStyle = '#c2aaa5'
    ctx.fillRect(0, 0, s, s)
    const rows = 8
    for (let r = 0; r < rows; r++) {
      const y = (r / rows) * s
      const shade = 0.85 + ((r * 37) % 10) / 40
      ctx.fillStyle = `rgb(${Math.round(194 * shade)},${Math.round(170 * shade)},${Math.round(165 * shade)})`
      ctx.fillRect(0, y, s, s / rows - 3)
      // 板缝
      ctx.fillStyle = 'rgba(102,76,108,0.38)'
      ctx.fillRect(0, y + s / rows - 3, s, 3)
      // 木板端缝
      const off = (r * 173) % s
      ctx.fillRect(off, y, 2, s / rows - 3)
    }
  })
}

/** 圆形字母徽章贴图（马克杯 Logo / 香皂标记，透明底） */
export function badgeTexture(text: string, color = '#f3e6cb') {
  return makeTexture(256, (ctx, s) => {
    const c = s / 2
    ctx.clearRect(0, 0, s, s)
    ctx.strokeStyle = color
    ctx.lineWidth = 12
    ctx.beginPath()
    ctx.arc(c, c, 96, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = color
    ctx.font = `700 ${text.length > 1 ? 92 : 120}px "Space Grotesk", Arial, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText(text, c, c + 6)
  })
}

/** 书脊纹理：纯色底 + 居中课程名（自动按 3 字一行换行） */
export function bookSpineTexture(title: string, color: string) {
  const c = document.createElement('canvas')
  c.width = 128
  c.height = 384
  const ctx = c.getContext('2d')!
  ctx.fillStyle = color
  ctx.fillRect(0, 0, 128, 384)
  // 上下压边
  ctx.fillStyle = 'rgba(0,0,0,0.25)'
  ctx.fillRect(0, 0, 128, 14)
  ctx.fillRect(0, 370, 128, 14)
  ctx.fillRect(0, 0, 10, 384)
  // 书名（每行最多 3 字）
  const lines: string[] = []
  for (let i = 0; i < title.length; i += 3) lines.push(title.slice(i, i + 3))
  ctx.fillStyle = '#f7f2e6'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const fontSize = lines.some((l) => l.length >= 3) ? 30 : 34
  ctx.font = `700 ${fontSize}px "Noto Sans SC", "PingFang SC", sans-serif`
  const lh = fontSize + 14
  const y0 = 192 - ((lines.length - 1) * lh) / 2
  lines.forEach((l, i) => ctx.fillText(l, 66, y0 + i * lh))
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

/** 证书纹理 */
export function certificateTexture(title: string, lines: string[]) {
  const c = document.createElement('canvas')
  c.width = 512
  c.height = 384
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#f3ead6'
  ctx.fillRect(0, 0, 512, 384)
  ctx.strokeStyle = '#8a6a3a'
  ctx.lineWidth = 8
  ctx.strokeRect(20, 20, 472, 344)
  ctx.lineWidth = 2
  ctx.strokeRect(34, 34, 444, 316)
  ctx.fillStyle = '#3a2a1a'
  ctx.textAlign = 'center'
  ctx.font = '700 44px Georgia, serif'
  ctx.fillText(title, 256, 160)
  ctx.font = '400 22px Georgia, serif'
  lines.forEach((l, i) => ctx.fillText(l, 256, 220 + i * 40))
  // 印章
  ctx.fillStyle = '#b03820'
  ctx.beginPath()
  ctx.arc(400, 300, 34, 0, Math.PI * 2)
  ctx.fill()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}
