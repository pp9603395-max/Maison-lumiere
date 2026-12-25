import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'
import type { Product } from '../data/catalog'

const STATEMENT_WORDS = [
  'Each',
  'parure',
  'is',
  'composed',
  'by',
  'hand',
  'in',
  'our',
  'Marais',
  'atelier,',
  'set',
  'with',
  'matched',
  'stones',
  'so',
  'metal',
  'and',
  'light',
  'share',
  'one',
  'quiet',
  'radiance.',
]

const ACCENT_INDICES = new Set([1, 8, 9, 12, 13, 15, 17, 21])

type Props = {
  activeProduct: Product
}

export default function WordStatement({ activeProduct }: Props) {
  const sectionRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    if (reduce) return
    const update = () => {
      const el = sectionRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight || 800
      const start = vh * 0.88
      const end = vh * 0.22
      const raw = (start - rect.top) / (start - end + rect.height * 0.45)
      setProgress(Math.max(0, Math.min(1, raw)))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update, { passive: true })
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [reduce])

  const effectiveProgress = reduce ? 1 : progress

  // Canvas 2D diamond dust shimmer responding to pointer
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas || reduce) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let width = 0
    let height = 0
    let raf = 0
    const pointer = { x: 0.5, y: 0.5 }
    const particles = Array.from({ length: 34 }, (_, i) => ({
      x: (i * 0.6180339) % 1,
      y: ((i * 0.381966) + 0.13) % 1,
      r: 0.8 + (i % 3) * 0.7,
      speed: 0.00018 + (i % 5) * 0.00008,
      phase: i * 0.7,
    }))

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = canvas.clientWidth
      height = canvas.clientHeight
      canvas.width = Math.max(1, Math.floor(width * dpr))
      canvas.height = Math.max(1, Math.floor(height * dpr))
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    window.addEventListener('resize', resize)

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      if (rect.width > 0 && rect.height > 0) {
        pointer.x = (e.clientX - rect.left) / rect.width
        pointer.y = (e.clientY - rect.top) / rect.height
      }
    }
    window.addEventListener('pointermove', onPointer, { passive: true })

    let t = 0
    const tick = () => {
      t += 1
      ctx.clearRect(0, 0, width, height)
      for (const p of particles) {
        p.y -= p.speed
        if (p.y < -0.04) p.y = 1.04
        const px = p.x * width + (pointer.x - 0.5) * 26 * p.r
        const py = p.y * height + (pointer.y - 0.5) * 18 * p.r
        const alpha = 0.16 + 0.14 * Math.sin(t * 0.02 + p.phase)
        ctx.fillStyle = activeProduct.accentHex
        ctx.globalAlpha = Math.max(0.06, alpha)
        ctx.beginPath()
        ctx.arc(px, py, p.r, 0, Math.PI * 2)
        ctx.fill()
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointer)
    }
  }, [activeProduct.accentHex, reduce])

  const total = STATEMENT_WORDS.length

  return (
    <section
      ref={sectionRef}
      id="manifesto"
      aria-labelledby="manifesto-label"
      className="relative overflow-hidden border-y border-white/10 px-6 py-36 md:px-12 md:py-48"
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />

      <div className="relative z-10 mx-auto max-w-[1280px]">
        <div className="mb-12 flex items-center gap-6">
          <p id="manifesto-label" className="micro" style={{ color: activeProduct.accentHex }}>
            Savoir-Faire · Haute Joaillerie
          </p>
          <svg
            aria-hidden="true"
            viewBox="0 0 180 14"
            className="h-3.5 w-36 shrink-0"
            fill="none"
          >
            <path
              d="M0 7 Q 7.5 1, 15 7 T 30 7 T 45 7 T 60 7 T 75 7 T 90 7 T 105 7 T 120 7 T 135 7 T 150 7 T 165 7 T 180 7"
              stroke={activeProduct.accentHex}
              strokeOpacity="0.55"
              strokeWidth="1.2"
            />
          </svg>
        </div>

        <p className="font-display text-[clamp(2.35rem,5.5vw,5.2rem)] font-light leading-[1.08] tracking-[-0.025em]">
          {STATEMENT_WORDS.map((word, idx) => {
            const threshold = idx / total
            const span = 1.4 / total
            const local = reduce
              ? 1
              : Math.max(0, Math.min(1, (effectiveProgress - threshold * 0.72) / span))
            const isAccent = ACCENT_INDICES.has(idx)

            return (
              <span
                key={`${word}-${idx}`}
                className="mr-[0.26em] inline-block transition-transform duration-300"
                style={{
                  opacity: 0.14 + local * 0.86,
                  transform: `translate3d(0, ${(1 - local) * 10}px, 0)`,
                  color: isAccent ? activeProduct.accentHex : '#F5F2EC',
                  fontStyle: isAccent ? 'italic' : 'normal',
                }}
              >
                {word}
              </span>
            )
          })}
        </p>

        <div className="mt-16 grid gap-8 border-t border-white/10 pt-10 md:grid-cols-3">
          <div>
            <p className="micro text-pearl/60">Precious Metal</p>
            <p className="mt-2 font-display text-2xl text-pearl">{activeProduct.metal}</p>
          </div>
          <div>
            <p className="micro text-pearl/60">Total Carat Weight</p>
            <p className="mt-2 font-display text-2xl text-pearl">{activeProduct.carat}</p>
          </div>
          <div>
            <p className="micro text-pearl/60">Gemological Clarity</p>
            <p className="mt-2 font-display text-2xl text-pearl">{activeProduct.clarity}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
