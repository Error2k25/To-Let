Use Superpower / ECC / karpathy or any mcp / plugin / skills to perform this project job (Must use Context7 mcp for latest version of coding and Playwright mcp / dev tools for testing and debugging), But while planning must use superpower:brainstorming or ecc:planner for hardest planning, give you best in this project.

NOTE: Always maintain CHANGELOG.md file in the root folder of this project. And after this please update the docker for this project.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- Hard-rules -->

NOTE: Use the context7 mcp right now. You can now use it to perform this project job. Check this. And
The project name is changed from Bharakhata to To-Let.
And Note this hard note in the plan:
1. Ensure that api is correct
2. Admin panel should be in the same frontend, I mean I want like "/admin"
3. User mode: Normal mode
4. Authentication should be as it is, cookies based.

<!-- END:nextjs-agent-rules -->

# AGENTS.md — Architectural & Design System Instructions

## 0. Commands
| Task | Command |
|------|---------|
| Dev server | `npm run dev` (http://localhost:3000) |
| Production build (also type-checks) | `npm run build` |
| Lint | `npm run lint` |
| Logic self-check (filters, yield) | `npm run check` |

`next.config.ts` enables `cacheComponents` + `partialPrefetching`. Consequences:
- Dynamic route segments (`/homes/[slug]`) must export `generateStaticParams`.
- Any client component calling `useSearchParams()` must sit inside `<Suspense>`.

## 1. Project Identity & Scope
- **Product:** Modern House & Apartment Rental Platform ("Tolet") — public discovery & booking showcase.
- **Scope:** Public-facing pages plus demo login/registration. No backend APIs or database connections. All state (filters, saved wishlist, tour bookings, yield calculator) runs client-side with `localStorage` persistence where appropriate.
- **Stack:** Next.js (App Router, `src/` directory), TypeScript (strict), Tailwind CSS v4, Framer Motion, Lucide React, `next/font/google`.

## 2. Folder Conventions
Public pages plus login and registration. No user dashboards, owner dashboards or admin panels.
- Auth lives only in `src/lib/auth.ts` (device-only demo: salted SHA-256 in localStorage, demo SMS code shown on screen). Replace its function bodies with a real auth API before launch; pages use only `register` / `verifyCode` / `logIn` / `logOut` / `useAccount`.
- Post-login redirects go through `safeNext()` (same-site relative paths only).
```
src/
├── proxy.ts                    # Real 404 for unknown /homes & /neighborhoods slugs; MAINTENANCE_MODE=1 → 503 page
├── app/                        # Routes only. Server Components by default.
│   ├── layout.tsx              # Fonts, metadataBase, SiteHeader, footer nav
│   ├── template.tsx            # CSS page-enter transition
│   ├── page.tsx                # Home: hero sign, featured homes, neighborhoods, yield calculator
│   ├── explore/                # List / map workspace, pre-filtered by ?q=&type=&beds=
│   ├── homes/[slug]/           # Home detail (+ opengraph-image.tsx share card)
│   ├── neighborhoods/          # Index + [slug] guides
│   ├── list-your-home/         # Owner steps, request form, yield calculator (#calculator)
│   ├── saved/                  # Side-by-side comparison of saved homes (noindex)
│   ├── login/  register/       # AuthShell + LoginForm / RegisterForm (phone, password, 6-digit code)
│   ├── how-it-works/  about/  faq/  contact/
│   ├── terms/  privacy/        # LegalPage drafts: lawyer review before launch
│   ├── maintenance/            # Served with 503 by proxy when MAINTENANCE_MODE=1
│   ├── error.tsx  not-found.tsx
│   └── sitemap.ts  robots.ts  icon.tsx  opengraph-image.tsx
├── components/                 # One component per file, PascalCase filename = export name
└── lib/
    ├── data.ts                 # Homes + neighborhood guides (the only "database")
    ├── storage.ts              # localStorage hooks (saved, tours, form submissions)
    ├── validate.ts             # Form validators (BD mobile, email); covered by `npm run check`
    ├── fly.ts  og.tsx  site.ts # Save animation, share-image renderer, SITE_URL
```
- Data shape lives in `lib/data.ts`. Never fetch from a network API (except fonts in `lib/og.tsx` at build time).
- Env: `NEXT_PUBLIC_SITE_URL` (canonical domain for sitemap and share images), `MAINTENANCE_MODE=1`.
- Forms validate on submit, mark fields with `aria-invalid` / `aria-describedby`, and focus the first error.
- Dropdowns use `components/Select.tsx` (sign-styled listbox, keyboard + screen-reader ready), never a native `<select>`. Text inputs are 16px+ so iOS Safari does not zoom on focus.

## 3. Visual Direction: "The To-Let Sign"
Every Dhaka rental starts with a hand-painted **TO-LET / বাসা ভাড়া হবে** board hung on a gate. That sign is the brand's single signature element (`components/Sign.tsx`): the hero, price tags, map pins, the yield result and the detail-page price all use it. Everything around it stays quiet.
- **Photography first:** large photos with `rounded-[22px]`–`[28px]` corners. No card boxes, borders or soft grey shadows around listings.
- **Sign styling only:** the hard offset shadow (`shadow-[6px_6px_0_var(--ink)]`), 2–3px ink borders and slight rotation are reserved for sign-like elements and the search bar.
- **Compact spacing, tighter on phones:** `py-8 sm:py-16` between major sections; any large padding/margin gets a smaller unprefixed phone value and the full value at `sm:`. Card grids `gap-x-5 gap-y-6 sm:gap-y-8`; photo cards `aspect-[4/3]`. Section headings `clamp(1.9rem,4vw,3.5rem)`, hero `clamp(2.4rem,7vw,6.5rem)`. Content is left-aligned.
- **Full-width layout:** no page max-width containers (`max-w-7xl`, `max-w-[1360px]`, etc.). Sections span the viewport with `px-4 sm:px-8 xl:px-12`. Only text measures (`max-w-[NNch]`) and component sizes (drawer, modal, search bar, signs) may cap width.

## 4. Anti-Slop Guardrails (NEVER VIOLATE)
- **Type:** never Inter, Roboto, Arial, system fonts, or a serif display. No monospace for data. No tracked-out ALL-CAPS eyebrow labels above headings. Never accent a single word in a headline.
- **Color:** never cream/terracotta, purple/indigo gradients, neon accents, or pure `#000`/`#fff`. Use only the tokens below; no hard-coded hex in components (except `lib/fly.ts`, which builds DOM outside React).
- **Layout:** never generic 3-column icon-feature grids, fake star ratings or testimonials, `Lorem ipsum`, "A · B · C" meta strings, or decorative 01/02/03 numbering.
- **Images:** only `images.unsplash.com` URLs verified to return HTTP 200 (`curl -I`), rendered with `next/image`.

## 5. Typography & Color Tokens
Fonts load through `next/font/google` in `layout.tsx`; tokens live in `src/app/globals.css`.
- **Archivo** (variable, `wdth` axis) is the single family.
  - Display / sign lettering: `.type-sign` (62% width, weight 900, uppercase, 0.86 leading).
  - Body and UI: normal width, 400–700 weight.
  - All figures use tabular numerals.
- **Hind Siliguri** (`font-bangla`) is used only for Bangla text on signs.
- **Palette: "Monsoon Coral"** (coral and lagoon teal on monsoon-mist grey).

| Token | Hex | Tailwind | Use |
|---|---|---|---|
| `--mist` | `#EEF2F3` | `bg-bg` | Page background |
| `--surface` | `#E0E7E9` | `bg-surface` | Image placeholders, quiet panels, skeletons |
| `--ink` | `#102A2E` | `text-ink` | Text, sign borders and hard shadows, focus ring |
| `--muted` | `#52696D` | `text-muted` | Secondary text (5.2:1 on mist) |
| `--coral` | `#FF5A3C` | `text-accent` / `bg-accent` | CTAs, sign lettering, hearts, slider fill |
| `--coral-deep` | `#C2361C` | `text-accent-deep` | Small coral text: prices, counts, dates (5.3:1) |
| `--lagoon` | `#0F4C55` | `bg-lagoon` | Neighborhood band, footer |
| `--board` | `#FBFCFC` | `bg-board` | Sign faces, light text on dark |
| `--line` | `#D2DCDE` | `border-line` | Dividers, slider track |

**Contrast rules (WCAG AA):**
- Coral is only 3:1 against light backgrounds. Use it only for large display type (sign lettering), icons, fills and the logo; small coral text uses `text-accent-deep`.
- Coral buttons use **ink text** (`bg-accent text-ink`, 4.9:1) and invert to `hover:bg-ink hover:text-board`. Never put white text on coral.
- The focus ring is ink, switching to board inside `bg-lagoon`.

## 6. Motion Standards
Motion answers what the user does; the only unprompted moment is the hero sign dropping onto its nail on first load.
- **Signs swing:** flipping hero homes swings the sign in the flip direction; it wiggles on hover; the yield sign tips with the result (`tilt` spring); a booked tour slams down as a "Booked" stamp.
- **Saving:** `flyToList()` (`lib/fly.ts`) flies a heart from the button into the header's `[data-list-target]`; the header count pops (re-keyed `motion.span`).
- **Photos:** cards, hero and gallery switch with direction-aware slides; swipe (`onPanEnd`, `touchAction: pan-y`) on touch; card swipes swallow the trailing click so they never open the listing. Gallery expands into a full-screen viewer via shared `layoutId` (Esc / arrow keys).
- **Navigation:** `app/template.tsx` eases each page in with CSS only (never hide content behind JS). The header hides on scroll down and publishes `--header-h`; sticky bars use `top-[var(--header-h)]`.
- **Selection:** `layoutId` pills for categories, List/Map, drawer tabs and tour day/time chips.
- **Loading:** `.skeleton` shimmer for Suspense fallbacks.
- **Press:** every button/pill link scales to 0.96 on `:active` (global CSS, `scale` property).
- **Never:** scroll-reveal fade-ups on sections, autoplay carousels, hover zoom on every card.
- **Reduced motion:** `MotionConfig reducedMotion="user"`, a global CSS override, and `flyToList` skips itself.
- **Overlays:** drawers, modals and viewers render through `createPortal(…, document.body)`, because the header's `backdrop-blur` and sticky ancestors would trap `position: fixed`.

## 7. Next.js App Router & Code Conventions
- Server Components by default for pages/layouts; interactive state isolated into focused leaf components.
- Native `useSearchParams` wrapped in `<Suspense>` so `/` search pre-filters `/explore`. Query keys: `q` (text), `type` (category id), `beds` (min bedrooms).
- Responsive at `375px`, `768px`, `1440px`. No horizontal scroll at any width.
- Accessibility: every icon-only button has `aria-label`; modals/drawers close on `Escape` and trap nothing silently.
