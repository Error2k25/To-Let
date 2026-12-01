# To-Let Complete UI Redesign: Northline Atelier Architectural Aesthetic

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Transform the entire UI of the To-Let web application into the high-end, serene "Northline Atelier" architectural editorial aesthetic (Idea 1) across all public pages, discovery flows, and management portals while strictly preserving 100% of existing functionality, APIs, and business logic.

**Architecture:** Redefine the core design token system in Tailwind CSS v4 and Google Fonts (`globals.css`, `layout.tsx`) with warm limestone backgrounds, deep obsidian typography, refined hairlines, and soft ambient shadows. Redesign foundational components (`SiteHeader`, `SiteFooter`, `Sign`, `PropertyCard`, `Select`, `YieldCalculator`, `AuthShell`, `RoleSidebar`), and update all public and portal page layouts to reflect architectural clarity and editorial craft.

**Tech Stack:** Next.js 16.4.6 (App Router, Turbopack, Server Components), React 19, TypeScript (strict), Tailwind CSS 4, Framer Motion, Lucide React, Google Fonts (`Playfair_Display`, `Plus_Jakarta_Sans`, `Hind_Siliguri`).

**Spec:** `D:\Google_Antigravity_Generated_Websites\To-Let\DESIGN.md` and `D:\Google_Antigravity_Generated_Websites\To-Let\PRODUCT.md`

## Global Constraints

- Never change any backend API endpoint, route handler, or server communication contracts.
- Strictly preserve all client-side state: saved wishlist, filter params (`?q=&type=&beds=`), tour bookings, and yield calculations.
- Preserve all cookie-based authentication flows, role checking, and `/admin` panel routes.
- Replace cartoonish neobrutalism (thick 3px black borders, hard block shadows `6px 6px 0`, electric coral/lagoon) with warm limestone palette (`#FAF8F5`, `#FFFFFF`, `#191C19`, `#586058`), subtle hairlines (`#E6E1D8`), and soft ambient shadows.
- Maintain WCAG AA contrast ratios (body text ≥4.5:1, large display ≥3:1).
- Every interactive element must support keyboard navigation, ARIA attributes, and responsive mobile layouts.

## Review Focus

1. Mobile responsiveness down to 375px: ensure no horizontal overflow, readable font sizes (inputs ≥16px to prevent iOS zoom), and accessible touch targets.
2. Dropdown & filter interaction: `components/Select.tsx` and search filters must update URL query params and filter listings without layout shifts.
3. Wishlist & tour booking persistence: saving homes and booking tours must update `localStorage` and trigger header badges properly.
4. Form validation and error states: all contact, auth, and home listing forms must display clear, accessible error messages.
5. Role portal navigation: `/admin`, `/owner`, `/caretaker`, and `/tenant` must retain complete sidebar navigation, tables, and modal workflows.

---

### Task 1: Design System Foundation (Fonts, Colors & Tokens)

**Files:**
- Modify: `to-let/src/app/globals.css`
- Modify: `to-let/src/app/layout.tsx`

**Interfaces:**
- Consumes: Tailwind v4 inline theme config, Google Fonts API.
- Produces: CSS variables (`--canvas`, `--surface`, `--surface-subtle`, `--surface-dark`, `--ink`, `--ink-muted`, `--hairline`, `--accent-sage`, `--accent-terracotta`), Google Font variables (`--font-display`, `--font-sans`, `--font-bangla`).

- [ ] **Step 1: Update `layout.tsx` with Playfair Display and Plus Jakarta Sans**
  Import `Playfair_Display` for display serif headlines and `Plus_Jakarta_Sans` for modern architectural sans body, while keeping `Hind_Siliguri` for Bengali.
- [ ] **Step 2: Update `globals.css` with the Northline Atelier design tokens**
  Replace old Monsoon Coral and neobrutalist tokens with warm limestone palette, soft ambient shadows, and refined scrollbar/selection styling.
- [ ] **Step 3: Verify build passes with new tokens**
  Run: `npm run build` in `to-let`
  Expected: Compiled successfully with 0 errors.

---

### Task 2: Core Identity Components (Header, Footer & Architectural Plaque)

**Files:**
- Modify: `to-let/src/components/SiteHeader.tsx`
- Modify: `to-let/src/components/SiteFooter.tsx`
- Modify: `to-let/src/components/Sign.tsx`
- Modify: `to-let/src/components/HeroSign.tsx`

**Interfaces:**
- Consumes: Saved count from `useSaved()`, language switcher, auth session.
- Produces: Redesigned header with floating glass aesthetic, editorial footer with inquiry callout, and refined architectural plaques replacing cartoonish signs.

- [ ] **Step 1: Redesign `SiteHeader.tsx`**
  Implement high-end minimal floating header with uppercase tracked navigation (`EXPLORE`, `NEIGHBORHOODS`, `HOW IT WORKS`, `ABOUT`), heart counter with refined pill, and sleek CTA.
- [ ] **Step 2: Redesign `SiteFooter.tsx`**
  Implement architectural studio footer with dark obsidian background (`#191C19`), "Let's find something exceptional" inquiry section, studio locations, and clean links.
- [ ] **Step 3: Redesign `Sign.tsx` and `HeroSign.tsx`**
  Transform the Dhaka "Tolet" sign from cartoonish thick-bordered yellow signs into an exquisite architectural plaque with clean hairline framing and elegant typography.
- [ ] **Step 4: Verify build and components**
  Run: `npm run check && npm run build`
  Expected: PASS

---

### Task 3: Property Cards, Search Pill & Discovery Components

**Files:**
- Modify: `to-let/src/components/PropertyCard.tsx`
- Modify: `to-let/src/components/SearchPill.tsx`
- Modify: `to-let/src/components/Select.tsx`
- Modify: `to-let/src/components/TourModal.tsx`
- Modify: `to-let/src/components/YieldCalculator.tsx`

**Interfaces:**
- Consumes: `Home` data model from `src/lib/data.ts`, `saveHome()`, `bookTour()`.
- Produces: Luxury listing cards with smooth image scale, floating filter pill, custom select dropdown, booking modal, and yield calculation studio.

- [ ] **Step 1: Redesign `PropertyCard.tsx`**
  Photo-forward layout with subtle zoom on hover, sleek category/status badges, horizontal title & price row, and minimalist bed/bath/sqft icons.
- [ ] **Step 2: Redesign `SearchPill.tsx` and `Select.tsx`**
  Floating architectural search bar with location, type, and price filters, with custom listbox styling.
- [ ] **Step 3: Redesign `TourModal.tsx` and `YieldCalculator.tsx`**
  Transform the tour booking modal into a serene scheduling sheet, and the yield calculator into a luxury architectural investment calculator with smooth sliders and live ROI breakdown.
- [ ] **Step 4: Verify build and check logic**
  Run: `npm run check && npm run build`
  Expected: PASS

---

### Task 4: Landing Page (`/`) Complete Redesign

**Files:**
- Modify: `to-let/src/app/page.tsx`

**Interfaces:**
- Consumes: `HOMES`, `NEIGHBORHOODS`, `SiteHeader`, `SiteFooter`, `PropertyCard`, `YieldCalculator`.
- Produces: Award-winning homepage matching Idea 1 (Northline Atelier).

- [ ] **Step 1: Implement Northline Atelier Hero Section**
  Asymmetric split layout: left side with eyebrow line, display serif headline "Homes that elevate *living.*", narrative subtext, and floating search bar; right side with framed architectural photography.
- [ ] **Step 2: Implement Featured Residences & Studio Philosophy Sections**
  "FEATURED RESIDENCES" section with clean metadata and property cards; "We curate with clarity. We lease with care." architectural studio section with ambient interior photography.
- [ ] **Step 3: Implement Stats & Practice Grid**
  Oversized serif metrics (`145+` Curated Residences, `21` Verified Neighborhoods, `98%` Tenant Satisfaction, `0%` Hidden Fees) with hairline dividers.
- [ ] **Step 4: Implement Services / Curation Pillars & Neighborhood Showcase**
  Four minimalist architectural pillars with clean line icons, followed by curated Dhaka neighborhood previews.
- [ ] **Step 5: Verify build**
  Run: `npm run build`
  Expected: PASS

---

### Task 5: Explore & Property Detail Pages

**Files:**
- Modify: `to-let/src/app/explore/page.tsx`
- Modify: `to-let/src/components/ExploreWorkspace.tsx`
- Modify: `to-let/src/app/homes/[slug]/page.tsx`
- Modify: `to-let/src/components/PropertyGallery.tsx`

**Interfaces:**
- Consumes: `useSearchParams()`, `HOMES`, slug routing.
- Produces: Architectural list/map discovery workspace and magazine-level property detail pages with gallery and sticky booking summary.

- [ ] **Step 1: Redesign `ExploreWorkspace.tsx` and `/explore/page.tsx`**
  Clean architectural filter bar, refined grid/map toggle, listing counts, and responsive property grid with integrated map markers.
- [ ] **Step 2: Redesign `/homes/[slug]/page.tsx` and `PropertyGallery.tsx`**
  Editorial detail view with large architectural photography gallery, specifications grid, neighborhood walkthrough, and sticky tour booking card.
- [ ] **Step 3: Verify build**
  Run: `npm run build`
  Expected: PASS

---

### Task 6: Neighborhoods, Saved Wishlist & Owner Listing Pages

**Files:**
- Modify: `to-let/src/app/neighborhoods/page.tsx`
- Modify: `to-let/src/app/neighborhoods/[slug]/page.tsx`
- Modify: `to-let/src/components/NeighborhoodIndex.tsx`
- Modify: `to-let/src/app/saved/page.tsx`
- Modify: `to-let/src/components/SavedCompare.tsx`
- Modify: `to-let/src/app/list-your-home/page.tsx`
- Modify: `to-let/src/components/ListHomeForm.tsx`

**Interfaces:**
- Consumes: Neighborhood data, saved home comparison logic, list home submission handlers.
- Produces: Magazine-style neighborhood index & detail guides, side-by-side comparison matrix, and luxury owner listing submission flow.

- [ ] **Step 1: Redesign Neighborhood Index & Detail pages**
  Editorial guide layout with area highlights, safety ratings, transit connectivity, and curated properties.
- [ ] **Step 2: Redesign Saved Compare matrix**
  Clean side-by-side comparison table with sticky header cards, spec diff highlights, and tour booking actions.
- [ ] **Step 3: Redesign List Your Home flow**
  Step-by-step owner onboarding with clear instructions, financial return expectations, and refined form inputs.
- [ ] **Step 4: Verify build**
  Run: `npm run build`
  Expected: PASS

---

### Task 7: Information & Auth Pages

**Files:**
- Modify: `to-let/src/app/about/page.tsx`
- Modify: `to-let/src/app/contact/page.tsx`
- Modify: `to-let/src/components/ContactForm.tsx`
- Modify: `to-let/src/app/faq/page.tsx`
- Modify: `to-let/src/components/Faq.tsx`
- Modify: `to-let/src/app/how-it-works/page.tsx`
- Modify: `to-let/src/app/terms/page.tsx`
- Modify: `to-let/src/app/privacy/page.tsx`
- Modify: `to-let/src/components/AuthShell.tsx`
- Modify: `to-let/src/app/login/page.tsx`
- Modify: `to-let/src/app/register/page.tsx`
- Modify: `to-let/src/app/forgot-password/page.tsx`
- Modify: `to-let/src/components/LoginForm.tsx`
- Modify: `to-let/src/components/RegisterForm.tsx`

**Interfaces:**
- Consumes: Auth API endpoints (`/api/v1/auth/*`), FAQ accordion logic, contact submission.
- Produces: Editorial information pages and luxury centered auth shells.

- [ ] **Step 1: Redesign About, How It Works, FAQ, and Contact pages**
  Architectural layout with serene typography, clean accordion FAQ, and minimalist contact inquiry form.
- [ ] **Step 2: Redesign AuthShell, Login, Register, and Forgot Password flows**
  Refined centered auth container on warm stone backdrop with elegant inputs, clear validation states, and role hints.
- [ ] **Step 3: Verify build**
  Run: `npm run build`
  Expected: PASS

---

### Task 8: Management Portals (`/admin`, `/owner`, `/caretaker`, `/tenant`)

**Files:**
- Modify: `to-let/src/components/RoleSidebar.tsx`
- Modify: `to-let/src/components/admin/AdminSidebar.tsx`
- Modify: `to-let/src/app/admin/layout.tsx`
- Modify: `to-let/src/app/admin/dashboard/page.tsx`
- Modify: `to-let/src/app/admin/buildings/page.tsx`
- Modify: `to-let/src/app/admin/users/page.tsx`
- Modify: `to-let/src/app/admin/payments/page.tsx`
- Modify: `to-let/src/app/owner/layout.tsx`
- Modify: `to-let/src/app/owner/dashboard/page.tsx`
- Modify: `to-let/src/app/caretaker/layout.tsx`
- Modify: `to-let/src/app/caretaker/dashboard/page.tsx`
- Modify: `to-let/src/app/tenant/layout.tsx`
- Modify: `to-let/src/app/tenant/dashboard/page.tsx`

**Interfaces:**
- Consumes: Role-based navigation, backend management endpoints.
- Produces: Cohesive architectural dashboard system with sleek KPI cards, clean data tables, status badges, and action buttons.

- [ ] **Step 1: Redesign `RoleSidebar.tsx` and `AdminSidebar.tsx`**
  Architectural sidebar navigation with brand identity, active state indicator, and user profile switcher.
- [ ] **Step 2: Redesign Admin, Owner, Caretaker, and Tenant dashboard overviews**
  Clean KPI cards with subtle hairline borders, recent activity feeds, and quick action bars.
- [ ] **Step 3: Redesign table and data management views**
  Crisp tabular layouts, action modals, and status badges consistent with the Northline Atelier design language.
- [ ] **Step 4: Verify build**
  Run: `npm run build`
  Expected: PASS

---

### Task 9: Final Verification, CHANGELOG Update & Delivery

**Files:**
- Modify: `CHANGELOG.md`

- [ ] **Step 1: Run comprehensive build and logic self-checks**
  Run: `npm run check && npm run build`
  Expected: All checks pass, 0 type errors, static generation succeeds for all 99+ pages.
- [ ] **Step 2: Verify responsive design and interactive flows**
  Test key pages in browser / playwright to verify visual beauty, alignment, contrast, and animations.
- [ ] **Step 3: Update `CHANGELOG.md`**
  Document the complete UI redesign to the Northline Atelier architectural aesthetic with version increment.
