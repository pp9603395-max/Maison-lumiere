import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import {
  DISPLAY_GEMS,
  DISPLAY_METALS,
  DISPLAY_THEMES,
  PARURE_SLOTS,
  products,
  type ParureSlotId,
  type Product,
} from '../data/catalog'

export type BagLine =
  | {
      key: string
      kind: 'piece'
      productId: string
      option: string
      title: string
      detail: string
      image: string
      unitPrice: number
      accentHex: string
      qty: number
    }
  | {
      key: string
      kind: 'suite'
      designId: string
      slotIds: ParureSlotId[]
      gemId: string
      metalId: string
      themeId: string
      title: string
      detail: string
      image: string
      unitPrice: number
      accentHex: string
      qty: number
    }

type BagValue = {
  lines: BagLine[]
  count: number
  subtotal: number
  reserved: boolean
  add: (productId: string, option: string) => void
  addBespokeParure: (
    designId: string,
    slotIds: ParureSlotId[],
    gemId: string,
    metalId: string,
    themeId: string,
  ) => void
  setQty: (key: string, qty: number) => void
  remove: (key: string) => void
  reserve: () => void
  reset: () => void
  productOf: (id: string) => Product | undefined
}

const BagContext = createContext<BagValue | null>(null)

const productOf = (id: string) => products.find((p) => p.id === id)

export function BagProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<BagLine[]>([])
  const [reserved, setReserved] = useState(false)

  const add = useCallback((productId: string, option: string) => {
    const product = productOf(productId)
    if (!product) return
    const key = `piece::${product.id}::${option}`
    setReserved(false)
    setLines((prev) => {
      const hit = prev.find((l) => l.key === key)
      if (hit) {
        return prev.map((l) => (l.key === key ? { ...l, qty: Math.min(l.qty + 1, 9) } : l))
      }
      return [
        ...prev,
        {
          key,
          kind: 'piece',
          productId: product.id,
          option,
          title: product.name,
          detail: `${option} · ${product.metal}`,
          image: product.image,
          unitPrice: product.price,
          accentHex: product.accentHex,
          qty: 1,
        },
      ]
    })
  }, [])

  const addBespokeParure = useCallback(
    (
      designId: string,
      slotIds: ParureSlotId[],
      gemId: string,
      metalId: string,
      themeId: string,
    ) => {
      if (slotIds.length === 0) return
      const design = productOf(designId) ?? products[0]
      const gem = DISPLAY_GEMS.find((g) => g.id === gemId) ?? DISPLAY_GEMS[0]
      const metal = DISPLAY_METALS.find((m) => m.id === metalId) ?? DISPLAY_METALS[0]
      const theme = DISPLAY_THEMES.find((t) => t.id === themeId) ?? DISPLAY_THEMES[0]
      const slots = slotIds
        .map((id) => PARURE_SLOTS.find((s) => s.id === id))
        .filter((s): s is NonNullable<typeof s> => Boolean(s))

      const weightSum = slots.reduce((sum, s) => sum + s.weightFactor, 0)
      const unitPrice = Math.round(design.price * weightSum) + gem.priceDelta + metal.priceDelta
      const sortedSlots = [...slotIds].sort().join(',')
      const key = `suite::${design.id}::${sortedSlots}::${gem.id}::${metal.id}::${theme.id}`
      setReserved(false)

      setLines((prev) => {
        const hit = prev.find((l) => l.key === key)
        if (hit) {
          return prev.map((l) => (l.key === key ? { ...l, qty: Math.min(l.qty + 1, 9) } : l))
        }
        return [
          ...prev,
          {
            key,
            kind: 'suite',
            designId: design.id,
            slotIds,
            gemId: gem.id,
            metalId: metal.id,
            themeId: theme.id,
            title: `${design.name} · ${slots.length}-Piece Display`,
            detail: `${gem.name} · ${metal.name} (${slots.map((s) => s.standLabel).join(', ')})`,
            image: design.image,
            unitPrice,
            accentHex: metal.colorHex,
            qty: 1,
          },
        ]
      })
    },
    [],
  )

  const setQty = useCallback((key: string, qty: number) => {
    setLines((prev) =>
      qty < 1
        ? prev.filter((l) => l.key !== key)
        : prev.map((l) => (l.key === key ? { ...l, qty: Math.min(qty, 9) } : l)),
    )
  }, [])

  const remove = useCallback((key: string) => {
    setLines((prev) => prev.filter((l) => l.key !== key))
  }, [])

  const reserve = useCallback(() => {
    setLines([])
    setReserved(true)
  }, [])

  const reset = useCallback(() => setReserved(false), [])

  const count = lines.reduce((n, l) => n + l.qty, 0)
  const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.qty, 0)

  const value = useMemo<BagValue>(
    () => ({
      lines,
      count,
      subtotal,
      reserved,
      add,
      addBespokeParure,
      setQty,
      remove,
      reserve,
      reset,
      productOf,
    }),
    [lines, count, subtotal, reserved, add, addBespokeParure, setQty, remove, reserve, reset],
  )

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>
}

export function useBag() {
  const ctx = useContext(BagContext)
  if (!ctx) throw new Error('useBag must be used inside BagProvider')
  return ctx
}
