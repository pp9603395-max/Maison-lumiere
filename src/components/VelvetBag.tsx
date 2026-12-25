import { useRef } from 'react'
import { motion } from 'motion/react'
import { Minus, Plus, ShieldCheck, X } from '@phosphor-icons/react'
import { useBag } from '../context/BagContext'
import { formatEUR } from '../data/catalog'
import { useModalFocus } from '../hooks/useModalFocus'
import { EASE } from '../lib/motion'

type Props = { onClose: () => void }

export default function VelvetBag({ onClose }: Props) {
  const panelRef = useRef<HTMLElement>(null)
  useModalFocus(panelRef, onClose)
  const { lines, count, subtotal, reserved, setQty, remove, reserve, reset } = useBag()

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.9, ease: EASE }}
      className="fixed inset-0 z-50"
    >
      <motion.div
        aria-hidden="true"
        onClick={onClose}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
        className="absolute inset-0 bg-obsidian/70 backdrop-blur-sm"
      />

      <motion.aside
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="bag-title"
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ duration: 0.9, ease: EASE }}
        className="fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-obsidian text-pearl"
      >
        <div className="flex items-center justify-between border-b border-white/10 px-8 py-6">
          <div>
            <h2 id="bag-title" className="font-display text-3xl font-light">
              Velvet Bag
            </h2>
            <p className="micro mt-1 text-champagne">
              {count} {count === 1 ? 'piece' : 'pieces'}
            </p>
          </div>
          <button type="button" onClick={onClose} aria-label="Close Velvet Bag" className="p-2">
            <X weight="thin" size={24} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-8">
          {reserved ? (
            <Confirmation onReset={reset} />
          ) : lines.length === 0 ? (
            <p className="py-16 text-center text-pearl/70">
              Your Velvet Bag is empty. Spin the wheel or compose a bespoke parure.
            </p>
          ) : (
            <ul>
              {lines.map((l) => (
                <li key={l.key} className="flex gap-5 border-b border-white/10 py-6">
                  <img
                    src={l.image}
                    alt=""
                    className="h-28 w-20 shrink-0 border border-white/10 object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="font-display text-2xl leading-tight">{l.title}</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-pearl/70">{l.detail}</p>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div className="flex items-center border border-white/10">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${l.title}`}
                          onClick={() => setQty(l.key, l.qty - 1)}
                          className="p-2"
                        >
                          <Minus weight="thin" size={14} />
                        </button>
                        <span aria-live="polite" className="w-8 text-center text-sm">
                          {l.qty}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${l.title}`}
                          onClick={() => setQty(l.key, l.qty + 1)}
                          className="p-2"
                        >
                          <Plus weight="thin" size={14} />
                        </button>
                      </div>
                      <span className="text-sm">{formatEUR(l.unitPrice * l.qty)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(l.key)}
                      className="micro mt-3 self-start text-pearl/70 underline underline-offset-4 hover:text-pearl"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!reserved && lines.length > 0 && (
          <div className="border-t border-white/10 px-8 py-8">
            <p className="flex items-start gap-3 text-sm text-pearl/80">
              <ShieldCheck weight="thin" size={22} className="shrink-0 text-champagne" />
              Complimentary insured courier, delivered with full valuation.
            </p>
            <div className="mt-6 flex items-baseline justify-between">
              <span className="micro">Subtotal</span>
              <span className="font-display text-2xl">{formatEUR(subtotal)}</span>
            </div>
            <button
              type="button"
              onClick={reserve}
              className="mt-6 w-full rounded-full bg-pearl py-4 micro text-obsidian transition-colors hover:bg-white"
            >
              Reserve Appointment
            </button>
          </div>
        )}
      </motion.aside>
    </motion.div>
  )
}

function Confirmation({ onReset }: { onReset: () => void }) {
  return (
    <div className="py-20 text-center">
      <p className="micro text-champagne">Reference ML-2026-1221</p>
      <h3 className="mt-6 font-display text-4xl font-light">Your appointment is reserved</h3>
      <p className="mx-auto mt-6 max-w-xs text-sm leading-relaxed text-pearl/80">
        A patron of the Maison will confirm your private viewing within the hour.
      </p>
      <button
        type="button"
        onClick={onReset}
        className="mt-10 border-b border-champagne pb-2 micro text-pearl transition-colors hover:text-champagne"
      >
        Return to the atelier
      </button>
    </div>
  )
}
