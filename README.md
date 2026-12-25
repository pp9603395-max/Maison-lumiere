# Maison Lumière · Haute Joaillerie

An interactive 3D luxury jewellery storefront built for **Maison Lumière**, pairing haute joaillerie editorial storytelling with real-time WebGL product staging, scroll-driven colour transitions, and an interactive 4-stand bespoke parure configurator.

---

## Experience Highlights

- **Intro Curtain & Adaptive Header** (`IntroCurtain.tsx`, `Header.tsx`)
  - Session-scoped obsidian entrance curtain (`ml-intro-seen` in `sessionStorage`) before the hero reveal.
  - Scroll-aware header that transitions to frosted glass on scroll, tucks away cleanly when scrolling down past `260px`, and reappears on upward scroll.
- **3D Scalloped Jewellery Wheel & Flying Gemstones** (`JewelryWheelHero.tsx`)
  - Three.js WebGL 24-lobe scalloped turntable displaying six framed 3D jewellery vitrine plinths with archival photography on the front face and Canvas 2D serial plaques on the reverse.
  - Smooth **Lenis** scrolling (plus `ArrowLeft` / `ArrowRight` keyboard controls and clickable dial tabs) turns the scalloped wheel and spins each vitrine a full `360°` into focus while 36 faceted gemstones and gold rings drift through depth.
  - Continuous whole-page colour blending (`--piece-bg` and `--piece-accent`) adapts the atmosphere to each creation's metal and gemstone palette.
- **2.5× Jeweller's Loupe & Quick View** (`QuickView.tsx`, `Loupe.tsx`)
  - Accessible modal (`useModalFocus`) featuring a pointer-tracked `2.5×` optical loupe on mouse hover, gemological specifications, length/suite selection, and synchronized Motion exit animations.
- **Scroll-Scrubbed Atelier Manifesto** (`WordStatement.tsx`)
  - Word-by-word scroll-revealed statement over a pointer-reactive Canvas 2D diamond-dust field with live Metal, Carat, and Clarity readouts.
- **Interactive 4-Stand Parure Display Configurator** (`ParureBuilder.tsx`)
  - Real-time Three.js boutique showcase modeled around a gold-rimmed marble tray with four suede stands: central **Necklace Bust**, left **T-Bar Earring Stand**, front-center **Ring Pedestal**, and right **Bracelet Pillow**.
  - Switch between **3D Boutique** (drag to orbit), **Boutique Plate** (`/images/boutique-display.jpg`), and **Original Photo**, customize any of the six original designs, override gemstones and precious metals, toggle individual stands, or change the salon display theme (`Boutique Cream & Marble`, `Obsidian & Nero Marble`, `Blush Velvet & Travertine`, `Emerald Salon & Brass`).
- **Velvet Bag Drawer** (`VelvetBag.tsx`, `BagContext.tsx`)
  - Slide-over bag managing both catalog pieces and bespoke multi-stand parure commissions with quantity controls, dynamic subtotals in EUR, and private salon appointment confirmation.
- **Jewellery Chain Wordmark Footer** (`ChainFooter.tsx`, `MagneticButton.tsx`)
  - Paris, Geneva, and Mumbai salon directory, magnetic appointment CTA, and an interactive **SVG** linked metallic chain carrying the engraved `MAISON LUMIÈRE` nameplate that sways with pointer movement.

---

## Featured Haute Joaillerie Collection

| Code | Creation | Metal | Carat | Clarity | Price |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `N° 01` | **Noir Cascade Masterpiece** | Platinum 950 | 24.6 ct | VVS1–VS2 | €186,000 |
| `N° 02` | **Rosé Morganite Vine** | 18K Rose Gold | 6.20 ct | VS1 | €48,500 |
| `N° 03` | **The Diamond Cascade Suite** | Platinum 950 | 31.8 ct | VS1–VS2 | €412,000 |
| `N° 04` | **The Golden Aurora Suite** | 18K Yellow Gold | 12.4 ct | VS2 | €96,000 |
| `N° 05` | **Imperial Crimson Parure** | 18K Yellow Gold | 18.9 ct | VVS2 | €138,000 |
| `N° 06` | **Lumière Floral Gold Set** | 22K Yellow Gold | 3.10 ct | VVS1 | €64,200 |

---

## Project Structure

```text
maison-lumiere/
├── index.html
├── package.json
├── vite.config.ts
├── public/
│   └── images/
│       ├── masterpiece.jpg
│       ├── rose-pink.jpg
│       ├── cascade.jpg
│       ├── aurora.jpg
│       ├── crimson-set.jpg
│       ├── floral-gold.jpg
│       └── boutique-display.jpg
└── src/
    ├── main.tsx
    ├── App.tsx
    ├── index.css
    ├── context/
    │   └── BagContext.tsx
    ├── data/
    │   └── catalog.ts
    ├── hooks/
    │   └── useModalFocus.ts
    ├── lib/
    │   ├── jewelTextures.ts
    │   └── motion.ts
    └── components/
        ├── IntroCurtain.tsx
        ├── Header.tsx
        ├── JewelryWheelHero.tsx
        ├── WordStatement.tsx
        ├── ParureBuilder.tsx
        ├── QuickView.tsx
        ├── Loupe.tsx
        ├── VelvetBag.tsx
        ├── ChainFooter.tsx
        ├── MagneticButton.tsx
        └── Reveal.tsx
```

---

## Accessibility & Motion

- **Keyboard Navigation**: Focus trapping (`Tab` / `Shift+Tab`), `Escape` dismissal, and trigger focus restoration across `QuickView` and `VelvetBag`, plus `ArrowLeft` / `ArrowRight` wheel navigation.
- **Reduced Motion**: Respects `prefers-reduced-motion: reduce` in both CSS (`src/index.css`) and React (`useReducedMotion()`), disabling Lenis smooth-scroll interpolation, pointer parallax, and 3D drop animations when enabled.

---

## Tech Stack

- **Framework**: React 19, TypeScript, Vite 8
- **Styling**: Tailwind CSS 4 (`@tailwindcss/vite`)
- **3D, Graphics & Motion**: Three.js (WebGL), Canvas 2D, SVG, Lenis, Motion, Phosphor Icons

---

## Getting Started

```bash
npm install
npm run dev
```

*(On Windows PowerShell where script execution policies restrict `npm.ps1`, use `npm.cmd install` and `npm.cmd run dev`.)*

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the local Vite development server |
| `npm run build` | Run TypeScript type-checking (`tsc -b`) and build production assets into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run `oxlint` across `src/` |
