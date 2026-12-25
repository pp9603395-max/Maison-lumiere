import { useCallback, useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'motion/react'
import { ArrowCounterClockwise, Check, Eye, Cube, Sparkle } from '@phosphor-icons/react'
import {
  DISPLAY_GEMS,
  DISPLAY_METALS,
  DISPLAY_THEMES,
  PARURE_SLOTS,
  products,
  formatEUR,
  type GemForm,
  type ParureSlotId,
  type Product,
} from '../data/catalog'
import { createMarbleTrayCanvas, createSuedeCanvas } from '../lib/jewelTextures'

type Props = {
  activeProduct: Product
  onAddParure: (
    designId: string,
    slotIds: ParureSlotId[],
    gemId: string,
    metalId: string,
    themeId: string,
  ) => void
}

type StandDropState = {
  group: THREE.Group
  y: number
  vy: number
  targetY: number
}

function createMarquiseGeo(scale = 1): THREE.BufferGeometry {
  const g = new THREE.OctahedronGeometry(0.055 * scale, 0)
  g.scale(0.54, 1.45, 0.44)
  return g
}

function createPearGeo(scale = 1): THREE.BufferGeometry {
  const g = new THREE.ConeGeometry(0.055 * scale, 0.135 * scale, 12)
  g.rotateX(Math.PI)
  g.scale(0.95, 1.0, 0.65)
  return g
}

function createLeafBladeGeo(scale = 1): THREE.BufferGeometry {
  const g = new THREE.SphereGeometry(0.068 * scale, 10, 8)
  g.scale(0.5, 1.4, 0.22)
  return g
}

function buildPillowGeo(): THREE.BufferGeometry {
  const g = new THREE.BoxGeometry(0.82, 0.3, 0.74, 14, 8, 14)
  const pos = g.attributes.position
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i)
    const y = pos.getY(i)
    const z = pos.getZ(i)
    const nx = x / 0.41
    const nz = z / 0.37
    const centerBulge = Math.max(0, 1 - (nx * nx * 0.65 + nz * nz * 0.65))
    const newY = y * (0.55 + centerBulge * 0.78)
    const pinch = 1 - Math.abs(nx * nz) * 0.08
    pos.setXYZ(i, x * pinch, newY, z * pinch)
  }
  g.computeVertexNormals()
  return g
}

function disposeChildren(group: THREE.Group) {
  while (group.children.length > 0) {
    const ch = group.children[0]
    group.remove(ch)
    ch.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose()
      }
    })
  }
}

export default function ParureBuilder({ activeProduct, onAddParure }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reduce = useReducedMotion()

  const [designId, setDesignId] = useState<string>(products[0].id)
  const [selectedSlots, setSelectedSlots] = useState<ParureSlotId[]>([
    'necklace',
    'earrings',
    'ring',
    'bracelet',
  ])
  const [gemId, setGemId] = useState<string>(products[0].defaultGemId)
  const [metalId, setMetalId] = useState<string>(products[0].defaultMetalId)
  const [themeId, setThemeId] = useState<string>(DISPLAY_THEMES[0].id)
  const [viewMode, setViewMode] = useState<'3d' | 'boutique' | 'photo'>('3d')

  const sceneRefs = useRef<{
    jewelryGroups: Record<ParureSlotId, StandDropState>
    suedeMat: THREE.MeshStandardMaterial
    marbleTopMat: THREE.MeshStandardMaterial
    trayRimMat: THREE.MeshStandardMaterial
    metalMat: THREE.MeshStandardMaterial
    gemMat: THREE.MeshPhysicalMaterial
    accentGemMat: THREE.MeshPhysicalMaterial
    suedeTex: THREE.Texture | null
    marbleTex: THREE.Texture | null
  } | null>(null)

  const activeDesign = products.find((p) => p.id === designId) ?? products[0]
  const activeTheme = DISPLAY_THEMES.find((t) => t.id === themeId) ?? DISPLAY_THEMES[0]
  const activeGem = DISPLAY_GEMS.find((g) => g.id === gemId) ?? DISPLAY_GEMS[0]
  const activeMetal = DISPLAY_METALS.find((m) => m.id === metalId) ?? DISPLAY_METALS[0]

  // Sculpt all 4 stand pieces dynamically for the chosen original Maison Lumière design
  const buildOriginalDesignGeometry = useCallback((gemForm: GemForm) => {
    const refs = sceneRefs.current
    if (!refs) return

    const { necklace, earrings, ring, bracelet } = refs.jewelryGroups
    disposeChildren(necklace.group)
    disposeChildren(earrings.group)
    disposeChildren(ring.group)
    disposeChildren(bracelet.group)

    const { metalMat, gemMat, accentGemMat } = refs
    const marquise = createMarquiseGeo(1.0)
    const pear = createPearGeo(1.1)
    const leaf = createLeafBladeGeo(1.0)
    const brilliant = new THREE.OctahedronGeometry(0.036, 0)
    const haloRingGeo = new THREE.TorusGeometry(0.072, 0.015, 8, 20)

    const collarCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.34, 1.66, -0.14),
      new THREE.Vector3(-0.46, 1.5, 0.08),
      new THREE.Vector3(-0.32, 1.35, 0.32),
      new THREE.Vector3(0.0, 1.24, 0.44),
      new THREE.Vector3(0.32, 1.35, 0.32),
      new THREE.Vector3(0.46, 1.5, 0.08),
      new THREE.Vector3(0.34, 1.66, -0.14),
    ])
    const collarTube = new THREE.TubeGeometry(collarCurve, 44, 0.018, 8, false)
    necklace.group.add(new THREE.Mesh(collarTube, metalMat))

    // 1. NECKLACE ON BUST — unique architecture per original design
    if (gemForm === 'marquise') {
      // Noir Cascade Masterpiece: dense twin-tier marquise diamond lattice & 5 dramatic drops
      for (let i = 1; i < 23; i++) {
        const u = i / 24
        const pt = collarCurve.getPoint(u)
        const m1 = new THREE.Mesh(marquise, gemMat)
        m1.position.copy(pt).add(new THREE.Vector3(0, 0.02, 0.025))
        m1.rotation.z = i % 2 === 0 ? 0.55 : -0.55
        const m2 = new THREE.Mesh(marquise, gemMat)
        m2.position.copy(pt).add(new THREE.Vector3(0, -0.04, 0.032))
        m2.rotation.z = i % 2 === 0 ? -0.45 : 0.45
        necklace.group.add(m1, m2)
      }
      const dropOffsets = [-0.18, -0.09, 0.0, 0.09, 0.18]
      const dropLengths = [0.22, 0.34, 0.46, 0.34, 0.22]
      dropOffsets.forEach((dx, idx) => {
        const len = dropLengths[idx]
        const strandCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(dx * 0.7, 1.24 + Math.abs(dx) * 0.18, 0.43),
          new THREE.Vector3(dx, 1.24 - len, 0.46),
        ])
        necklace.group.add(new THREE.Mesh(new THREE.TubeGeometry(strandCurve, 10, 0.011, 6, false), metalMat))
        for (let k = 1; k <= 3; k++) {
          const p = strandCurve.getPoint(k / 3.5)
          const mk = new THREE.Mesh(marquise, gemMat)
          mk.position.copy(p).add(new THREE.Vector3(0, 0, 0.014))
          necklace.group.add(mk)
        }
        const tip = new THREE.Mesh(pear, gemMat)
        tip.position.set(dx, 1.18 - len, 0.465)
        necklace.group.add(tip)
      })
    } else if (gemForm === 'pear') {
      // Rosé Morganite Vine: delicate rose-gold botanical vine with single prominent pink pear drop
      for (let i = 2; i < 18; i++) {
        const u = i / 20
        const pt = collarCurve.getPoint(u)
        const lf = new THREE.Mesh(leaf, metalMat)
        lf.position.copy(pt).add(new THREE.Vector3(0, 0.015, 0.02))
        lf.rotation.z = i % 2 === 0 ? 0.75 : -0.75
        necklace.group.add(lf)
      }
      const bail = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.008, 8, 16), metalMat)
      bail.position.set(0, 1.16, 0.455)
      const soloPear = new THREE.Mesh(createPearGeo(1.75), gemMat)
      soloPear.position.set(0, 1.04, 0.46)
      necklace.group.add(bail, soloPear)
    } else if (gemForm === 'leaf') {
      // The Golden Aurora Suite: sculpted overlapping golden leaves + diamond vein accents
      for (let i = 1; i < 19; i++) {
        const u = i / 20
        const pt = collarCurve.getPoint(u)
        const goldLeaf = new THREE.Mesh(createLeafBladeGeo(1.55), metalMat)
        goldLeaf.position.copy(pt).add(new THREE.Vector3(0, -0.02, 0.028))
        goldLeaf.rotation.z = i % 2 === 0 ? 0.65 : -0.65
        goldLeaf.rotation.x = 0.2
        const vein = new THREE.Mesh(brilliant, gemMat)
        vein.position.copy(pt).add(new THREE.Vector3(0, -0.01, 0.045))
        necklace.group.add(goldLeaf, vein)
      }
      const centerLeaf = new THREE.Mesh(createLeafBladeGeo(2.0), metalMat)
      centerLeaf.position.set(0, 1.08, 0.465)
      necklace.group.add(centerLeaf)
    } else if (gemForm === 'crimson') {
      // Imperial Crimson Parure: 7 sculpted 5-petal gold floral rosettes with crimson ruby centers & drops
      const rosetteU = [0.22, 0.31, 0.4, 0.5, 0.6, 0.69, 0.78]
      rosetteU.forEach((u, idx) => {
        const pt = collarCurve.getPoint(u)
        const rosette = new THREE.Group()
        rosette.position.copy(pt).add(new THREE.Vector3(0, idx === 3 ? -0.04 : 0, 0.03))
        for (let p = 0; p < 5; p++) {
          const pa = (p / 5) * Math.PI * 2
          const petal = new THREE.Mesh(createLeafBladeGeo(0.92), metalMat)
          petal.position.set(Math.cos(pa) * 0.048, Math.sin(pa) * 0.048, 0)
          petal.rotation.z = pa + Math.PI / 2
          rosette.add(petal)
        }
        const rubyCore = new THREE.Mesh(new THREE.SphereGeometry(0.036, 12, 10), gemMat)
        rubyCore.scale.set(1, 1.2, 0.6)
        rubyCore.position.z = 0.018
        rosette.add(rubyCore)
        if (idx >= 2 && idx <= 4) {
          const rubyDrop = new THREE.Mesh(createPearGeo(1.15), gemMat)
          rubyDrop.position.set(0, idx === 3 ? -0.15 : -0.11, 0.018)
          rosette.add(rubyDrop)
        }
        necklace.group.add(rosette)
      })
    } else if (gemForm === 'halo') {
      // Lumière Floral Gold Set: warm 22K leaf chain + 6-petal flower clasp + halo pear solitaire
      for (let i = 2; i < 18; i++) {
        const u = i / 20
        const pt = collarCurve.getPoint(u)
        const gLeaf = new THREE.Mesh(createLeafBladeGeo(0.9), metalMat)
        gLeaf.position.copy(pt).add(new THREE.Vector3(0, 0.01, 0.02))
        gLeaf.rotation.z = i % 2 === 0 ? 0.6 : -0.6
        const dot = new THREE.Mesh(brilliant, accentGemMat)
        dot.position.copy(pt).add(new THREE.Vector3(0, 0.01, 0.03))
        necklace.group.add(gLeaf, dot)
      }
      const halo = new THREE.Mesh(haloRingGeo, accentGemMat)
      halo.position.set(0, 1.07, 0.46)
      halo.scale.set(1.0, 1.35, 1.0)
      const solPear = new THREE.Mesh(createPearGeo(1.45), gemMat)
      solPear.position.set(0, 1.07, 0.465)
      necklace.group.add(halo, solPear)
    } else {
      // The Diamond Cascade Suite: sweeping asymmetrical botanical collar + 3 waterfall cascades
      for (let i = 1; i < 19; i++) {
        const u = i / 20
        const pt = collarCurve.getPoint(u)
        const lf = new THREE.Mesh(marquise, gemMat)
        lf.position.copy(pt).add(new THREE.Vector3(0, 0.015, 0.025))
        lf.rotation.z = i % 2 === 0 ? 0.55 : -0.55
        necklace.group.add(lf)
      }
      const strandSpecs = [
        { endX: -0.09, endY: 0.92, endZ: 0.47, scale: 0.9 },
        { endX: 0.05, endY: 0.72, endZ: 0.45, scale: 1.15 },
        { endX: 0.19, endY: 0.98, endZ: 0.44, scale: 0.85 },
      ]
      strandSpecs.forEach((sp) => {
        const sCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0.0, 1.24, 0.44),
          new THREE.Vector3(sp.endX * 0.7, (1.24 + sp.endY) * 0.52, sp.endZ + 0.02),
          new THREE.Vector3(sp.endX, sp.endY, sp.endZ),
        ])
        necklace.group.add(new THREE.Mesh(new THREE.TubeGeometry(sCurve, 16, 0.014, 6, false), metalMat))
        for (let k = 1; k <= 3; k++) {
          const p = sCurve.getPoint(k / 4)
          const m = new THREE.Mesh(marquise, gemMat)
          m.position.copy(p).add(new THREE.Vector3(0, 0, 0.016))
          m.rotation.z = k % 2 === 0 ? 0.45 : -0.45
          necklace.group.add(m)
        }
        const drop = new THREE.Mesh(pear, gemMat)
        drop.position.set(sp.endX, sp.endY - 0.06, sp.endZ + 0.015)
        drop.scale.setScalar(sp.scale)
        necklace.group.add(drop)
      })
    }

    // 2. DROP EARRINGS ON T-BAR STAND
    const earWireGeo = new THREE.TorusGeometry(0.068, 0.012, 8, 20, Math.PI * 1.15)
    earWireGeo.rotateY(Math.PI / 2)
    ;[-0.22, 0.22].forEach((ex) => {
      const eItem = new THREE.Group()
      eItem.position.set(ex, 1.1, 0.05)
      const wire = new THREE.Mesh(earWireGeo, metalMat)
      wire.position.set(0, 0.02, -0.05)
      eItem.add(wire)

      if (gemForm === 'pear' || gemForm === 'halo') {
        const stemCurve = new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -0.04, 0.015),
          new THREE.Vector3(0, -0.28, 0.02),
        ])
        eItem.add(new THREE.Mesh(new THREE.TubeGeometry(stemCurve, 8, 0.01, 6, false), metalMat))
        if (gemForm === 'halo') {
          const halo = new THREE.Mesh(haloRingGeo, accentGemMat)
          halo.position.set(0, -0.36, 0.02)
          halo.scale.set(0.85, 1.25, 1)
          eItem.add(halo)
        }
        const drop = new THREE.Mesh(createPearGeo(1.25), gemMat)
        drop.position.set(0, -0.36, 0.02)
        eItem.add(drop)
      } else if (gemForm === 'leaf') {
        for (let tier = 0; tier < 3; tier++) {
          const ly = -0.09 - tier * 0.1
          const lf = new THREE.Mesh(createLeafBladeGeo(1.35), metalMat)
          lf.position.set(tier % 2 === 0 ? -0.02 : 0.02, ly, 0.02)
          lf.rotation.z = tier % 2 === 0 ? 0.35 : -0.35
          eItem.add(lf)
        }
      } else {
        for (let tier = 0; tier < 4; tier++) {
          const ly = -0.08 - tier * 0.085
          const l1 = new THREE.Mesh(marquise, gemForm === 'crimson' ? metalMat : gemMat)
          l1.position.set(-0.028, ly, 0.02)
          l1.rotation.z = 0.52
          const l2 = new THREE.Mesh(marquise, gemForm === 'crimson' ? metalMat : gemMat)
          l2.position.set(0.028, ly - 0.02, 0.02)
          l2.rotation.z = -0.52
          eItem.add(l1, l2)
        }
        const drop = new THREE.Mesh(pear, gemMat)
        drop.position.set(0, -0.47, 0.02)
        drop.scale.setScalar(1.05)
        eItem.add(drop)
      }
      earrings.group.add(eItem)
    })

    // 3. CLUSTER RING ON ROUND PEDESTAL
    const ringBandGeo = new THREE.TorusGeometry(0.135, 0.022, 12, 36)
    const ringMesh = new THREE.Group()
    ringMesh.position.set(0, 0.37, 0)
    ringMesh.rotation.y = 0.24
    ringMesh.add(new THREE.Mesh(ringBandGeo, metalMat))

    if (gemForm === 'halo') {
      const h = new THREE.Mesh(haloRingGeo, accentGemMat)
      h.position.set(0, 0.145, 0.035)
      h.scale.set(0.8, 1.1, 1)
      ringMesh.add(h)
    }
    for (let m = 0; m < (gemForm === 'pear' ? 1 : 4); m++) {
      const a = (m - 1.5) * 0.45
      const stoneMesh = new THREE.Mesh(
        gemForm === 'leaf' ? leaf : marquise,
        gemForm === 'leaf' ? metalMat : gemMat,
      )
      stoneMesh.position.set(Math.sin(a) * 0.045, 0.15 + Math.cos(a) * 0.025, 0.02)
      stoneMesh.rotation.z = -a
      ringMesh.add(stoneMesh)
    }
    const ringPear = new THREE.Mesh(pear, gemMat)
    ringPear.position.set(0, 0.095, 0.055)
    ringPear.scale.setScalar(gemForm === 'pear' ? 1.15 : 0.85)
    ringMesh.add(ringPear)
    ring.group.add(ringMesh)

    // 4. BOTANICAL BRACELET ON PILLOW
    const braceWrap = new THREE.Group()
    braceWrap.position.y = 0.16
    braceWrap.rotation.x = 0.14
    const braceBandGeo = new THREE.TorusGeometry(0.4, 0.024, 12, 48)
    braceBandGeo.rotateY(Math.PI / 2)
    braceBandGeo.scale(1, 0.56, 1.04)
    braceWrap.add(new THREE.Mesh(braceBandGeo, metalMat))

    for (let b = -4; b <= 4; b++) {
      const a = b * 0.28
      const stone = new THREE.Mesh(
        gemForm === 'leaf' ? createLeafBladeGeo(1.15) : marquise,
        gemForm === 'leaf' ? metalMat : gemForm === 'crimson' && b % 2 === 0 ? metalMat : gemMat,
      )
      stone.position.set(b * 0.075, Math.cos(a) * 0.23, Math.sin(a) * 0.18 + 0.31)
      stone.rotation.z = b % 2 === 0 ? 0.55 : -0.55
      stone.rotation.x = 0.35
      braceWrap.add(stone)
    }
    const braceDrop = new THREE.Mesh(pear, gemMat)
    braceDrop.position.set(0, 0.14, 0.42)
    braceDrop.scale.setScalar(0.95)
    braceWrap.add(braceDrop)
    bracelet.group.add(braceWrap)
  }, [])

  const syncMaterialsAndSlots = useCallback(
    (
      slots: ParureSlotId[],
      nextGemId: string,
      nextMetalId: string,
      nextThemeId: string,
      animateDrop: boolean,
    ) => {
      const refs = sceneRefs.current
      if (!refs) return

      const gem = DISPLAY_GEMS.find((g) => g.id === nextGemId) ?? DISPLAY_GEMS[0]
      const metal = DISPLAY_METALS.find((m) => m.id === nextMetalId) ?? DISPLAY_METALS[0]
      const theme = DISPLAY_THEMES.find((t) => t.id === nextThemeId) ?? DISPLAY_THEMES[0]

      refs.gemMat.color.set(gem.gemColor)
      refs.metalMat.color.set(metal.colorHex)
      refs.trayRimMat.color.set(theme.trayRimHex)

      const newSuede = new THREE.CanvasTexture(createSuedeCanvas(theme.suedeHex))
      newSuede.colorSpace = THREE.SRGBColorSpace
      refs.suedeTex?.dispose()
      refs.suedeTex = newSuede
      refs.suedeMat.map = newSuede
      refs.suedeMat.needsUpdate = true

      const newMarble = new THREE.CanvasTexture(createMarbleTrayCanvas(theme))
      newMarble.colorSpace = THREE.SRGBColorSpace
      refs.marbleTex?.dispose()
      refs.marbleTex = newMarble
      refs.marbleTopMat.map = newMarble
      refs.marbleTopMat.needsUpdate = true

      const allSlots: ParureSlotId[] = ['necklace', 'earrings', 'ring', 'bracelet']
      allSlots.forEach((id) => {
        const st = refs.jewelryGroups[id]
        const wasVisible = st.group.visible
        const visible = slots.includes(id)
        st.group.visible = visible
        if (visible && !wasVisible && animateDrop && !reduce) {
          st.y = st.targetY + 0.85
          st.vy = 0
          st.group.position.y = st.y
        }
      })
    },
    [reduce],
  )

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.18

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 40)
    camera.position.set(0, 2.35, 5.45)
    camera.lookAt(0, 0.78, 0)

    const ambient = new THREE.AmbientLight('#FFF7EA', 0.95)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight('#FFF5E0', 2.4)
    keyLight.position.set(3.5, 6.2, 4.8)
    scene.add(keyLight)

    const warmFill = new THREE.PointLight('#F5C878', 1.8, 12)
    warmFill.position.set(-3.2, 2.4, 2.8)
    scene.add(warmFill)

    const jewelSpot = new THREE.PointLight('#FFFFFF', 2.4, 10)
    jewelSpot.position.set(0.3, 2.9, 3.2)
    scene.add(jewelSpot)

    const root = new THREE.Group()
    root.position.set(0, -0.05, 0)
    scene.add(root)

    const initialTheme = DISPLAY_THEMES[0]
    const initialGem = DISPLAY_GEMS[0]
    const initialMetal = DISPLAY_METALS[0]

    const suedeTex = new THREE.CanvasTexture(createSuedeCanvas(initialTheme.suedeHex))
    suedeTex.colorSpace = THREE.SRGBColorSpace
    const suedeMat = new THREE.MeshStandardMaterial({
      map: suedeTex,
      roughness: 0.88,
      metalness: 0.02,
    })

    const marbleTex = new THREE.CanvasTexture(createMarbleTrayCanvas(initialTheme))
    marbleTex.colorSpace = THREE.SRGBColorSpace
    const marbleTopMat = new THREE.MeshStandardMaterial({
      map: marbleTex,
      roughness: 0.24,
      metalness: 0.08,
    })

    const trayRimMat = new THREE.MeshStandardMaterial({
      color: initialTheme.trayRimHex,
      roughness: 0.22,
      metalness: 0.9,
    })

    const metalMat = new THREE.MeshStandardMaterial({
      color: initialMetal.colorHex,
      roughness: 0.2,
      metalness: 0.92,
    })

    const gemMat = new THREE.MeshPhysicalMaterial({
      color: initialGem.gemColor,
      roughness: 0.05,
      metalness: 0.08,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      ior: 2.4,
      reflectivity: 1,
    })

    const accentGemMat = new THREE.MeshPhysicalMaterial({
      color: '#F5F9FF',
      roughness: 0.05,
      metalness: 0.1,
      clearcoat: 1,
      ior: 2.4,
    })

    const standGeometries: THREE.BufferGeometry[] = []

    // 1. Round Marble & Gold-Rimmed Display Tray
    const trayMarbleGeo = new THREE.CylinderGeometry(2.02, 2.04, 0.09, 72)
    const trayTopDiscGeo = new THREE.CircleGeometry(2.01, 72)
    trayTopDiscGeo.rotateX(-Math.PI / 2)
    const trayRimGeo = new THREE.TorusGeometry(2.02, 0.045, 16, 96)
    trayRimGeo.rotateX(Math.PI / 2)
    const trayOuterBandGeo = new THREE.CylinderGeometry(2.06, 2.06, 0.12, 72, 1, true)
    standGeometries.push(trayMarbleGeo, trayTopDiscGeo, trayRimGeo, trayOuterBandGeo)

    const trayBaseMesh = new THREE.Mesh(trayMarbleGeo, marbleTopMat)
    const trayTopDisc = new THREE.Mesh(trayTopDiscGeo, marbleTopMat)
    trayTopDisc.position.y = 0.047
    const trayRim = new THREE.Mesh(trayRimGeo, trayRimMat)
    trayRim.position.y = 0.075
    const trayBand = new THREE.Mesh(trayOuterBandGeo, trayRimMat)
    trayBand.position.y = 0.02
    root.add(trayBaseMesh, trayTopDisc, trayRim, trayBand)

    // 2. Central Suede Necklace Bust
    const bustPoints = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.42, 0.0),
      new THREE.Vector2(0.38, 0.35),
      new THREE.Vector2(0.56, 0.72),
      new THREE.Vector2(0.86, 1.18),
      new THREE.Vector2(0.88, 1.38),
      new THREE.Vector2(0.44, 1.56),
      new THREE.Vector2(0.28, 1.72),
      new THREE.Vector2(0.26, 2.02),
      new THREE.Vector2(0.21, 2.09),
      new THREE.Vector2(0.0, 2.11),
    ]
    const bustGeo = new THREE.LatheGeometry(bustPoints, 48)
    bustGeo.scale(1.16, 1.0, 0.56)
    const bustFootGeo = new THREE.CylinderGeometry(0.48, 0.52, 0.08, 40)
    standGeometries.push(bustGeo, bustFootGeo)

    const bustGroup = new THREE.Group()
    bustGroup.position.set(0.08, 0.05, -0.24)
    const bustFoot = new THREE.Mesh(bustFootGeo, suedeMat)
    bustFoot.position.y = 0.04
    bustGroup.add(new THREE.Mesh(bustGeo, suedeMat), bustFoot)
    root.add(bustGroup)

    const necklaceGroup = new THREE.Group()
    bustGroup.add(necklaceGroup)

    // 3. Left T-Bar Earring Stand
    const earStandGroup = new THREE.Group()
    earStandGroup.position.set(-1.14, 0.05, 0.44)
    earStandGroup.rotation.y = 0.28

    const earBaseGeo = new THREE.CylinderGeometry(0.32, 0.34, 0.15, 36)
    const earPostGeo = new THREE.CylinderGeometry(0.024, 0.028, 0.94, 16)
    const earBarGeo = new THREE.CylinderGeometry(0.062, 0.062, 0.78, 24)
    earBarGeo.rotateZ(Math.PI / 2)
    const earCapGeo = new THREE.CylinderGeometry(0.066, 0.066, 0.025, 24)
    earCapGeo.rotateZ(Math.PI / 2)
    standGeometries.push(earBaseGeo, earPostGeo, earBarGeo, earCapGeo)

    const earBase = new THREE.Mesh(earBaseGeo, suedeMat)
    earBase.position.y = 0.075
    const earPost = new THREE.Mesh(earPostGeo, metalMat)
    earPost.position.y = 0.62
    const earBar = new THREE.Mesh(earBarGeo, suedeMat)
    earBar.position.y = 1.1
    const earCapL = new THREE.Mesh(earCapGeo, metalMat)
    earCapL.position.set(-0.4, 1.1, 0)
    const earCapR = new THREE.Mesh(earCapGeo, metalMat)
    earCapR.position.set(0.4, 1.1, 0)

    earStandGroup.add(earBase, earPost, earBar, earCapL, earCapR)
    root.add(earStandGroup)

    const earringsGroup = new THREE.Group()
    earStandGroup.add(earringsGroup)

    // 4. Front-Center Round Ring Pedestal
    const ringStandGroup = new THREE.Group()
    ringStandGroup.position.set(-0.24, 0.05, 1.04)

    const ringPedBaseGeo = new THREE.CylinderGeometry(0.28, 0.3, 0.24, 36)
    const ringPedDomeGeo = new THREE.SphereGeometry(0.28, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2)
    ringPedDomeGeo.scale(1, 0.25, 1)
    standGeometries.push(ringPedBaseGeo, ringPedDomeGeo)

    const ringPedBase = new THREE.Mesh(ringPedBaseGeo, suedeMat)
    ringPedBase.position.y = 0.12
    const ringPedDome = new THREE.Mesh(ringPedDomeGeo, suedeMat)
    ringPedDome.position.y = 0.24
    ringStandGroup.add(ringPedBase, ringPedDome)
    root.add(ringStandGroup)

    const ringGroup = new THREE.Group()
    ringStandGroup.add(ringGroup)

    // 5. Right Angled Suede Bracelet Pillow
    const pillowStandGroup = new THREE.Group()
    pillowStandGroup.position.set(0.96, 0.05, 0.68)
    pillowStandGroup.rotation.y = -0.4

    const pillowGeo = buildPillowGeo()
    standGeometries.push(pillowGeo)
    const pillowMesh = new THREE.Mesh(pillowGeo, suedeMat)
    pillowMesh.position.y = 0.16
    pillowMesh.rotation.x = 0.14
    pillowStandGroup.add(pillowMesh)
    root.add(pillowStandGroup)

    const braceletGroup = new THREE.Group()
    pillowStandGroup.add(braceletGroup)

    sceneRefs.current = {
      jewelryGroups: {
        necklace: { group: necklaceGroup, y: 0, vy: 0, targetY: 0 },
        earrings: { group: earringsGroup, y: 0, vy: 0, targetY: 0 },
        ring: { group: ringGroup, y: 0, vy: 0, targetY: 0 },
        bracelet: { group: braceletGroup, y: 0, vy: 0, targetY: 0 },
      },
      suedeMat,
      marbleTopMat,
      trayRimMat,
      metalMat,
      gemMat,
      accentGemMat,
      suedeTex,
      marbleTex,
    }

    buildOriginalDesignGeometry(products[0].gemForm)

    const resize = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (w === 0 || h === 0) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    window.addEventListener('resize', resize)

    const orbit = { dragging: false, lastX: 0, rotY: -0.06, targetRotY: -0.06, tiltX: 0.06 }
    const onPointerDown = (e: PointerEvent) => {
      orbit.dragging = true
      orbit.lastX = e.clientX
    }
    const onPointerMove = (e: PointerEvent) => {
      if (reduce) return
      if (orbit.dragging) {
        const dx = e.clientX - orbit.lastX
        orbit.lastX = e.clientX
        orbit.targetRotY += dx * 0.011
      } else {
        const rect = canvas.getBoundingClientRect()
        const nx = (e.clientX - rect.left) / Math.max(1, rect.width) - 0.5
        const ny = (e.clientY - rect.top) / Math.max(1, rect.height) - 0.5
        orbit.tiltX = 0.06 + ny * 0.1
        orbit.targetRotY = -0.06 + nx * 0.32
      }
    }
    const onPointerUp = () => {
      orbit.dragging = false
    }

    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerup', onPointerUp)

    let raf = 0
    let prev = performance.now()
    const animate = (now: number) => {
      const dt = Math.min(0.05, (now - prev) * 0.001)
      prev = now

      orbit.rotY += (orbit.targetRotY - orbit.rotY) * 0.09
      root.rotation.y = orbit.rotY
      root.rotation.x += (orbit.tiltX - root.rotation.x) * 0.09

      const refs = sceneRefs.current
      if (refs) {
        for (const st of Object.values(refs.jewelryGroups)) {
          if (st.y > st.targetY || Math.abs(st.vy) > 0.01) {
            st.vy -= 18 * dt
            st.y += st.vy * dt
            if (st.y <= st.targetY) {
              st.y = st.targetY
              if (Math.abs(st.vy) > 0.7) {
                st.vy = -st.vy * 0.24
              } else {
                st.vy = 0
              }
            }
            st.group.position.y = st.y
          }
        }
      }

      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }
    raf = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      canvas.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      standGeometries.forEach((g) => g.dispose())
      disposeChildren(necklaceGroup)
      disposeChildren(earringsGroup)
      disposeChildren(ringGroup)
      disposeChildren(braceletGroup)
      suedeMat.dispose()
      marbleTopMat.dispose()
      trayRimMat.dispose()
      metalMat.dispose()
      gemMat.dispose()
      accentGemMat.dispose()
      sceneRefs.current?.suedeTex?.dispose()
      sceneRefs.current?.marbleTex?.dispose()
      sceneRefs.current = null
      renderer.dispose()
    }
  }, [buildOriginalDesignGeometry, reduce])

  // Rebuild 3D geometry when original design changes
  useEffect(() => {
    buildOriginalDesignGeometry(activeDesign.gemForm)
  }, [activeDesign.gemForm, buildOriginalDesignGeometry])

  useEffect(() => {
    syncMaterialsAndSlots(selectedSlots, gemId, metalId, themeId, true)
  }, [selectedSlots, gemId, metalId, themeId, syncMaterialsAndSlots])

  const selectOriginalDesign = (product: Product) => {
    setDesignId(product.id)
    setGemId(product.defaultGemId)
    setMetalId(product.defaultMetalId)
  }

  const toggleSlot = (slotId: ParureSlotId) => {
    setSelectedSlots((prev) =>
      prev.includes(slotId) ? prev.filter((id) => id !== slotId) : [...prev, slotId],
    )
  }

  const resetAll = () => {
    setDesignId(products[0].id)
    setSelectedSlots(['necklace', 'earrings', 'ring', 'bracelet'])
    setGemId(products[0].defaultGemId)
    setMetalId(products[0].defaultMetalId)
    setThemeId(DISPLAY_THEMES[0].id)
  }

  const totalPrice =
    selectedSlots.length === 0
      ? 0
      : Math.round(
          activeDesign.price *
            selectedSlots.reduce(
              (sum, id) => sum + (PARURE_SLOTS.find((s) => s.id === id)?.weightFactor ?? 0),
              0,
            ),
        ) +
        activeGem.priceDelta +
        activeMetal.priceDelta

  return (
    <section
      id="atelier-builder"
      aria-labelledby="builder-title"
      className="mx-auto max-w-[1440px] px-6 py-28 md:px-12 md:py-36"
    >
      <div className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="micro" style={{ color: activeProduct.accentHex }}>
            Bespoke Atelier · 4-Stand Showcase
          </p>
          <h2 id="builder-title" className="mt-4 font-display text-5xl md:text-7xl">
            Compose Your <em className="font-light italic">Parure Display</em>
          </h2>
        </div>
        <p className="max-w-sm text-sm leading-relaxed text-pearl/75">
          Choose any of our six original Maison Lumière creations on the 4-stand boutique
          display—necklace bust, T-bar earrings, ring pedestal, and bracelet pillow—or customize
          stones, metals, and theme.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        {/* Left: Live 3D 4-Stand Boutique Display / Original Photo Switcher */}
        <div className="relative flex min-h-[520px] flex-col justify-between overflow-hidden rounded-[28px] border border-white/15 bg-black/35 p-6 lg:col-span-6 lg:min-h-[700px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 transition-opacity duration-700"
            style={{
              background: `radial-gradient(circle at 22% 24%, ${activeTheme.backdropGlowHex}33 0%, transparent 45%), radial-gradient(circle at 82% 28%, ${activeTheme.backdropGlowHex}28 0%, transparent 42%), radial-gradient(circle at 50% 62%, ${activeTheme.backdropGlowHex}18 0%, transparent 55%)`,
            }}
          />

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex rounded-full border border-white/15 bg-black/40 p-1">
              <button
                type="button"
                onClick={() => setViewMode('3d')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 micro transition-colors ${
                  viewMode === '3d' ? 'bg-white/15 text-pearl' : 'text-pearl/60 hover:text-pearl'
                }`}
              >
                <Cube weight="thin" size={14} />
                <span>3D Boutique</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('boutique')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 micro transition-colors ${
                  viewMode === 'boutique'
                    ? 'bg-white/15 text-pearl'
                    : 'text-pearl/60 hover:text-pearl'
                }`}
              >
                <Sparkle weight="thin" size={14} />
                <span>Boutique Plate</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('photo')}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 micro transition-colors ${
                  viewMode === 'photo'
                    ? 'bg-white/15 text-pearl'
                    : 'text-pearl/60 hover:text-pearl'
                }`}
              >
                <Eye weight="thin" size={14} />
                <span>Original Photo</span>
              </button>
            </div>

            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/30 px-4 py-1.5 micro text-pearl/80 transition-colors hover:border-white/40"
            >
              <ArrowCounterClockwise weight="thin" size={14} />
              Reset
            </button>
          </div>

          <canvas
            ref={canvasRef}
            aria-label="Interactive 3D Maison Lumière 4-stand parure display tray. Drag to inspect."
            className={`absolute inset-0 h-full w-full cursor-grab transition-opacity duration-500 active:cursor-grabbing ${
              viewMode === '3d' ? 'opacity-100' : 'pointer-events-none opacity-0'
            }`}
          />

          {viewMode !== '3d' && (
            <div className="relative z-10 my-auto flex flex-col items-center py-6">
              <div
                className={`${
                  viewMode === 'boutique' ? 'aspect-[3/4] max-w-[380px]' : 'aspect-[4/3] max-w-[480px]'
                } w-full overflow-hidden rounded-2xl border border-white/15 bg-black/50`}
              >
                <img
                  src={viewMode === 'boutique' ? '/images/boutique-display.jpg' : activeDesign.image}
                  alt={
                    viewMode === 'boutique'
                      ? 'Maison Lumière 4-stand boutique display tray'
                      : activeDesign.name
                  }
                  className="h-full w-full object-cover"
                />
              </div>
              <p className="micro mt-4 text-pearl/75">
                {viewMode === 'boutique'
                  ? 'Paris Salon · 4-Stand Marble & Suede Vitrine'
                  : `${activeDesign.name} · ${activeDesign.carat} · ${activeDesign.metal}`}
              </p>
            </div>
          )}

          <div className="relative z-10 mt-auto flex flex-wrap items-center justify-between gap-4 pt-6">
            <div className="flex flex-wrap gap-2">
              {PARURE_SLOTS.map((slot) => {
                const active = selectedSlots.includes(slot.id)
                return (
                  <button
                    key={slot.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleSlot(slot.id)}
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs backdrop-blur-sm transition-colors ${
                      active
                        ? 'border-white/50 bg-black/55 text-pearl'
                        : 'border-white/15 bg-black/25 text-pearl/50 hover:border-white/35'
                    }`}
                  >
                    {active && <Check weight="bold" size={10} />}
                    <span>{slot.standLabel}</span>
                  </button>
                )
              })}
            </div>
            <span className="micro text-pearl/65">
              {viewMode === '3d' ? 'Drag to orbit · WebGL' : 'Archival Atelier Plate'}
            </span>
          </div>
        </div>

        {/* Right: Interactive Original Design + Gemstone + Metal + Theme Controls */}
        <div className="flex flex-col justify-between gap-7 lg:col-span-6">
          {/* 1. Original Maison Lumière Creations */}
          <div>
            <h3 className="mb-3 font-display text-3xl font-light">
              1. Original Maison Creations
            </h3>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {products.map((p) => {
                const selected = p.id === designId
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => selectOriginalDesign(p)}
                    className={`flex items-center gap-3 rounded-2xl border p-2.5 text-left transition-all ${
                      selected
                        ? 'border-white/60 bg-white/12 text-pearl'
                        : 'border-white/12 bg-white/[0.02] text-pearl/75 hover:border-white/35'
                    }`}
                  >
                    <img
                      src={p.image}
                      alt=""
                      className="h-12 w-12 shrink-0 rounded-xl border border-white/15 object-cover"
                    />
                    <div className="min-w-0">
                      <p className="truncate font-display text-lg leading-tight text-pearl">
                        {p.name}
                      </p>
                      <p className="truncate text-[11px] text-pearl/60">{p.subtitle}</p>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 2. Gemstone Override */}
          <div>
            <h3 className="mb-3 font-display text-2xl font-light">2. Gemstone Palette</h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {DISPLAY_GEMS.map((gem) => {
                const selected = gem.id === gemId
                return (
                  <button
                    key={gem.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setGemId(gem.id)}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-xs transition-all ${
                      selected
                        ? 'border-white/60 bg-white/12 text-pearl'
                        : 'border-white/12 bg-white/[0.02] text-pearl/75 hover:border-white/35'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                      style={{ backgroundColor: gem.gemColor }}
                    />
                    <span className="truncate">{gem.name}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 3. Metal & 4. Display Theme */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div>
              <h3 className="mb-2.5 font-display text-2xl font-light">3. Precious Metal</h3>
              <div className="space-y-2">
                {DISPLAY_METALS.map((m) => {
                  const selected = m.id === metalId
                  return (
                    <button
                      key={m.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setMetalId(m.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2 text-left text-sm transition-all ${
                        selected
                          ? 'border-white/55 bg-white/10 text-pearl'
                          : 'border-white/12 bg-white/[0.02] text-pearl/75 hover:border-white/35'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                        style={{ backgroundColor: m.colorHex }}
                      />
                      <span>{m.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            <div>
              <h3 className="mb-2.5 font-display text-2xl font-light">4. Boutique Theme</h3>
              <div className="space-y-2">
                {DISPLAY_THEMES.map((t) => {
                  const selected = t.id === themeId
                  return (
                    <button
                      key={t.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setThemeId(t.id)}
                      className={`flex w-full items-center gap-3 rounded-xl border px-3.5 py-2 text-left text-sm transition-all ${
                        selected
                          ? 'border-white/55 bg-white/10 text-pearl'
                          : 'border-white/12 bg-white/[0.02] text-pearl/75 hover:border-white/35'
                      }`}
                    >
                      <span
                        className="h-3.5 w-3.5 shrink-0 rounded-full border border-white/30"
                        style={{ backgroundColor: t.suedeHex }}
                      />
                      <span className="truncate">{t.name}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="flex flex-col justify-between gap-6 border-t border-white/15 pt-6 sm:flex-row sm:items-center">
            <div>
              <p className="micro text-pearl/60">
                {activeDesign.name} · {activeGem.name} · {activeMetal.name}
              </p>
              <p className="mt-1 font-display text-4xl font-light text-pearl">
                {selectedSlots.length > 0 ? formatEUR(totalPrice) : '—'}
              </p>
            </div>
            <button
              type="button"
              disabled={selectedSlots.length === 0}
              onClick={() => onAddParure(designId, selectedSlots, gemId, metalId, themeId)}
              className="inline-flex items-center justify-center gap-3 rounded-full px-8 py-4 micro text-obsidian transition-transform duration-300 hover:scale-[1.02] disabled:cursor-not-allowed disabled:opacity-45"
              style={{ backgroundColor: activeMetal.colorHex }}
            >
              <Sparkle weight="fill" size={14} />
              <span>Add Parure to Velvet Bag</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
