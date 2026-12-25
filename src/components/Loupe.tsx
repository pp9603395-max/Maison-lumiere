import { useState, type PointerEvent } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EASE } from '../lib/motion'

const LENS = 168
const ZOOM = 2.5

type View = { x: number; y: number; w: number; h: number }

type Props = {
  src: string
  alt: string
  className?: string
}

export default function Loupe({ src, alt, className = '' }: Props) {
  const [view, setView] = useState<View | null>(null)

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    setView({ x: e.clientX - r.left, y: e.clientY - r.top, w: r.width, h: r.height })
  }

  return (
    <div
      className={`relative overflow-hidden bg-obsidian ${className}`}
      onPointerMove={onMove}
      onPointerLeave={() => setView(null)}
    >
      <img src={src} alt={alt} draggable={false} className="h-full w-full object-cover" />

      <AnimatePresence>
        {view && (
          <motion.div
            key="lens"
            aria-hidden="true"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.92 }}
            transition={{ duration: 0.35, ease: EASE }}
            className="pointer-events-none absolute overflow-hidden rounded-full border-[1.5px] border-champagne bg-obsidian"
            style={{
              width: LENS,
              height: LENS,
              left: view.x - LENS / 2,
              top: view.y - LENS / 2,
            }}
          >
            <img
              src={src}
              alt=""
              draggable={false}
              className="absolute max-w-none object-cover"
              style={{
                width: view.w * ZOOM,
                height: view.h * ZOOM,
                left: LENS / 2 - view.x * ZOOM,
                top: LENS / 2 - view.y * ZOOM,
              }}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
