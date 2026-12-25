import { useEffect, useState } from 'react'
import { motion, useMotionValueEvent, useScroll } from 'motion/react'
import { Handbag } from '@phosphor-icons/react'
import type { Product } from '../data/catalog'
import { useBag } from '../context/BagContext'
import { EASE } from '../lib/motion'

const links = [
  { label: 'The Wheel', href: '#wheel' },
  { label: 'Manifesto', href: '#manifesto' },
  { label: '3D Atelier', href: '#atelier-builder' },
  { label: 'Salons', href: '#salons' },
]

type Props = {
  activeProduct: Product
  onOpenBag: () => void
}

export default function Header({ activeProduct, onOpenBag }: Props) {
  const [scrolled, setScrolled] = useState(false)
  const { count } = useBag()
  const { scrollY } = useScroll()
  const [hidden, setHidden] = useState(false)

  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(y > 260 && y > prev)
  })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <motion.header
      initial={{ opacity: 0, y: -16 }}
      animate={{ opacity: 1, y: hidden ? '-100%' : 0 }}
      transition={{ duration: 0.9, ease: EASE }}
      className={`fixed inset-x-0 top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-700 ${
        scrolled
          ? 'border-b border-white/10 bg-black/45 backdrop-blur-md'
          : 'border-b border-transparent bg-transparent'
      } text-pearl`}
    >
      <div className="mx-auto grid h-20 max-w-[1440px] grid-cols-3 items-center px-6 md:px-12">
        <nav aria-label="Primary navigation" className="hidden gap-7 micro md:flex">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              className="relative py-2 text-pearl/85 transition-colors hover:text-pearl"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <a
          href="#wheel"
          className="col-start-2 justify-self-center text-center font-display text-xl uppercase tracking-[0.22em] md:text-2xl"
        >
          Maison Lumière
        </a>

        <div className="col-start-3 flex items-center justify-self-end gap-5">
          <span className="hidden micro text-pearl/60 lg:inline">{activeProduct.code}</span>
          <button
            type="button"
            onClick={onOpenBag}
            aria-label={`Velvet Bag, ${count} ${count === 1 ? 'item' : 'items'}`}
            className="relative inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/25 px-3.5 py-2 transition-colors hover:border-white/35"
          >
            <Handbag weight="thin" size={18} />
            <span className="micro hidden sm:inline">Bag</span>
            {count > 0 && (
              <span
                className="flex h-4 min-w-4 items-center justify-center rounded-full px-1 text-[10px] font-medium text-obsidian"
                style={{ backgroundColor: activeProduct.accentHex }}
              >
                {count}
              </span>
            )}
          </button>
        </div>
      </div>
    </motion.header>
  )
}
