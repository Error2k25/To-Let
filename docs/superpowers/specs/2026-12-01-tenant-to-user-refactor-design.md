# Design: Tenant→User refactor, demo-data removal, caretaker removal, multi-image upload

## Intent & Why

The user wants four changes to the To-Let full-stack rental platform:

1. **Frontend label rename:** Display the word "Tenant" as "User" everywhere in the UI (frontend only — the backend `Tenant` Prisma model stays, because `User` already exists as the account-identity model). This is cosmetic/user-experience only.
2. **Remove demo data:** Strip all seed/demo data from every role (Platform Admin, Landlord/Owner, User) — primarily the Prisma `seed.ts` default users and any hard-coded sample data.
3. **Remove Caretaker entirely:** Delete the CARETAKER role, all caretaker pages/routes/features/functionality/dashboards from frontend and backend. Keep only Platform Admin, Landlord/Owner, and Tenant/User.
4. **Multi-image + YouTube for property submission:** Let Landlord/Owner upload multiple images (plus separate images) and a YouTube link when submitting a property. Currently `ListHomeForm` is client-side demo-only (localStorage), and the backend `Building` model has no image/YouTube fields.

## Goals

- Frontend never displays the word "Tenant" to users; shows "User" instead.
- No seeded demo users/properties remain in the seed file.
- No CARETAKER role, routes, pages, or references remain anywhere.
- Landlord/Owner can submit multiple property images + separate images + a YouTube link; backend stores and returns them.
- Build stays green: `next build`, backend `typecheck`, Prisma generate.

## Non-Goals

- Do NOT rename the backend `Tenant` Prisma model (it conflicts with the existing `User` model).
- Do NOT change the database schema beyond adding image/YouTube fields to `Building` (or a related image table).
- Do NOT remove real business functionality for Admin/Owner/User.

## Constraints

- Monorepo: `to-let/` (Next.js 16 frontend) + `to-let-backend/` (Fastify + Prisma).
- Auth: cookie-based `tolet_session` JWT, no refresh tokens (unchanged).
- Admin panel stays in same frontend at `/admin`.
- Must keep `CHANGELOG.md` updated; update docker after changes.
- Backend route docs (`USER_API.md`, `ADMIN_API.md`) must stay in sync.

## Files to change

### Task 1 — "Tenant" → "User" display labels (frontend only)

| File | Change |
|------|--------|
| `to-let/src/lib/i18n/dictionary.ts` | `nav.tenant` → "User", `nav.tenants` → "Users", `tenant.dashboard` → "User Dashboard", `tenant.payments` → "User Payments", `tenant.notifications` → "User Notifications"; BN equivalents |
| `to-let/src/lib/auth.ts` | Role labels/display text if any say "Tenant" |
| `to-let/src/app/tenant/**` | Page titles/headings: "Tenant Dashboard" → "User Dashboard", etc. |
| `to-let/src/app/owner/tenants/page.tsx` | "Register Tenant" → "Register User", "Resident Directory" → "User Directory", etc. |
| `to-let/src/app/admin/users/page.tsx` | Any "Tenant" labels |
| `to-let/src/components/ReceiptModal.tsx` | Any "Tenant" labels |
| `to-let/src/proxy.ts` | Role path labels if any say "Tenant" |

### Task 2 — Remove demo data

| File | Change |
|------|--------|
| `to-let-backend/prisma/seed.ts` | Remove default users (admin@tolet.com, landlord@tolet.com, caretaker@tolet.com, tenant@tolet.com) or mark as non-demo; keep roles/permissions structure but no sample accounts |
| `to-let/src/lib/data.ts` | This is curated showcase data (not "demo" in the seed sense) — leave unless user says otherwise |

### Task 3 — Remove Caretaker entirely

| File | Change |
|------|--------|
| `to-let-backend/prisma/seed.ts` | Remove CARETAKER role and its permissions |
| `to-let-backend/prisma/schema.prisma` | CARETAKER is just a role name (string), no model change needed |
| `to-let-backend/src/modules/tenant/tenant.service.ts` | Remove caretaker-permission references if any |
| `to-let-backend/src/modules/*` | Remove any caretaker-specific permission grants |
| `to-let-backend/ADMIN_API.md` / `USER_API.md` | Remove caretaker endpoint references |
| `to-let/src/app/caretaker/**` | Delete entire `caretaker/` route folder (dashboard, buildings, maintenance, meters, notifications, rent, tenants, layout, page) |
| `to-let/src/app/owner/caretakers/page.tsx` | Delete (owner manages caretakers — feature removed) |
| `to-let/src/app/owner/layout.tsx` | Remove caretaker nav link |
| `to-let/src/app/admin/**` | Remove caretaker references |
| `to-let/src/lib/auth.ts` | Remove `CARETAKER` from `Role`/`ApiRole` types, `toApiRole`, `toDisplayRole`, `getRoleDashboard` |
| `to-let/src/lib/i18n/dictionary.ts` | Remove `nav.caretaker`, `nav.caretakers`, `caretaker.*` keys |
| `to-let/src/proxy.ts` | Remove `/caretaker` from protected routes and `ROLE_ALLOWED_ROLES` |
| `to-let/src/components/RoleSidebar.tsx` | Remove caretaker entry if present |

### Task 4 — Multi-image + YouTube for property submission

| File | Change |
|------|--------|
| `to-let-backend/prisma/schema.prisma` | Add `images` field (JSON/String array) and `youtubeUrl` to `Building` model, or create `BuildingImage` model |
| `to-let-backend/src/modules/listing/listing.schema.ts` | Add `images` (array) and `youtubeUrl` to `CreateListingBodySchema` and `PropertyListingSchema` |
| `to-let-backend/src/modules/listing/listing.service.ts` | Store images/youtubeUrl on create/update |
| `to-let-backend/src/modules/listing/listing.controller.ts` | Pass through new fields |
| `to-let-backend/src/modules/listing/listing.routes.ts` | Schema updated (multipart or JSON with image URLs) |
| `to-let/src/app/list-your-home/page.tsx` | Update description text |
| `to-let/src/components/ListHomeForm.tsx` | Add multiple file input, separate image input, YouTube link input |
| `to-let/src/app/owner/buildings/page.tsx` | Display images and YouTube link |
| `to-let-backend/USER_API.md` | Document new fields |

## Order of work

1. Task 3 (remove caretaker) first — reduces surface area for other tasks.
2. Task 1 (rename labels) — independent, frontend-only.
3. Task 2 (remove demo data) — seed.ts only.
4. Task 4 (multi-image + YouTube) — schema + backend + frontend.

## Decisions (from user)

| Question | Decision |
|----------|----------|
| Task 2 demo data | Keep the 4 default user accounts; remove demo data associated with them (no demo buildings/listings tied to seed users). |
| Task 4 images | Both: `images` as `String[]` (JSON) on `Building` for multiple image URLs, plus a separate `BuildingImage` table for individual image records (URL, isPrimary, etc.). Accept file uploads via multipart, store locally, serve statically. |
| Task 4 YouTube | Store `youtubeUrl` as `String?` on `Building`; frontend parses video ID and renders `youtube.com/embed/` iframe. |
| Task 4 ListHomeForm | POST to `/api/v1/listings` (real backend integration), multipart for file uploads. |

## Size

A project with a written design. Approved by user via answers above. Next step: plan via `superpowers:writing-plans`, then implement.

