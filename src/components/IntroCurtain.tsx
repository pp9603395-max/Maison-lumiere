import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { EASE } from '../lib/motion'

const SEEN_KEY = 'ml-intro-seen'

type Props = { onComplete: () => void }

export default function IntroCurtain({ onComplete }: Props) {
  const reduce = useReducedMotion()
  const [show, setShow] = useState(() => {
    try {
      return !sessionStorage.getItem(SEEN_KEY)
    } catch {
      return false
    }
  })

  useEffect(() => {
    if (!show) {
      onComplete()
      return
    }
    const t = window.setTimeout(
      () => {
        try {
          sessionStorage.setItem(SEEN_KEY, '1')
        } catch {
          // Ignore storage write failures in restricted browsing modes.
        }
        setShow(false)
        onComplete()
      },
      reduce ? 0 : 2400,
    )
    return () => window.clearTimeout(t)
  }, [show, onComplete, reduce])

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          key="intro"
          aria-hidden="true"
          className="fixed inset-0 z-[70] flex flex-col items-center justify-center bg-obsidian text-pearl"
          exit={
            reduce
              ? { opacity: 0, transition: { duration: 0.01 } }
              : { y: '-100%', transition: { duration: 1.4, ease: EASE } }
          }
        >
          <motion.p
            initial={reduce ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: EASE }}
            className="font-display text-3xl uppercase tracking-[0.22em] md:text-5xl"
          >
            Maison Lumière
          </motion.p>
          <motion.span
            initial={reduce ? false : { scaleX: 0 }}
            animate={{ scaleX: 1 }}
            transition={{ duration: 1.6, delay: 0.4, ease: EASE }}
            className="mt-8 block h-px w-24 origin-center bg-champagne"
          />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
