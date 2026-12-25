import { useRef, type PointerEvent, type ReactNode } from 'react'
import { motion, useMotionValue, useReducedMotion, useSpring } from 'motion/react'

type Props = {
  children: ReactNode
  className?: string
  onClick?: () => void
}

export default function MagneticButton({ children, className, onClick }: Props) {
  const ref = useRef<HTMLButtonElement>(null)
  const reduce = useReducedMotion()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const x = useSpring(mx, { stiffness: 220, damping: 18, mass: 0.6 })
  const y = useSpring(my, { stiffness: 220, damping: 18, mass: 0.6 })

  const onMove = (e: PointerEvent<HTMLButtonElement>) => {
    if (reduce || e.pointerType !== 'mouse' || !ref.current) return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - (r.left + r.width / 2)) * 0.25)
    my.set((e.clientY - (r.top + r.height / 2)) * 0.35)
  }

  const reset = () => {
    mx.set(0)
    my.set(0)
  }

  return (
    <motion.button
      ref={ref}
      type="button"
      style={{ x, y }}
      onPointerMove={onMove}
      onPointerLeave={reset}
      onClick={onClick}
      className={className}
    >
      {children}
    </motion.button>
  )
}
