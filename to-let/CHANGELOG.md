# Changelog

All notable changes to the **To-Let** frontend will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

---

## [Unreleased]

### Changed

- **Merged `/list-your-home` into `/owner/buildings`**: All listing-creation features (multi-image upload, featured cover photo, YouTube tour link, listing title/description/property type/bedrooms/bathrooms/rent) are now available on the `/owner/buildings` page. Owners create buildings with images and YouTube via multipart `POST /api/v1/buildings` from the owner portal. The `/list-your-home` page and `ListHomeForm` component have been deleted, and all references across the frontend (nav, header, account menu, register redirect, homepage, footer, sitemap, dictionary) now point to `/owner/buildings` or have been removed.
- **Footer removed from dashboard routes**: `SiteFooter` is no longer rendered on `/admin/*`, `/owner/*`, or `/user/*` pages. The root layout skips `SiteFooter` via `usePathname()` when the pathname starts with an admin/owner/user prefix, keeping the footer only on public marketing pages.
- **Removed Caretaker role**: Removed `CARETAKER` badge styling from the Admin Users panel (`src/app/admin/users/page.tsx`) and removed caretaker mentions from `src/proxy.ts`. Only Admin, Landlord/Owner, and Tenant/User roles remain.
- **Linked `/user/bills` to `/user/payments`**: Bills page now groups rent vs utility bills with source filter chips, and each "Pay Now" links to `/user/payments?bill=<id>&amount=<amount>&type=<rent|utility>` carrying the specific bill context. The payments page auto-opens the payment form and pre-fills the amount from the bill. Both pages split into server page + client component under `<Suspense>` to satisfy `useSearchParams` requirements.
- **Fixed client-side navigation between `/user/bills?source=` filter chips**: Replaced `<a href>` with Next.js `<Link>` so switching between All / Rent / Utilities no longer triggers full page refreshes.
- **Added profile photo upload for all roles**: Admin, Landlord/Owner, and Tenant/User can now upload a profile photo on `/user/profile`. Backend `PUT /api/v1/users/profile` accepts `multipart/form-data`, stores the photo as a base64 data URL in `User.profilePhoto` (new Prisma column), and returns it in the profile response. Frontend shows a photo preview and file picker on the profile page for all roles.

## [2.0.0] — 2026-12-01

### Changed — Northline Atelier Complete Architectural Redesign

Complete visual redesign of the entire To-Let platform frontend following
the **Northline Atelier** design language — a high-end architectural
editorial aesthetic inspired by luxury real-estate portfolios.

#### Design System

- **Typography**: Replaced Archivo with a three-font system:
  - `Playfair Display` (`font-display`) for editorial headlines and section titles.
  - `Plus Jakarta Sans` (`font-sans`) for modern architectural UI body text.
  - `Hind Siliguri` (`font-bangla`) for authentic Bengali script.
- **Color Palette**: Migrated from "Monsoon Coral" to warm limestone tones:
  - `#FAF8F5` warm limestone canvas backgrounds.
  - `#FFFFFF` card and panel surfaces.
  - `#191C19` obsidian primary text and contrast headers.
  - `#586058` muted stone secondary text.
  - `#889088` faint metadata eyebrow labels.
  - `#E6E1D8` architectural hairline borders and dividers.
  - `#4E6051` refined sage accent (success, resolved states).
  - `#A46944` terracotta accent (open, pending states).
  - `#C2361C` error/critical states.
- **Card System**: Replaced heavy `border-2 border-ink shadow-[4px_4px_0_var(--ink)]`
  with soft `rounded-2xl border border-[#E6E1D8] bg-white shadow-2xs` cards.
- **Buttons**: Obsidian primary (`bg-[#191C19] text-[#FAF8F5]`) with ghost secondary
  (`border border-[#E6E1D8] bg-white`), all pill-shaped `rounded-full`.
- **Labels**: Micro-typography eyebrows — `text-[10px] font-semibold tracking-[0.24em]
  uppercase text-[#889088]` — for section categorisation.
- **Status Pills**: Consistent `rounded-full border` badges with semantic colour coding.
- **Form Controls**: `rounded-xl border border-[#E6E1D8] bg-[#FAF8F5]` inputs with
  `focus:border-[#191C19] focus:bg-white` transitions.
- **Animation**: GSAP (`gsap` + `@gsap/react`) for buttery-smooth 120fps-feel animations.

#### Pages Restyled

- **Public Pages**: Homepage, Explore, Neighborhoods, Home Detail, List Your Home,
  About, Contact, FAQ, How It Works, Saved.
- **Authentication**: Login, Register shells and forms.
- **Admin Portal** (`/admin/*`): Dashboard, Buildings, Users, Payments, Reports,
  Settings, Support, Notifications.
- **Owner Portal** (`/owner/*`): Dashboard, Buildings, Users, Rent, Utilities,
  Reports, Maintenance.
- **Caretaker Portal** (`/caretaker/*`): Dashboard, Buildings, Users, Rent,
  Meters, Maintenance, Notifications.
- **User Portal** (`/user/*`): Dashboard, Bills, Payments, Maintenance,
  Disputes, Profile, Notifications.
- **Shared Components**: RoleSidebar, AuthShell, AccountMenu, ContactForm,
  ReceiptModal, SiteHeader, Footer.

#### Technical

- Installed `gsap` and `@gsap/react` for native animation support.
- Updated `globals.css` with Northline Atelier `@theme` tokens for Tailwind CSS v4.
- Updated `layout.tsx` with Playfair Display, Plus Jakarta Sans, and Hind Siliguri fonts.
- All role layouts (`admin`, `owner`, `caretaker`, `tenant`) restyled with
  limestone sidebar and obsidian navigation.

### Fixed

- Extra closing brace in `admin/users/page.tsx` causing build failure.
- Duplicate old code fragment in `owner/buildings/page.tsx` causing parse error.
- Missing `filtered` variable in `owner/maintenance/page.tsx` causing type error.

### Added

- **Multi-Image Upload + YouTube Link for Property Submission (`ListHomeForm.tsx`)**:
  - `POST` multipart `FormData` to `/api/v1/listings` with multiple `images` file parts, optional `singleImage` cover photo, and optional `youtubeUrl` text field.
  - YouTube link validated as a URL and submitted alongside the listing request.
- **Owner Buildings Page (`owner/buildings/page.tsx`)**:
  - Building interface extended with `images?: string[]` and `youtubeUrl?: string | null`.
  - Image gallery renders multiple property photos per building.
  - YouTube embed player renders virtual tour video per building (video ID extracted from URL).

### Changed

- **Tenant → User frontend label conversion**: All frontend-facing "Tenant" labels renamed to "User" across portal navigation, page titles, component names, directory structure (`/tenant/*` → `/user/*`, `/owner/tenants` → `/owner/users`), dictionary keys (`nav.tenant` → `nav.user`, `nav.tenants` → `nav.users`, `tenant.*` → `user.*`), and ReceiptModal receipt field (`tenantName` → `userName`). Backend API paths (`/api/v1/tenants`) and Prisma `Tenant` model preserved unchanged.

### Preserved

- 100% of all existing functionality, API contracts, mutations, queries, and role flows.
- Cookie-based authentication retained as-is.
- Admin panel at `/admin` on the same frontend.
- All responsive breakpoints and mobile layouts.
