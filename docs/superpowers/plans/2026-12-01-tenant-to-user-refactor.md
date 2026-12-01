# Tenant→User Refactor Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rename frontend "Tenant" labels to "User", remove demo data from seed accounts, remove the Caretaker role/features entirely, and add multi-image + YouTube upload to landlord property submission.

**Architecture:** Monorepo with Next.js 16 frontend (`to-let/`) and Fastify + Prisma backend (`to-let-backend/`). Changes are split into four independent task groups ordered to reduce surface area: caretaker removal first (deletes code), label rename second (cosmetic), demo-data cleanup third (seed only), then multi-image/YouTube (schema + backend + frontend). Each task ends with a green build.

**Tech Stack:** Next.js 16 (App Router, Turbopack), React 19, Tailwind CSS v4, Framer Motion; Fastify 5, TypeScript, Prisma ORM, PostgreSQL/MongoDB/Redis.

**Spec:** `docs/superpowers/specs/2026-12-01-tenant-to-user-refactor-design.md`

## Global Constraints

- Cookie-based `tolet_session` JWT auth unchanged; no refresh tokens.
- Admin panel stays in the same frontend at `/admin`.
- Backend `Tenant` Prisma model is NOT renamed (conflicts with existing `User` account model).
- Maintain root `CHANGELOG.md` after changes.
- Update `docker-compose.yml` after changes.
- Keep `USER_API.md` / `ADMIN_API.md` in sync with any endpoint change.
- Build must stay green: `next build` (frontend), `npm run typecheck` + `prisma generate` (backend).

## Review Focus

1. A route or component still links to `/caretaker/*` after deletion → broken links / 404.
2. `proxy.ts` still lists `/caretaker` in protected routes or `ROLE_ALLOWED_ROLES` → unauthorized access path.
3. `auth.ts` still exports `CARETAKER` in `Role`/`ApiRole` → type mismatch with backend.
4. A `Building` created without images/youtubeUrl → `null`/empty handled, no crash.
5. `ListHomeForm` POST to `/api/v1/listings` with multipart → backend accepts `images` and `youtubeUrl`.

---

### Task 1: Remove Caretaker role, routes, pages, and references

**Files:**
- Delete: `to-let/src/app/caretaker/` (entire folder: dashboard, buildings, maintenance, meters, notifications, rent, tenants, layout, page)
- Delete: `to-let/src/app/owner/caretakers/page.tsx`
- Modify: `to-let-backend/prisma/seed.ts` — remove CARETAKER role upsert and its permission bindings
- Modify: `to-let/src/lib/auth.ts` — remove `CARETAKER` from `Role`/`ApiRole` types, `toApiRole`, `toDisplayRole`, `getRoleDashboard`
- Modify: `to-let/src/lib/i18n/dictionary.ts` — remove `nav.caretaker`, `nav.caretakers`, `caretaker.*` keys (en + bn)
- Modify: `to-let/src/proxy.ts` — remove `/caretaker` from `PROTECTED_ROUTES` and `ROUTE_ALLOWED_ROLES`, remove caretaker entries from `ROLE_PATH_PREFIX`
- Modify: `to-let/src/app/owner/layout.tsx` — remove caretaker nav link
- Modify: `to-let-backend/ADMIN_API.md` / `USER_API.md` — remove caretaker endpoint references

**Interfaces:**
- Consumes: none (removal task)
- Produces: no remaining reference to "caretaker" (case-insensitive) in frontend or backend source

- [ ] **Step 1:** Grep for all `caretaker`/`Caretaker` references to confirm the full deletion list
  Run: `rg -i caretaker to-let/src to-let-backend/src to-let-backend/prisma` (exclude node_modules, dist, .next)
  Expected: list of every file/line referencing caretaker

- [ ] **Step 2:** Delete `to-let/src/app/caretaker/` folder and `to-let/src/app/owner/caretakers/page.tsx`
  Run: `rm -rf to-let/src/app/caretaker to-let/src/app/owner/caretakers/page.tsx`
  Expected: files removed, no error

- [ ] **Step 3:** Remove CARETAKER role and permissions from `to-let-backend/prisma/seed.ts`
  Modify: `to-let-backend/prisma/seed.ts` — delete caretakerRole upsert and caretakerPermNames block
  Expected: seed no longer references CARETAKER

- [ ] **Step 4:** Remove caretaker types/nav from `to-let/src/lib/auth.ts`
  Modify: `to-let/src/lib/auth.ts` — remove `CARETAKER` from `Role`/`ApiRole`, `toApiRole`, `toDisplayRole`, `getRoleDashboard`
  Expected: TypeScript compiles without caretaker references

- [ ] **Step 5:** Remove caretaker keys from `to-let/src/lib/i18n/dictionary.ts`
  Modify: `to-let/src/lib/i18n/dictionary.ts` — delete `nav.caretaker`, `nav.caretakers`, `caretaker.dashboard`, `caretaker.buildings`, `caretaker.rent` (en + bn)
  Expected: `t(lang, key)` never returns a caretaker string

- [ ] **Step 6:** Remove `/caretaker` from `to-let/src/proxy.ts`
  Modify: `to-let/src/proxy.ts` — delete `/caretaker` from `PROTECTED_ROUTES`, `ROUTE_ALLOWED_ROLES`, `ROLE_PATH_PREFIX`
  Expected: middleware no longer protects or redirects to caretaker

- [ ] **Step 7:** Remove caretaker nav link from `to-let/src/app/owner/layout.tsx`
  Modify: `to-let/src/app/owner/layout.tsx` — delete any caretaker sidebar/nav entry
  Expected: owner layout renders without caretaker link

- [ ] **Step 8:** Remove caretaker references from API docs
  Modify: `to-let-backend/ADMIN_API.md`, `to-let-backend/USER_API.md` — delete caretaker endpoint sections/mentions
  Expected: docs contain no caretaker endpoint

- [ ] **Step 9:** Verify no caretaker references remain
  Run: `rg -i caretaker to-let/src to-let-backend/src to-let-backend/prisma` (exclude node_modules, dist, .next)
  Expected: zero matches

- [ ] **Step 10:** Type-check frontend and backend
  Run: `cd to-let && npx tsc --noEmit` and `cd to-let-backend && npm run typecheck`
  Expected: both pass

- [ ] **Step 11:** Commit
  Run: `git add -A && git commit -m "refactor: remove caretaker role and all related features"`

---

### Task 2: Frontend label rename "Tenant" → "User"

**Files:**
- Modify: `to-let/src/lib/i18n/dictionary.ts` — `nav.tenant` → "User", `nav.tenants` → "Users", `tenant.dashboard` → "User Dashboard", `tenant.payments` → "User Payments", `tenant.notifications` → "User Notifications" (en + bn)
- Modify: `to-let/src/app/tenant/page.tsx` — heading "Tenant Dashboard" → "User Dashboard"
- Modify: `to-let/src/app/tenant/layout.tsx` — any "Tenant" labels
- Modify: `to-let/src/app/tenant/dashboard/page.tsx` — "Tenant Dashboard" → "User Dashboard"
- Modify: `to-let/src/app/tenant/bills/page.tsx` — any "Tenant" labels
- Modify: `to-let/src/app/tenant/payments/page.tsx` — any "Tenant" labels
- Modify: `to-let/src/app/tenant/maintenance/page.tsx` — any "Tenant" labels
- Modify: `to-let/src/app/tenant/disputes/page.tsx` — any "Tenant" labels
- Modify: `to-let/src/app/tenant/notifications/page.tsx` — any "Tenant" labels
- Modify: `to-let/src/app/tenant/profile/page.tsx` — any "Tenant" labels
- Modify: `to-let/src/app/owner/tenants/page.tsx` — "Register Tenant" → "Register User", "Resident Directory" → "User Directory", tenant → user labels throughout
- Modify: `to-let/src/app/admin/users/page.tsx` — any "Tenant" labels
- Modify: `to-let/src/components/ReceiptModal.tsx` — any "Tenant" labels
- Modify: `to-let/src/lib/auth.ts` — any display text saying "Tenant"

**Interfaces:**
- Consumes: none
- Produces: frontend UI never renders the word "Tenant" (only "User")

- [ ] **Step 1:** Grep all `Tenant`/`tenant` references in frontend source (excluding `app/tenant/` route paths which are URL paths, not labels)
  Run: `rg -i tenant to-let/src` (exclude node_modules, .next)
  Expected: catalog of label occurrences vs route-path occurrences

- [ ] **Step 2:** Update dictionary.ts labels (en + bn)
  Modify: `to-let/src/lib/i18n/dictionary.ts` — change the five keys
  Expected: `t("en", "nav.tenant") === "User"`, `t("en", "nav.tenants") === "Users"`, etc.

- [ ] **Step 3:** Update `app/tenant/` page headings and labels
  Modify: `to-let/src/app/tenant/page.tsx`, `dashboard/page.tsx`, `layout.tsx`, `bills/page.tsx`, `payments/page.tsx`, `maintenance/page.tsx`, `disputes/page.tsx`, `notifications/page.tsx`, `profile/page.tsx` — replace "Tenant" display text with "User"
  Expected: no "Tenant" display text in tenant pages (URL `/tenant/` paths remain)

- [ ] **Step 4:** Update `app/owner/tenants/page.tsx` labels
  Modify: `to-let/src/app/owner/tenants/page.tsx` — "Register Tenant" → "Register User", "Resident Directory" → "User Directory", "Manage your registered tenants" → "Manage your registered users", etc.
  Expected: owner tenants page shows "User" labels

- [ ] **Step 5:** Update `app/admin/users/page.tsx` and `ReceiptModal.tsx` labels
  Modify: both files — replace any "Tenant" display text with "User"
  Expected: no "Tenant" display text

- [ ] **Step 6:** Update `lib/auth.ts` display text if any
  Modify: `to-let/src/lib/auth.ts` — any label mentioning "Tenant"
  Expected: no "Tenant" label in auth.ts

- [ ] **Step 7:** Verify no "Tenant" display text remains (route paths allowed)
  Run: `rg -i "tenant" to-let/src/app to-let/src/components to-let/src/lib` — inspect each match to confirm it's a URL path, not a label
  Expected: all remaining "tenant" matches are route paths (`/tenant/`, `app/tenant/`), not user-facing labels

- [ ] **Step 8:** Type-check frontend
  Run: `cd to-let && npx tsc --noEmit`
  Expected: pass

- [ ] **Step 9:** Commit
  Run: `git add -A && git commit -m "refactor: rename Tenant labels to User in frontend"`

---

### Task 3: Remove Caretaker role (already done in Task 1) + remove all demo data from the 3 kept accounts

**Scope:** Task 1 already removes the CARETAKER role and its permissions from `seed.ts`. Task 3 now handles the demo data cleanup: remove all demo data records (demo buildings, listings, units, tenants, rent records, utility bills, payments, maintenance requests, disputes, etc.) associated with the 3 kept accounts, while keeping the 3 accounts themselves and their roles completely safe.

**3 accounts kept safe:**
- `admin@tolet.com` — Platform Admin (ADMIN role)
- `landlord@tolet.com` — Landlord / Owner (LANDLORD role)
- `tenant@tolet.com` — User / Tenant (TENANT role)

**Files:**
- Modify: `to-let-backend/prisma/seed.ts` — remove all demo data creation blocks after the 3 user upserts; keep the 3 account upserts, their role assignments, and the roles/permissions structure untouched

**Interfaces:**
- Consumes: seed.ts existing structure
- Produces: seed.ts with exactly 3 accounts (Admin, Landlord/Owner, Tenant/User), their roles intact, roles/permissions structure intact, and zero demo data records

- [ ] **Step 1:** Read seed.ts to inventory all demo data blocks and the 3 user account upserts
  Read: `to-let-backend/prisma/seed.ts`
  Expected: catalog of demo data inserts (buildings, units, tenants, rent records, etc.) vs the 3 account upserts

- [ ] **Step 2:** Remove all demo data creation blocks from seed.ts
  Modify: `to-let-backend/prisma/seed.ts` — delete every demo data insert that comes after the 3 user upserts; keep the 3 account upserts (admin, landlord, tenant) with their passwords, roles, and verification flags exactly as-is; keep all roles and permissions upserts intact
  Expected: seed creates only 3 accounts + roles/permissions — zero demo property/tenant/rent/utility data

- [ ] **Step 3:** Verify the 3 accounts and their roles are still present and unchanged
  Read: `to-let-backend/prisma/seed.ts` — confirm admin@tolet.com (ADMIN), landlord@tolet.com (LANDLORD), tenant@tolet.com (TENANT) all still present with same passwords and roleIds
  Expected: 3 accounts intact, roles unchanged

- [ ] **Step 4:** Verify no demo data references remain in seed.ts
  Run: `rg -i "building|unit|tenant|rentRecord|utilityBill|payment|maintenance|dispute" to-let-backend/prisma/seed.ts`
  Expected: only role/permission references remain; no demo data inserts

- [ ] **Step 5:** Verify seed.ts compiles and runs (prisma generate + typecheck)
  Run: `cd to-let-backend && npx prisma generate && npm run typecheck`
  Expected: pass

- [ ] **Step 6:** Commit
  Run: `git add -A && git commit -m "refactor: remove demo data from 3 seed accounts, keep roles safe"`

---

### Task 4: Multi-image + YouTube for property submission

**Files:**
- Modify: `to-let-backend/prisma/schema.prisma` — add `images String[] @default("[]")` and `youtubeUrl String?` to `Building` model; add `BuildingImage` model (id, buildingId, url, isPrimary, createdAt)
- Modify: `to-let-backend/src/modules/listing/listing.schema.ts` — add `images` (Type.Array(Type.String())) and `youtubeUrl` (Type.Optional(Type.String({ format: 'uri' }))) to `CreateListingBodySchema` and `PropertyListingSchema`
- Modify: `to-let-backend/src/modules/listing/listing.service.ts` — store images/youtubeUrl on create/update; handle BuildingImage records
- Modify: `to-let-backend/src/modules/listing/listing.controller.ts` — pass through new fields
- Modify: `to-let-backend/src/modules/listing/listing.routes.ts` — schema updated for multipart body
- Modify: `to-let/src/components/ListHomeForm.tsx` — add multiple image file input, separate image input, YouTube URL input; POST to `/api/v1/listings` with multipart FormData
- Modify: `to-let/src/app/owner/buildings/page.tsx` — display images (gallery) and YouTube embed
- Modify: `to-let-backend/USER_API.md` — document new fields

**Interfaces:**
- Consumes: `CreateListingBody` with `images: string[]`, `youtubeUrl?: string`
- Produces: `PropertyListingSchema` with `images: string[]`, `youtubeUrl?: string`, plus `BuildingImage[]`

- [ ] **Step 1:** Add image/YouTube fields to Prisma schema
  Modify: `to-let-backend/prisma/schema.prisma` — add `images String[] @default("[]")` and `youtubeUrl String?` to `Building`; add `BuildingImage` model
  Expected: schema valid

- [ ] **Step 2:** Regenerate Prisma client
  Run: `cd to-let-backend && npx prisma generate`
  Expected: `Building` and `BuildingImage` types available

- [ ] **Step 3:** Update listing TypeBox schemas
  Modify: `to-let-backend/src/modules/listing/listing.schema.ts` — add `images` and `youtubeUrl` to `CreateListingBodySchema` and `PropertyListingSchema`
  Expected: schemas validate new fields

- [ ] **Step 4:** Update listing service to store images/youtubeUrl
  Modify: `to-let-backend/src/modules/listing/listing.service.ts` — `createListing` and `updateListing` handle `images` and `youtubeUrl`, create `BuildingImage` records
  Expected: service persists new fields

- [ ] **Step 5:** Update listing controller and routes
  Modify: `to-let-backend/src/modules/listing/listing.controller.ts` — pass `images`/`youtubeUrl` through
  Modify: `to-let-backend/src/modules/listing/listing.routes.ts` — update schema reference, allow multipart
  Expected: route accepts new fields

- [ ] **Step 6:** Type-check backend
  Run: `cd to-let-backend && npm run typecheck`
  Expected: pass

- [ ] **Step 7:** Add image/YouTube inputs to ListHomeForm and POST to API
  Modify: `to-let/src/components/ListHomeForm.tsx` — add multiple file `<input>`, YouTube URL input, build `FormData`, POST to `/api/v1/listings`
  Expected: form submits images + YouTube link to backend

- [ ] **Step 8:** Display images and YouTube embed on owner buildings page
  Modify: `to-let/src/app/owner/buildings/page.tsx` — render image gallery + `youtube.com/embed/` iframe when `youtubeUrl` present
  Expected: owner buildings page shows images and embeds YouTube

- [ ] **Step 9:** Update USER_API.md
  Modify: `to-let-backend/USER_API.md` — document `images` and `youtubeUrl` fields on create/listing responses
  Expected: docs match implementation

- [ ] **Step 10:** Type-check frontend and full build
  Run: `cd to-let && npx tsc --noEmit && npm run build` and `cd to-let-backend && npm run typecheck`
  Expected: both pass

- [ ] **Step 11:** Update CHANGELOG.md and docker-compose.yml
  Modify: root `CHANGELOG.md` — record the four changes; `to-let-backend/docker-compose.yml` — any needed updates
  Expected: CHANGELOG and docker updated

- [ ] **Step 12:** Commit
  Run: `git add -A && git commit -m "feat: multi-image + YouTube for property submission"`

---

## Self-Review

1. **Spec coverage:** Task 1 (caretaker removal) covers design task 3; Task 2 (labels) covers design task 1; Task 3 (demo data) covers design task 2; Task 4 (multi-image/YouTube) covers design task 4. All four design tasks mapped.
2. **Step scan:** Each step is one action with a checkable result (grep, delete, modify, type-check, commit). No TBD lines.
3. **Type consistency:** `Building.images`/`youtubeUrl` flow from schema → service → controller → routes → frontend form → owner page. `CARETAKER` removed from `auth.ts` types, `proxy.ts`, `dictionary.ts`, and seed consistently.
4. **Review Focus:** Each of the 5 failure modes has a verification step (Step 9 of Task 1 for caretaker references; Steps 5-6 of Task 1 for proxy/auth; Step 7 of Task 2 for label sweep; Steps 1-2 and 6-7 of Task 4 for image/YouTube handling; Step 7 of Task 4 for POST integration).
5. **Proportion:** Plan is ~2x the spec length, appropriate for a 4-task cross-cutting refactor; code bodies are signatures only, tests are assertions only.

---

Plan complete and saved to `docs/superpowers/plans/2026-12-01-tenant-to-user-refactor.md`. Please review the plan. Does it capture what you want, and which execution approach should we use?

- **Subagent-driven** — A fresh subagent implements each task and a fresh reviewer checks it before the next starts, then a whole-branch review at the end. Most thorough; fresh context per task.
- **Native** — I implement every task myself in this session, then one fresh reviewer checks the whole branch. Fastest; no independent review until the end.

**I recommend Native** because the tasks are tightly coupled (shared files like `seed.ts`, `auth.ts`, `proxy.ts`), the interfaces are simple and well-defined in the plan, and the total step count is moderate (~35 steps). A shipped mistake here would be caught by the type-check/build steps at each task boundary.

Which approach should we use?
