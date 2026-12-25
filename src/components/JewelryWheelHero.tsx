import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useReducedMotion } from 'motion/react'
import { ArrowDown, ArrowLeft, ArrowRight, MagnifyingGlassPlus, Plus } from '@phosphor-icons/react'
import { formatEUR, products, type Product } from '../data/catalog'
import { createPlinthBackCanvas } from '../lib/jewelTextures'

type Props = {
  ready: boolean
  activeIndex: number
  onActiveChange: (index: number) => void
  onSelectSlot: (index: number) => void
  onInspect: (product: Product) => void
  onAddPiece: (product: Product) => void
}

function buildScallopedShape(radius: number, scallops: number, amplitude: number): THREE.Shape {
  const shape = new THREE.Shape()
  const steps = scallops * 10
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2
    const r = radius + Math.sin(angle * scallops) * amplitude
    const x = Math.cos(angle) * r
    const y = Math.sin(angle) * r
    if (i === 0) shape.moveTo(x, y)
    else shape.lineTo(x, y)
  }
  shape.closePath()
  return shape
}

export default function JewelryWheelHero({
  ready,
  activeIndex,
  onActiveChange,
  onSelectSlot,
  onInspect,
  onAddPiece,
}: Props) {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const svgIconRef = useRef<SVGSVGElement>(null)
  const reduce = useReducedMotion()
  const activeIndexRef = useRef(activeIndex)

  useEffect(() => {
    activeIndexRef.current = activeIndex
  }, [activeIndex])

  // Keyboard arrow navigation when wheel is in view
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return
      const el = containerRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      if (rect.bottom < window.innerHeight * 0.3 || rect.top > window.innerHeight * 0.5) return

      if (e.key === 'ArrowRight') {
        e.preventDefault()
        onSelectSlot((activeIndexRef.current + 1) % products.length)
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        onSelectSlot((activeIndexRef.current - 1 + products.length) % products.length)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [onSelectSlot])

  // Three.js WebGL Scalloped Velvet Wheel + 6 Real 3D Framed Jewelry Vitrines + Flying Gemstones
  useEffect(() => {
    const canvas = canvasRef.current
    const container = containerRef.current
    if (!canvas || !container) return

    const renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 1.15

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60)
    camera.position.set(0, 1.4, 7.7)
    camera.lookAt(0, -0.02, 0)

    const ambient = new THREE.AmbientLight('#FAF8F5', 0.9)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight('#FFF7EA', 2.4)
    keyLight.position.set(4.5, 6.5, 5.5)
    scene.add(keyLight)

    const rimLight = new THREE.DirectionalLight(products[0].accentHex, 1.5)
    rimLight.position.set(-5.5, 3.0, -3.5)
    scene.add(rimLight)

    const frontSpot = new THREE.PointLight('#FFFFFF', 2.2, 12)
    frontSpot.position.set(0, 1.9, 4.5)
    scene.add(frontSpot)

    const stageGroup = new THREE.Group()
    stageGroup.position.set(0.45, -0.55, 0)
    stageGroup.rotation.x = 0.24
    scene.add(stageGroup)

    const wheelGroup = new THREE.Group()
    stageGroup.add(wheelGroup)

    // Extruded scalloped obsidian-velvet wheel disc
    const discShape = buildScallopedShape(3.32, 24, 0.14)
    const discGeo = new THREE.ExtrudeGeometry(discShape, {
      depth: 0.2,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.04,
      bevelSegments: 3,
      curveSegments: 2,
    })
    discGeo.rotateX(Math.PI / 2)
    discGeo.translate(0, 0.1, 0)

    const discMat = new THREE.MeshPhysicalMaterial({
      color: '#171419',
      roughness: 0.36,
      metalness: 0.24,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
    })
    wheelGroup.add(new THREE.Mesh(discGeo, discMat))

    const goldRingGeo = new THREE.TorusGeometry(3.04, 0.022, 12, 96)
    goldRingGeo.rotateX(Math.PI / 2)
    const goldRingMat = new THREE.MeshStandardMaterial({
      color: '#B5935B',
      roughness: 0.26,
      metalness: 0.88,
    })
    const goldRing = new THREE.Mesh(goldRingGeo, goldRingMat)
    goldRing.position.y = 0.15
    wheelGroup.add(goldRing)

    const innerRingGeo = new THREE.TorusGeometry(1.48, 0.014, 12, 72)
    innerRingGeo.rotateX(Math.PI / 2)
    const innerRing = new THREE.Mesh(innerRingGeo, goldRingMat)
    innerRing.position.y = 0.15
    wheelGroup.add(innerRing)

    const texturesToDispose: THREE.Texture[] = []
    const geometriesToDispose: THREE.BufferGeometry[] = [discGeo, goldRingGeo, innerRingGeo]
    const materialsToDispose: THREE.Material[] = [discMat, goldRingMat]

    // 3D Vitrine Frame Geometries for each of the 6 Jewelry Creations
    const plaqueFrameGeo = new THREE.BoxGeometry(1.16, 1.46, 0.09)
    const photoPlaneGeo = new THREE.PlaneGeometry(1.04, 1.34)
    const pedestalStemGeo = new THREE.CylinderGeometry(0.055, 0.095, 0.34, 24)
    const pedestalBaseGeo = new THREE.CylinderGeometry(0.32, 0.38, 0.08, 32)
    geometriesToDispose.push(plaqueFrameGeo, photoPlaneGeo, pedestalStemGeo, pedestalBaseGeo)

    const texLoader = new THREE.TextureLoader()
    const slotRadius = 2.42
    const spinGroups: THREE.Group[] = []

    products.forEach((product, i) => {
      const slotAngle = (i / products.length) * Math.PI * 2
      const slotGroup = new THREE.Group()
      slotGroup.position.set(
        Math.sin(slotAngle) * slotRadius,
        0.16,
        Math.cos(slotAngle) * slotRadius,
      )
      slotGroup.rotation.y = slotAngle
      wheelGroup.add(slotGroup)

      const spinGroup = new THREE.Group()
      slotGroup.add(spinGroup)
      spinGroups.push(spinGroup)

      const metalMat = new THREE.MeshStandardMaterial({
        color: product.accentHex,
        roughness: 0.24,
        metalness: 0.86,
      })

      const photoTex = texLoader.load(product.image)
      photoTex.colorSpace = THREE.SRGBColorSpace
      photoTex.anisotropy = 4
      texturesToDispose.push(photoTex)

      const backTex = new THREE.CanvasTexture(createPlinthBackCanvas(product))
      backTex.colorSpace = THREE.SRGBColorSpace
      backTex.anisotropy = 4
      texturesToDispose.push(backTex)

      const frontMat = new THREE.MeshStandardMaterial({
        map: photoTex,
        roughness: 0.35,
        metalness: 0.05,
      })
      const backMat = new THREE.MeshStandardMaterial({
        map: backTex,
        roughness: 0.32,
        metalness: 0.15,
      })
      materialsToDispose.push(metalMat, frontMat, backMat)

      // Pedestal base & stem
      const baseMesh = new THREE.Mesh(pedestalBaseGeo, metalMat)
      baseMesh.position.y = 0.04
      const stemMesh = new THREE.Mesh(pedestalStemGeo, metalMat)
      stemMesh.position.y = 0.22

      // Metallic bezel frame + front photo + engraved archival back
      const frameMesh = new THREE.Mesh(plaqueFrameGeo, metalMat)
      frameMesh.position.y = 1.02

      const frontPlane = new THREE.Mesh(photoPlaneGeo, frontMat)
      frontPlane.position.set(0, 1.02, 0.048)

      const backPlane = new THREE.Mesh(photoPlaneGeo, backMat)
      backPlane.position.set(0, 1.02, -0.048)
      backPlane.rotation.y = Math.PI

      spinGroup.add(baseMesh, stemMesh, frameMesh, frontPlane, backPlane)
    })

    // Flying 3D Gemstones & Gold Filigree Rings drifting past
    const gemGroup = new THREE.Group()
    scene.add(gemGroup)

    const diamondGeo = new THREE.OctahedronGeometry(0.11, 0)
    const marquiseGeo = new THREE.OctahedronGeometry(0.1, 0)
    marquiseGeo.scale(0.62, 1.45, 0.62)
    const cabochonGeo = new THREE.SphereGeometry(0.085, 16, 12)
    const ringGeo = new THREE.TorusGeometry(0.11, 0.018, 10, 28)
    geometriesToDispose.push(diamondGeo, marquiseGeo, cabochonGeo, ringGeo)

    const gemItems: Array<{
      mesh: THREE.Mesh
      baseX: number
      baseY: number
      speed: number
      phase: number
      productIndex: number
    }> = []

    const gemGeos = [diamondGeo, marquiseGeo, cabochonGeo, ringGeo]
    for (let i = 0; i < 36; i++) {
      const pIdx = i % products.length
      const p = products[pIdx]
      const isMetal = i % 4 === 3
      const mat = new THREE.MeshPhysicalMaterial({
        color: isMetal ? p.accentHex : p.gemColor,
        roughness: isMetal ? 0.22 : 0.08,
        metalness: isMetal ? 0.9 : 0.15,
        clearcoat: 0.9,
        ior: 2.2,
      })
      materialsToDispose.push(mat)
      const mesh = new THREE.Mesh(gemGeos[i % gemGeos.length], mat)
      const angle = (i / 36) * Math.PI * 2 * 2.4
      const radius = 2.45 + (i % 5) * 0.72
      const baseX = Math.cos(angle) * radius + 0.35
      const baseY = ((i * 0.37) % 1) * 5.2 - 2.6
      const baseZ = Math.sin(angle) * 2.2 - 0.6
      mesh.position.set(baseX, baseY, baseZ)
      gemGroup.add(mesh)
      gemItems.push({
        mesh,
        baseX,
        baseY,
        speed: 0.6 + (i % 4) * 0.22,
        phase: i * 0.65,
        productIndex: pIdx,
      })
    }

    const resize = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      if (w === 0 || h === 0) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      stageGroup.position.x = w < 768 ? 0 : 0.95
      stageGroup.position.y = w < 768 ? -0.35 : -0.62
      camera.position.z = w < 768 ? 9.6 : 7.7
    }
    resize()
    window.addEventListener('resize', resize)

    const pointer = { tx: 0, ty: 0, x: 0, y: 0 }
    const onPointerMove = (e: PointerEvent) => {
      if (reduce) return
      pointer.tx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2
      pointer.ty = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const c1 = new THREE.Color()
    const c2 = new THREE.Color()
    const a1 = new THREE.Color()
    const a2 = new THREE.Color()
    let targetSlot = 0
    let smoothSlot = 0
    let lastReportedIndex = -1

    const updateScrollTarget = () => {
      const rect = container.getBoundingClientRect()
      const scrollable = Math.max(1, rect.height - window.innerHeight)
      const norm = Math.max(0, Math.min(1, -rect.top / scrollable))
      targetSlot = norm * (products.length - 1)
    }
    updateScrollTarget()
    window.addEventListener('scroll', updateScrollTarget, { passive: true })

    let raf = 0
    const startTime = performance.now()
    const animate = (now: number) => {
      const t = (now - startTime) * 0.001
      const lerpFactor = reduce ? 1 : 0.085
      smoothSlot += (targetSlot - smoothSlot) * lerpFactor

      pointer.x += (pointer.tx - pointer.x) * 0.06
      pointer.y += (pointer.ty - pointer.y) * 0.06

      wheelGroup.rotation.y = -(smoothSlot / products.length) * Math.PI * 2

      const slotFrac = smoothSlot - Math.floor(smoothSlot)
      for (let i = 0; i < spinGroups.length; i++) {
        const dist = Math.abs(smoothSlot - i)
        const focus = Math.max(0, 1 - dist)
        spinGroups[i].rotation.y = smoothSlot * Math.PI * 2
        spinGroups[i].position.y = focus * 0.24 + (reduce ? 0 : Math.sin(t * 1.3 + i) * 0.025)
        const s = 0.9 + focus * 0.24
        spinGroups[i].scale.setScalar(s)
      }

      if (!reduce) {
        stageGroup.rotation.y = pointer.x * 0.14
        stageGroup.rotation.x = 0.24 + pointer.y * 0.06
      }

      for (const item of gemItems) {
        const scrollShift = smoothSlot * 1.35 * item.speed
        const wrappedY = ((((item.baseY + scrollShift + 3) % 6) + 6) % 6) - 3
        item.mesh.position.y = wrappedY + (reduce ? 0 : Math.sin(t * 1.1 + item.phase) * 0.12)
        item.mesh.position.x = item.baseX + (reduce ? 0 : pointer.x * 0.22 * item.speed)
        item.mesh.rotation.x = t * 0.55 + item.phase
        item.mesh.rotation.y = t * 0.72 + smoothSlot * 2.2
        const distToCurrent = Math.min(
          Math.abs(item.productIndex - smoothSlot),
          products.length - Math.abs(item.productIndex - smoothSlot),
        )
        const prominence = Math.max(0.45, 1.15 - distToCurrent * 0.18)
        item.mesh.scale.setScalar(prominence * (0.7 + (item.phase % 0.4)))
      }

      const i0 = Math.max(0, Math.min(products.length - 1, Math.floor(smoothSlot)))
      const i1 = Math.max(0, Math.min(products.length - 1, Math.ceil(smoothSlot)))
      const mix = i0 === i1 ? 0 : slotFrac

      c1.set(products[i0].bgHex)
      c2.set(products[i1].bgHex)
      c1.lerp(c2, mix)

      a1.set(products[i0].accentHex)
      a2.set(products[i1].accentHex)
      a1.lerp(a2, mix)

      document.documentElement.style.setProperty('--piece-bg', `#${c1.getHexString()}`)
      document.documentElement.style.setProperty('--piece-accent', `#${a1.getHexString()}`)
      rimLight.color.copy(a1)
      goldRingMat.color.copy(a1)

      const nearest = Math.round(smoothSlot)
      if (nearest !== lastReportedIndex && nearest >= 0 && nearest < products.length) {
        lastReportedIndex = nearest
        onActiveChange(nearest)
      }
      if (svgIconRef.current) {
        svgIconRef.current.style.transform = `rotate(${smoothSlot * 60}deg)`
      }

      renderer.render(scene, camera)
      raf = requestAnimationFrame(animate)
    }

    raf = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('scroll', updateScrollTarget)
      geometriesToDispose.forEach((g) => g.dispose())
      materialsToDispose.forEach((m) => m.dispose())
      texturesToDispose.forEach((tx) => tx.dispose())
      renderer.dispose()
    }
  }, [onActiveChange, reduce])

  const current = products[activeIndex] ?? products[0]

  return (
    <section
      ref={containerRef}
      id="wheel"
      aria-label="Six Haute Joaillerie parures spinning on a scalloped wheel"
      className="relative h-[440vh]"
    >
      <div className="sticky top-0 flex h-[100svh] min-h-[660px] flex-col justify-between overflow-hidden px-6 pt-24 pb-10 md:px-12">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        />

        {/* Top header bar readout */}
        <div className="relative z-10 mx-auto flex w-full max-w-[1440px] items-center justify-between pt-2">
          <div className="flex items-center gap-3">
            <span
              className="inline-block h-2 w-2 rounded-full transition-colors duration-500"
              style={{ backgroundColor: current.accentHex }}
            />
            <p className="micro text-pearl/80">
              {current.code} · {current.origin}
            </p>
          </div>

          <div className="hidden items-center gap-2 md:flex">
            <button
              type="button"
              onClick={() => onSelectSlot((activeIndex - 1 + products.length) % products.length)}
              aria-label="Previous jewelry creation"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/25 text-pearl transition-colors hover:border-white/40"
            >
              <ArrowLeft weight="thin" size={16} />
            </button>
            <button
              type="button"
              onClick={() => onSelectSlot((activeIndex + 1) % products.length)}
              aria-label="Next jewelry creation"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/25 text-pearl transition-colors hover:border-white/40"
            >
              <ArrowRight weight="thin" size={16} />
            </button>
          </div>
        </div>

        {/* Bottom Left Showcase Readout & Right Scalloped Dial */}
        <div
          className={`relative z-10 mx-auto grid w-full max-w-[1440px] items-end gap-8 transition-opacity duration-1000 md:grid-cols-12 ${
            ready || reduce ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <div className="md:col-span-6">
            <p className="micro mb-3" style={{ color: current.accentHex }}>
              {current.subtitle}
            </p>
            <h1 className="font-display text-[clamp(2.8rem,6.4vw,6rem)] font-light leading-[0.94] tracking-[-0.03em] text-pearl">
              {current.name}
            </h1>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-pearl/80 md:text-base">
              {current.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => onAddPiece(current)}
                className="inline-flex items-center gap-2.5 rounded-full px-6 py-3.5 micro text-obsidian transition-transform duration-300 hover:scale-[1.02]"
                style={{ backgroundColor: current.accentHex }}
              >
                <Plus weight="bold" size={14} />
                <span>Add · {formatEUR(current.price)}</span>
              </button>

              <button
                type="button"
                onClick={() => onInspect(current)}
                className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/35 px-6 py-3.5 micro text-pearl backdrop-blur-sm transition-colors hover:border-white/55"
              >
                <MagnifyingGlassPlus weight="thin" size={15} />
                <span>2.5× Loupe</span>
              </button>

              <a
                href="#atelier-builder"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-black/20 px-5 py-3.5 micro text-pearl/80 transition-colors hover:border-white/40 hover:text-pearl"
              >
                3D Atelier
                <ArrowDown weight="thin" size={14} />
              </a>
            </div>
          </div>

          <div className="flex flex-col items-start gap-4 md:col-span-6 md:items-end">
            <div
              role="tablist"
              aria-label="Select parure on wheel"
              className="flex flex-wrap gap-2"
            >
              {products.map((p, idx) => {
                const selected = idx === activeIndex
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    onClick={() => onSelectSlot(idx)}
                    className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-2 micro transition-all ${
                      selected
                        ? 'border-white/55 bg-white/12 text-pearl'
                        : 'border-white/12 bg-black/20 text-pearl/65 hover:border-white/30 hover:text-pearl'
                    }`}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ backgroundColor: p.accentHex }}
                    />
                    <span className="hidden sm:inline">{p.name.split(' ')[0]}</span>
                    <span className="sm:hidden">{p.code}</span>
                  </button>
                )
              })}
            </div>

            <div className="flex items-center gap-3 text-pearl/60">
              <svg
                ref={svgIconRef}
                aria-hidden="true"
                viewBox="0 0 28 28"
                className="h-5 w-5"
              >
                <path
                  d="M14 2 C16 2, 17 4.5, 19 4 C21 3.5, 22.5 5.5, 22 7.5 C21.5 9.5, 24 10.5, 25 12.5 C26 14.5, 24 16, 24 18 C24 20, 21.5 21, 20 22.5 C18.5 24, 16 24, 14 26 C12 24, 9.5 24, 8 22.5 C6.5 21, 4 20, 4 18 C4 16, 2 14.5, 3 12.5 C4 10.5, 6.5 9.5, 6 7.5 C5.5 5.5, 7 3.5, 9 4 C11 4.5, 12 2, 14 2 Z"
                  fill="none"
                  stroke={current.accentHex}
                  strokeWidth="1.4"
                />
              </svg>
              <span className="micro">Scroll or Arrow Keys · {activeIndex + 1} / 06</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
