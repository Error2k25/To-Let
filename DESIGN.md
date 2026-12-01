# Design System: Northline Atelier

<!-- impeccable:design-schema 1 -->

## World: Architectural Sanctuary
The design language is inspired by **Northline Atelier** (Idea 1): an elevated, quiet, editorial aesthetic rooted in architecture, natural materials, and spatial serenity.

We replace the cartoonish neobrutalism (thick 3px black strokes, hard block shadows `6px 6px 0`, electric coral/lagoon accents) with a warm limestone palette, refined editorial serif display type, crisp hairline framing, balanced negative space, and smooth, understated interactions.

---

## Palette Tokens

| Token | Hex / CSS Value | Description / Usage |
|---|---|---|
| `--canvas` | `#FAF8F5` | Warm limestone / alabaster page background |
| `--surface` | `#FFFFFF` | Crisp card, modal, and panel background |
| `--surface-subtle` | `#F3EFEA` | Secondary container fill, input background, quiet tabs |
| `--surface-dark` | `#1A1D1A` | Dark contrast sections (inquiry banner, footer, active pills) |
| `--ink` | `#1A1D1A` | Primary typography, deep architectural charcoal |
| `--ink-muted` | `#5A625A` | Secondary text, descriptions, metadata (6.1:1 contrast) |
| `--ink-faint` | `#8C948C` | Captions, subtle timestamps, placeholders (4.5:1 contrast) |
| `--hairline` | `#E5E0D8` | Crisp structural borders and divider lines |
| `--hairline-dark` | `rgba(255, 255, 255, 0.12)` | Dark surface hairlines and borders |
| `--accent-sage` | `#4B5E4F` | Primary brand accent: architectural muted olive sage |
| `--accent-terracotta` | `#A66A46` | Warm earth accent: price tags, highlight badges |
| `--accent-ochre` | `#C89B58` | Warm gold highlight: rating stars, special badges |

---

## Typography

- **Display & Headings:** `font-serif` (Playfair Display / Cormorant Garamond style).
  - Editorial, high contrast, elegant letterforms.
  - Heading 1: `clamp(2.5rem, 5vw, 4.5rem)` with tracking `-0.02em` and tight line height (`leading-[1.1]`).
  - Italics used intentionally for emotional accent words (e.g., "Homes that elevate *living.*").
- **Body & Controls:** `font-sans` (Clean geometric modern sans, Plus Jakarta Sans style).
  - Highly legible, generous line height (`leading-relaxed` / `1.65`).
  - Font weights: Regular (400) for prose, Medium (500) for interactive elements, Semibold (600) for section titles.
- **Micro-labels & Category Eyebrows:**
  - `text-[11px] font-medium tracking-[0.2em] uppercase text-stone-500`.

---

## Surfaces & Geometry

- **Containers:** Crisp rectangular or softly chamfered architectural forms (`rounded-2xl` and `rounded-xl`).
- **Dividers:** Refined 1px hairlines (`border-b border-[#E5E0D8]`).
- **Elevation:**
  - Standard cards: `shadow-[0_4px_20px_rgba(26,29,26,0.04)]` with a 1px border `border border-[#E5E0D8]`.
  - Floating panels / Dropdowns / Drawers: `shadow-[0_20px_50px_rgba(26,29,26,0.08)]`.
- **Buttons & Pills:**
  - Primary: Deep obsidian charcoal (`bg-[#1A1D1A] text-[#FAF8F5] hover:bg-[#2A302A]`) with subtle arrow icon (`→` or `↗`).
  - Secondary: Crisp outlined (`border border-[#E5E0D8] bg-transparent text-[#1A1D1A] hover:bg-[#F3EFEA]`).
  - Accent: Muted sage (`bg-[#4B5E4F] text-white hover:bg-[#3D4D40]`).

---

## Motion & Transitions

- Gentle, physics-based transitions (`duration-300 ease-out`).
- Image hover: subtle lens zoom (`group-hover:scale-105 transition-transform duration-700 ease-out`).
- Clean modal fades and drawer slides.
- Reduced motion: respected across all components.
