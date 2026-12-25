import { useCallback, useEffect, useRef, useState } from 'react'
import Lenis from 'lenis'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { BagProvider, useBag } from './context/BagContext'
import IntroCurtain from './components/IntroCurtain'
import Header from './components/Header'
import JewelryWheelHero from './components/JewelryWheelHero'
import WordStatement from './components/WordStatement'
import ParureBuilder from './components/ParureBuilder'
import ChainFooter from './components/ChainFooter'
import QuickView from './components/QuickView'
import VelvetBag from './components/VelvetBag'
import { products, type ParureSlotId, type Product } from './data/catalog'

function Storefront() {
  const { add, addBespokeParure } = useBag()
  const reduce = useReducedMotion()
  const lenisRef = useRef<Lenis | null>(null)
  const [activeQuickView, setActiveQuickView] = useState<Product | null>(null)
  const [bagOpen, setBagOpen] = useState(false)
  const [introDone, setIntroDone] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)

  const closeQuick = useCallback(() => setActiveQuickView(null), [])
  const closeBag = useCallback(() => setBagOpen(false), [])
  const openBag = useCallback(() => setBagOpen(true), [])
  const onIntroDone = useCallback(() => setIntroDone(true), [])

  useEffect(() => {
    if (reduce) return
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    })
    lenisRef.current = lenis

    let raf = 0
    const onRaf = (time: number) => {
      lenis.raf(time)
      raf = requestAnimationFrame(onRaf)
    }
    raf = requestAnimationFrame(onRaf)

    return () => {
      cancelAnimationFrame(raf)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [reduce])

  const scrollToSlot = useCallback((slotIndex: number) => {
    const heroEl = document.getElementById('wheel')
    if (!heroEl) return
    const rect = heroEl.getBoundingClientRect()
    const topAbs = window.scrollY + rect.top
    const scrollable = Math.max(1, heroEl.offsetHeight - window.innerHeight)
    const targetY = topAbs + (slotIndex / (products.length - 1)) * scrollable
    if (lenisRef.current) {
      lenisRef.current.scrollTo(targetY, { duration: 1.1 })
    } else {
      window.scrollTo({ top: targetY, behavior: 'smooth' })
    }
  }, [])

  const scrollToBuilder = useCallback(() => {
    const el = document.getElementById('atelier-builder')
    if (!el) return
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el)
    } else {
      el.scrollIntoView({ behavior: 'smooth' })
    }
  }, [])

  const handleAddPiece = useCallback(
    (product: Product) => {
      add(product.id, product.options[0])
      setBagOpen(true)
    },
    [add],
  )

  const handleAddParure = useCallback(
    (
      designId: string,
      slotIds: ParureSlotId[],
      gemId: string,
      metalId: string,
      themeId: string,
    ) => {
      addBespokeParure(designId, slotIds, gemId, metalId, themeId)
      setBagOpen(true)
    },
    [addBespokeParure],
  )

  const activeProduct = products[activeIndex] ?? products[0]

  return (
    <>
      <a
        href="#atelier-builder"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[80] focus:bg-espresso focus:px-4 focus:py-2 focus:text-pearl"
      >
        Skip to 3D bespoke atelier
      </a>

      <IntroCurtain onComplete={onIntroDone} />
      <Header activeProduct={activeProduct} onOpenBag={openBag} />

      <main>
        <JewelryWheelHero
          ready={introDone}
          activeIndex={activeIndex}
          onActiveChange={setActiveIndex}
          onSelectSlot={scrollToSlot}
          onInspect={setActiveQuickView}
          onAddPiece={handleAddPiece}
        />
        <WordStatement activeProduct={activeProduct} />
        <ParureBuilder activeProduct={activeProduct} onAddParure={handleAddParure} />
      </main>

      <ChainFooter activeProduct={activeProduct} onOpenBuilder={scrollToBuilder} />

      <AnimatePresence>
        {activeQuickView && (
          <QuickView
            key={activeQuickView.id}
            product={activeQuickView}
            onClose={closeQuick}
            onAdded={() => {
              setActiveQuickView(null)
              setBagOpen(true)
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {bagOpen && <VelvetBag key="bag" onClose={closeBag} />}
      </AnimatePresence>
    </>
  )
}

export default function App() {
  return (
    <BagProvider>
      <Storefront />
    </BagProvider>
  )
}
