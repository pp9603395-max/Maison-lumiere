import { useRef, useState, type PointerEvent } from 'react'
import { useReducedMotion } from 'motion/react'
import { ArrowRight } from '@phosphor-icons/react'
import type { Product } from '../data/catalog'
import MagneticButton from './MagneticButton'
import Reveal from './Reveal'

const salons = [
  { city: 'Paris', address: 'Rue du Faubourg Saint-Honoré', note: 'Right Bank salon, by appointment' },
  { city: 'Geneva', address: 'Quai du Mont-Blanc', note: 'Lakeside salon, by appointment' },
  { city: 'Mumbai', address: 'Bandra Kurla Complex', note: 'Private salon, by appointment' },
]

const LEFT_LINKS = [0, 1, 2, 3, 4]
const RIGHT_LINKS = [0, 1, 2, 3, 4]

type Props = {
  activeProduct: Product
  onOpenBuilder: () => void
}

export default function ChainFooter({ activeProduct, onOpenBuilder }: Props) {
  const reduce = useReducedMotion()
  const svgRef = useRef<SVGSVGElement>(null)
  const [sway, setSway] = useState(0)

  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    if (reduce || !svgRef.current) return
    const r = svgRef.current.getBoundingClientRect()
    const norm = (e.clientX - r.left) / Math.max(1, r.width) - 0.5
    setSway(norm * 2.4)
  }

  return (
    <footer
      id="salons"
      className="relative overflow-hidden border-t border-white/10 bg-black/30 px-6 pt-28 pb-14 text-pearl md:px-12"
    >
      <div className="mx-auto max-w-[1440px]">
        <div className="grid gap-12 md:grid-cols-3">
          {salons.map((s, i) => (
            <Reveal key={s.city} delay={i * 0.08}>
              <p className="micro text-pearl/60">Maison Lumière</p>
              <h3 className="mt-3 font-display text-4xl">{s.city}</h3>
              <p className="mt-3 text-sm leading-relaxed text-pearl/75">
                {s.address}
                <br />
                {s.note}
              </p>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-20 flex flex-col items-center gap-8 border-y border-white/10 py-16 text-center">
          <p className="font-display text-3xl font-light italic md:text-4xl">
            Private appointments are reserved for each salon
          </p>
          <MagneticButton
            onClick={onOpenBuilder}
            className="inline-flex items-center gap-4 rounded-full border border-white/25 px-10 py-4 micro text-pearl transition-colors duration-500 hover:bg-pearl hover:text-obsidian"
          >
            Compose Your Parure
            <ArrowRight weight="thin" size={18} />
          </MagneticButton>
          <p className="micro text-pearl/60">
            © 2026 Maison Lumière · Haute Joaillerie · Paris · Geneva · Mumbai
          </p>
        </Reveal>

        {/* Luxury Jewellery Chain Wordmark: MAISON LUMIÈRE suspended on a fine metallic chain */}
        <div className="mt-14">
          <svg
            ref={svgRef}
            onPointerMove={onMove}
            onPointerLeave={() => setSway(0)}
            viewBox="0 0 1280 220"
            role="img"
            aria-label="Maison Lumière engraved on a jewellery chain"
            className="w-full select-none overflow-visible"
          >
            <defs>
              <linearGradient id="chain-metal" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FAF8F5" />
                <stop offset="35%" stopColor={activeProduct.accentHex} />
                <stop offset="68%" stopColor="#8E7241" />
                <stop offset="100%" stopColor="#FAF8F5" />
              </linearGradient>
              <linearGradient id="plaque-fill" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1B191E" />
                <stop offset="100%" stopColor="#100E12" />
              </linearGradient>
            </defs>

            {/* Left Draped Jewellery Chain Links */}
            <g stroke="url(#chain-metal)" fill="none">
              {LEFT_LINKS.map((i) => {
                const cx = 36 + i * 52
                const cy = 62 + Math.pow(i / 4, 1.5) * 38
                const rot = 12 - i * 2
                return (
                  <g key={`l-${i}`} transform={`translate(${cx}, ${cy}) rotate(${rot})`}>
                    <rect
                      x="-26"
                      y="-10"
                      width="52"
                      height="20"
                      rx="10"
                      strokeWidth={i % 2 === 0 ? 4.2 : 3}
                    />
                    <circle cx="24" cy="0" r="3.5" fill="#FAF8F5" stroke="none" opacity="0.85" />
                  </g>
                )
              })}

              {/* Right Draped Jewellery Chain Links */}
              {RIGHT_LINKS.map((i) => {
                const cx = 1244 - i * 52
                const cy = 62 + Math.pow(i / 4, 1.5) * 38
                const rot = -(12 - i * 2)
                return (
                  <g key={`r-${i}`} transform={`translate(${cx}, ${cy}) rotate(${rot})`}>
                    <rect
                      x="-26"
                      y="-10"
                      width="52"
                      height="20"
                      rx="10"
                      strokeWidth={i % 2 === 0 ? 4.2 : 3}
                    />
                    <circle cx="-24" cy="0" r="3.5" fill="#FAF8F5" stroke="none" opacity="0.85" />
                  </g>
                )
              })}
            </g>

            {/* Suspended Maison Lumière Nameplate Link & Jump Rings */}
            <g
              transform={`translate(640, 114) rotate(${sway})`}
              style={{ transition: reduce ? 'none' : 'transform 450ms cubic-bezier(0.22, 1, 0.36, 1)' }}
            >
              {/* Left & right bail jump rings connecting chain to name bar */}
              <circle
                cx="-392"
                cy="-10"
                r="14"
                fill="none"
                stroke="url(#chain-metal)"
                strokeWidth="4"
              />
              <circle
                cx="392"
                cy="-10"
                r="14"
                fill="none"
                stroke="url(#chain-metal)"
                strokeWidth="4"
              />

              {/* Solitaire bezel diamonds flanking the engraved nameplate */}
              <polygon points="-392,-22 -384,-10 -392,2 -400,-10" fill="#FAF8F5" />
              <polygon points="392,-22 400,-10 392,2 384,-10" fill="#FAF8F5" />

              {/* Engraved metallic name plaque on the chain */}
              <rect
                x="-380"
                y="-52"
                width="760"
                height="92"
                rx="46"
                fill="url(#plaque-fill)"
                stroke="url(#chain-metal)"
                strokeWidth="2.4"
              />
              <rect
                x="-370"
                y="-44"
                width="740"
                height="76"
                rx="38"
                fill="none"
                stroke="url(#chain-metal)"
                strokeOpacity="0.4"
                strokeWidth="1"
              />

              <text
                x="0"
                y="10"
                textAnchor="middle"
                fill="url(#chain-metal)"
                fontFamily='"Cormorant Garamond", Georgia, serif'
                fontWeight="300"
                fontSize="50"
                letterSpacing="10"
              >
                MAISON LUMIÈRE
              </text>

              {/* Bottom delicate chain drop charm */}
              <line
                x1="0"
                y1="40"
                x2="0"
                y2="68"
                stroke="url(#chain-metal)"
                strokeWidth="2.2"
              />
              <polygon points="0,66 10,82 0,98 -10,82" fill="#FAF8F5" stroke="url(#chain-metal)" strokeWidth="1.5" />
            </g>
          </svg>
        </div>
      </div>
    </footer>
  )
}
