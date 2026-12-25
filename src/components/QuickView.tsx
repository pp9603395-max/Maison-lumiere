import { useRef, useState } from 'react'
import { motion } from 'motion/react'
import { X } from '@phosphor-icons/react'
import Loupe from './Loupe'
import { useBag } from '../context/BagContext'
import { formatEUR, type Product } from '../data/catalog'
import { useModalFocus } from '../hooks/useModalFocus'
import { EASE } from '../lib/motion'

type Props = {
  product: Product
  onClose: () => void
  onAdded: () => void
}

export default function QuickView({ product, onClose, onAdded }: Props) {
  const panelRef = useRef<HTMLDivElement>(null)
  useModalFocus(panelRef, onClose)
  const { add } = useBag()
  const [option, setOption] = useState(product.options[0])

  const specs: [string, string][] = [
    ['Carat', product.carat],
    ['Clarity', product.clarity],
    ['Metal', product.metal],
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: EASE }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      <motion.div
        aria-hidden="true"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
        className="absolute inset-0 bg-obsidian/75 backdrop-blur-sm"
      />

      <motion.div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="qv-title"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 24, scale: 0.98 }}
        transition={{ duration: 0.8, ease: EASE }}
        className="relative grid max-h-[90vh] w-full max-w-[1000px] grid-cols-1 overflow-y-auto border border-white/15 bg-obsidian text-pearl md:grid-cols-2"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close Quick View"
          className="absolute right-4 top-4 z-10 bg-obsidian/85 p-2 text-pearl"
        >
          <X weight="thin" size={22} />
        </button>

        <Loupe src={product.image} alt={product.name} className="aspect-[4/5] w-full" />

        <div className="flex flex-col p-8 md:p-12">
          <p className="micro" style={{ color: product.accentHex }}>
            {product.subtitle}
          </p>
          <h2 id="qv-title" className="mt-4 font-display text-4xl leading-tight md:text-5xl">
            {product.name}
          </h2>
          <p className="mt-6 text-sm leading-relaxed text-pearl/80">{product.description}</p>

          <dl className="mt-8 grid grid-cols-3 border-y border-white/15 text-center">
            {specs.map(([k, v]) => (
              <div key={k} className="px-2 py-4 not-first:border-l not-first:border-white/15">
                <dt className="micro text-pearl/65">{k}</dt>
                <dd className="mt-2 font-display text-xl">{v}</dd>
              </div>
            ))}
          </dl>

          <fieldset className="mt-8">
            <legend className="micro mb-3 text-pearl/65">Selection</legend>
            <div className="flex flex-wrap gap-3">
              {product.options.map((o) => (
                <button
                  key={o}
                  type="button"
                  aria-pressed={o === option}
                  onClick={() => setOption(o)}
                  className={`border px-4 py-2 text-sm transition-colors ${
                    o === option
                      ? 'border-champagne text-pearl'
                      : 'border-white/15 text-pearl/65 hover:border-white/40'
                  }`}
                >
                  {o}
                </button>
              ))}
            </div>
          </fieldset>

          <p className="mt-auto pt-10 font-display text-3xl">{formatEUR(product.price)}</p>

          <button
            type="button"
            onClick={() => {
              add(product.id, option)
              onAdded()
            }}
            className="mt-6 w-full py-4 micro text-obsidian transition-opacity hover:opacity-90"
            style={{ backgroundColor: product.accentHex }}
          >
            Add to Velvet Bag
          </button>
          <p className="micro mt-4 text-center text-pearl/65">
            Hover the photograph to inspect at 2.5×
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}
