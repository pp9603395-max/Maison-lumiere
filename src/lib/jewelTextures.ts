import type { DisplayTheme, Product } from '../data/catalog'

export function createPlinthBackCanvas(product: Product): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 640
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  ctx.fillStyle = product.surfaceHex
  ctx.fillRect(0, 0, 512, 640)

  ctx.strokeStyle = product.accentHex
  ctx.lineWidth = 2
  ctx.strokeRect(24, 24, 464, 592)
  ctx.globalAlpha = 0.45
  ctx.lineWidth = 1
  ctx.strokeRect(34, 34, 444, 572)
  ctx.globalAlpha = 1

  ctx.fillStyle = product.accentHex
  ctx.textAlign = 'center'
  ctx.font = '400 14px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillText('M A I S O N   L U M I È R E', 256, 128)

  ctx.fillStyle = '#FAF8F5'
  ctx.font = 'italic 300 40px "Cormorant Garamond", Georgia, serif'
  ctx.fillText(product.code, 256, 268)

  ctx.fillStyle = 'rgba(245, 242, 236, 0.78)'
  ctx.font = '300 22px "Cormorant Garamond", Georgia, serif'
  ctx.fillText(product.metal, 256, 332)
  ctx.fillText(`${product.carat} · ${product.clarity}`, 256, 368)

  ctx.fillStyle = product.accentHex
  ctx.font = '400 12px "Plus Jakarta Sans", system-ui, sans-serif'
  ctx.fillText(product.origin.toUpperCase(), 256, 520)

  return canvas
}

export function createMarbleTrayCanvas(theme: DisplayTheme): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 1024
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  ctx.fillStyle = theme.marbleBaseHex
  ctx.fillRect(0, 0, 1024, 1024)

  // Soft cloudy marble depth washes
  for (let i = 0; i < 14; i++) {
    const cx = ((i * 211 + 120) % 1024)
    const cy = ((i * 317 + 90) % 1024)
    const r = 180 + (i % 4) * 75
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, r)
    g.addColorStop(0, theme.marbleVeinHex)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.globalAlpha = 0.14
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(cx, cy, r, 0, Math.PI * 2)
    ctx.fill()
  }

  // Organic diagonal marble veins
  ctx.strokeStyle = theme.marbleVeinHex
  for (let v = 0; v < 18; v++) {
    ctx.beginPath()
    ctx.globalAlpha = v % 3 === 0 ? 0.34 : 0.16
    ctx.lineWidth = v % 3 === 0 ? 3.2 : 1.4
    let x = ((v * 149) % 1100) - 80
    let y = 0
    ctx.moveTo(x, y)
    for (let step = 1; step <= 16; step++) {
      y = step * 68
      x += Math.sin(step * 0.7 + v * 1.9) * 34 + 14
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
  ctx.globalAlpha = 1

  return canvas
}

export function createSuedeCanvas(suedeHex: string): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 512
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  ctx.fillStyle = suedeHex
  ctx.fillRect(0, 0, 512, 512)

  // Soft velvet/suede micro-nap grain
  for (let i = 0; i < 3200; i++) {
    const x = (i * 73 + (i % 13) * 19) % 512
    const y = (i * 137 + (i % 17) * 11) % 512
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.04)'
    ctx.fillRect(x, y, 2, 2)
  }

  return canvas
}
