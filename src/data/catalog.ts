export type GemForm = 'marquise' | 'pear' | 'cascade' | 'leaf' | 'crimson' | 'halo'

export type Product = {
  id: string
  index: number
  code: string
  name: string
  subtitle: string
  description: string
  image: string
  metal: string
  carat: string
  clarity: string
  price: number
  options: string[]
  bgHex: string
  surfaceHex: string
  accentHex: string
  gemColor: string
  gemForm: GemForm
  origin: string
  defaultGemId: string
  defaultMetalId: string
}

export type DisplayGem = {
  id: string
  name: string
  subtitle: string
  gemColor: string
  highlightColor: string
  priceDelta: number
}

export type DisplayMetal = {
  id: string
  name: string
  colorHex: string
  priceDelta: number
}

export type DisplayTheme = {
  id: string
  name: string
  subtitle: string
  suedeHex: string
  marbleBaseHex: string
  marbleVeinHex: string
  trayRimHex: string
  backdropGlowHex: string
}

export type ParureSlotId = 'necklace' | 'earrings' | 'ring' | 'bracelet'

export type ParureSlotItem = {
  id: ParureSlotId
  label: string
  standLabel: string
  weightFactor: number
}

export const products: Product[] = [
  {
    id: 'masterpiece',
    index: 0,
    code: 'N° 01',
    name: 'Noir Cascade Masterpiece',
    subtitle: 'Platinum & Marquise Diamonds',
    description:
      'A cascade of marquise diamonds set in platinum 950, composed so that light falls continuously from clasp to pendant.',
    image: '/images/masterpiece.jpg',
    metal: 'Platinum 950',
    carat: '24.6 ct',
    clarity: 'VVS1–VS2',
    price: 186000,
    options: ['40 cm', '45 cm'],
    bgHex: '#111013',
    surfaceHex: '#1A181D',
    accentHex: '#D8CFC2',
    gemColor: '#F3F6FA',
    gemForm: 'marquise',
    origin: 'Place Vendôme · Atelier',
    defaultGemId: 'brilliant-diamond',
    defaultMetalId: 'platinum-950',
  },
  {
    id: 'rose-pink',
    index: 1,
    code: 'N° 02',
    name: 'Rosé Morganite Vine',
    subtitle: '18K Rose Gold & Fancy Pink Pear Drop',
    description:
      'A fine vine of 18K rose gold, bearing a single fancy pink pear drop chosen for its even, luminous colour.',
    image: '/images/rose-pink.jpg',
    metal: '18K Rose Gold',
    carat: '6.20 ct',
    clarity: 'VS1',
    price: 48500,
    options: ['40 cm', '42 cm', '45 cm'],
    bgHex: '#211218',
    surfaceHex: '#2F1922',
    accentHex: '#E6A99F',
    gemColor: '#F2A9BA',
    gemForm: 'pear',
    origin: 'Marais · Hand-Cast',
    defaultGemId: 'pink-morganite',
    defaultMetalId: 'rose-gold',
  },
  {
    id: 'cascade',
    index: 2,
    code: 'N° 03',
    name: 'The Diamond Cascade Suite',
    subtitle: '4-Piece Platinum Parure',
    description:
      'Necklace, earrings, bracelet and ring composed in platinum, designed to be worn together or as individual pieces.',
    image: '/images/cascade.jpg',
    metal: 'Platinum 950',
    carat: '31.8 ct',
    clarity: 'VS1–VS2',
    price: 412000,
    options: ['Full Parure', 'Necklace & Earrings'],
    bgHex: '#0F151D',
    surfaceHex: '#17212D',
    accentHex: '#CBD8E6',
    gemColor: '#E9F2FC',
    gemForm: 'cascade',
    origin: 'Paris · 4-Piece Suite',
    defaultGemId: 'brilliant-diamond',
    defaultMetalId: 'platinum-950',
  },
  {
    id: 'aurora',
    index: 3,
    code: 'N° 04',
    name: 'The Golden Aurora Suite',
    subtitle: '18K Yellow Gold Botanical Parure',
    description:
      'Botanical motifs sculpted in 18K yellow gold, with leaves engraved along each vein by a single master craftsman.',
    image: '/images/aurora.jpg',
    metal: '18K Yellow Gold',
    carat: '12.4 ct',
    clarity: 'VS2',
    price: 96000,
    options: ['Full Parure', 'Necklace & Earrings'],
    bgHex: '#0F1B15',
    surfaceHex: '#182A20',
    accentHex: '#D8B86A',
    gemColor: '#E4C26B',
    gemForm: 'leaf',
    origin: 'Geneva · Engraved Gold',
    defaultGemId: 'brilliant-diamond',
    defaultMetalId: 'champagne-gold',
  },
  {
    id: 'crimson-set',
    index: 4,
    code: 'N° 05',
    name: 'Imperial Crimson Parure',
    subtitle: 'Heritage Floral Collar & Suite',
    description:
      'A heritage floral collar drawn from the Maison archives, set with a crimson palette of precisely matched stones.',
    image: '/images/crimson-set.jpg',
    metal: '18K Yellow Gold',
    carat: '18.9 ct',
    clarity: 'VVS2',
    price: 138000,
    options: ['Full Parure', 'Collar & Earrings'],
    bgHex: '#230E13',
    surfaceHex: '#33141C',
    accentHex: '#E0B268',
    gemColor: '#C81E3A',
    gemForm: 'crimson',
    origin: 'Maison Archives · 1928',
    defaultGemId: 'burmese-ruby',
    defaultMetalId: 'champagne-gold',
  },
  {
    id: 'floral-gold',
    index: 5,
    code: 'N° 06',
    name: 'Lumière Floral Gold Set',
    subtitle: '22K Yellow Gold & Halo Pear Solitaire',
    description:
      'A halo of brilliant stones frames a pear solitaire, held in 22K gold with a soft, hand-burnished satin finish.',
    image: '/images/floral-gold.jpg',
    metal: '22K Yellow Gold',
    carat: '3.10 ct',
    clarity: 'VVS1',
    price: 64200,
    options: ['40 cm', '45 cm'],
    bgHex: '#1B160F',
    surfaceHex: '#292116',
    accentHex: '#E5C687',
    gemColor: '#FAF3E1',
    gemForm: 'halo',
    origin: 'Mumbai · 22K Burnished',
    defaultGemId: 'brilliant-diamond',
    defaultMetalId: 'yellow-22k',
  },
]

export const DISPLAY_GEMS: DisplayGem[] = [
  {
    id: 'brilliant-diamond',
    name: 'White Diamond',
    subtitle: 'D–E Flawless Brilliance',
    gemColor: '#F5F9FF',
    highlightColor: '#FFFFFF',
    priceDelta: 0,
  },
  {
    id: 'pink-morganite',
    name: 'Pink Morganite',
    subtitle: 'Luminous Blush Pear Drops',
    gemColor: '#F29EB3',
    highlightColor: '#FFD9E3',
    priceDelta: 8000,
  },
  {
    id: 'burmese-ruby',
    name: 'Crimson Ruby',
    subtitle: 'Pigeon-Blood Matched Stones',
    gemColor: '#C61734',
    highlightColor: '#FF5C77',
    priceDelta: 24000,
  },
  {
    id: 'muzo-emerald',
    name: 'Muzo Emerald',
    subtitle: 'Deep Botanical Green',
    gemColor: '#197D51',
    highlightColor: '#56D39A',
    priceDelta: 21000,
  },
  {
    id: 'kashmir-sapphire',
    name: 'Royal Sapphire',
    subtitle: 'Velvet Cornflower Blue',
    gemColor: '#254C9C',
    highlightColor: '#76A2FF',
    priceDelta: 19000,
  },
  {
    id: 'canary-diamond',
    name: 'Canary Diamond',
    subtitle: 'Warm Sunlit Yellow',
    gemColor: '#F0C042',
    highlightColor: '#FFF0A8',
    priceDelta: 18000,
  },
]

export const DISPLAY_METALS: DisplayMetal[] = [
  {
    id: 'platinum-950',
    name: 'Platinum 950',
    colorHex: '#DDE3EA',
    priceDelta: 12000,
  },
  {
    id: 'champagne-gold',
    name: '18K Champagne Gold',
    colorHex: '#DFC48F',
    priceDelta: 0,
  },
  {
    id: 'rose-gold',
    name: '18K Rose Gold',
    colorHex: '#E3A497',
    priceDelta: 6000,
  },
  {
    id: 'yellow-22k',
    name: '22K Burnished Gold',
    colorHex: '#E7BE62',
    priceDelta: 10000,
  },
]

export const DISPLAY_THEMES: DisplayTheme[] = [
  {
    id: 'boutique-cream',
    name: 'Boutique Cream & Marble',
    subtitle: 'Warm suede bust & Carrara gold tray',
    suedeHex: '#DFCBB3',
    marbleBaseHex: '#EDE7DC',
    marbleVeinHex: '#B6A38A',
    trayRimHex: '#C9A25B',
    backdropGlowHex: '#E8C589',
  },
  {
    id: 'obsidian-salon',
    name: 'Obsidian & Nero Marble',
    subtitle: 'Midnight velvet bust & black gold tray',
    suedeHex: '#1D1A20',
    marbleBaseHex: '#151417',
    marbleVeinHex: '#B5935B',
    trayRimHex: '#C9A25B',
    backdropGlowHex: '#B5935B',
  },
  {
    id: 'blush-atelier',
    name: 'Blush Velvet & Travertine',
    subtitle: 'Rose-ivory suede & warm limestone',
    suedeHex: '#D8BEB9',
    marbleBaseHex: '#EFE5DF',
    marbleVeinHex: '#B48881',
    trayRimHex: '#D89F92',
    backdropGlowHex: '#F0B6C5',
  },
  {
    id: 'emerald-vitrine',
    name: 'Emerald Salon & Brass',
    subtitle: 'Deep forest suede & Verde marble',
    suedeHex: '#172A21',
    marbleBaseHex: '#12221B',
    marbleVeinHex: '#8CB697',
    trayRimHex: '#D4B062',
    backdropGlowHex: '#9AC9A7',
  },
]

export const PARURE_SLOTS: ParureSlotItem[] = [
  { id: 'necklace', label: 'Necklace on Bust', standLabel: 'Necklace Bust', weightFactor: 0.45 },
  { id: 'earrings', label: 'Drop Earrings', standLabel: 'T-Bar Stand', weightFactor: 0.2 },
  { id: 'ring', label: 'Cluster Ring', standLabel: 'Ring Pedestal', weightFactor: 0.14 },
  { id: 'bracelet', label: 'Pillow Bracelet', standLabel: 'Velvet Pillow', weightFactor: 0.21 },
]

export const formatEUR = (value: number) =>
  new Intl.NumberFormat('fr-FR', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(value)
