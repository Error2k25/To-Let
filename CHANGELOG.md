# Changelog

All notable changes to the **To-Let (House & Apartment Rental Platform)** project are documented in this file with timestamp and semantic versions.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [Unreleased]

### Changed

- **Merged `/list-your-home` into `/owner/buildings`**: All listing-creation features (multi-image upload, featured cover photo, YouTube tour link, listing title/description/property type/bedrooms/bathrooms/rent) are now available on the `/owner/buildings` page. Owners create buildings with images and YouTube via multipart `POST /api/v1/buildings` from the owner portal. The `/list-your-home` page and `ListHomeForm` component have been deleted, and all references across the frontend (nav, header, account menu, register redirect, homepage, footer, sitemap, dictionary) now point to `/owner/buildings` or have been removed.
- **Footer removed from dashboard routes**: `SiteFooter` is no longer rendered on `/admin/*`, `/owner/*`, or `/user/*` pages. The root layout skips `SiteFooter` via `usePathname()` when the pathname starts with an admin/owner/user prefix, keeping the footer only on public marketing pages.
- **Removed Caretaker role**: Deleted the `CARETAKER` role from `RegisterBodySchema.role` (`to-let-backend/src/modules/auth/auth.schema.ts`), removed caretaker badge styling from the Admin Users panel (`to-let/src/app/admin/users/page.tsx`), removed caretaker mentions from `to-let/src/proxy.ts`, and added stale caretaker data cleanup to `to-let-backend/prisma/seed.ts` (deletes any existing CARETAKER role + its users on re-seed). Only Admin, Landlord/Owner, and Tenant/User roles remain.
- **Linked `/user/bills` to `/user/payments`**: Bills page now groups rent vs utility bills with source filter chips, and each "Pay Now" links to `/user/payments?bill=<id>&amount=<amount>&type=<rent|utility>` carrying the specific bill context. The payments page auto-opens the payment form and pre-fills the amount from the bill. Both pages split into server page + client component under `<Suspense>` to satisfy `useSearchParams` requirements.
- **Fixed client-side navigation between `/user/bills?source=` filter chips**: Replaced `<a href>` with Next.js `<Link>` so switching between All / Rent / Utilities no longer triggers full page refreshes.
- **Added profile photo upload for all roles**: Admin, Landlord/Owner, and Tenant/User can now upload a profile photo on `/user/profile`. Backend `PUT /api/v1/users/profile` accepts `multipart/form-data`, stores the photo as a base64 data URL in `User.profilePhoto` (new Prisma column), and returns it in the profile response. Frontend shows a photo preview and file picker on the profile page for all roles.
- **Fixed `415 Unsupported Media Type` on profile photo upload**: Removed the JSON `body` schema from the multipart `PUT /api/v1/users/profile` route in `to-let-backend/src/modules/user/user.routes.ts` (a declared JSON body schema caused Fastify to reject `multipart/form-data` requests). Rebuilt backend `dist/` and restarted the server. Verified end-to-end through the Next.js proxy — multipart uploads now reach the controller (401 auth check instead of 415). Supports `.png`, `.jpg`, `.jpeg`, `.webp`.
- **Made backend URL configurable**: Added `to-let/src/lib/backendUrl.ts` (`BACKEND_URL` env var, defaults to `http://localhost:3000`). Updated all 21 frontend `src/app/api/v1/*/route.ts` handlers, `next.config.ts` rewrites, and `src/proxy.ts` to use `BACKEND_URL` instead of hardcoded `http://localhost:3000`. Backend runs on port 3002 in this environment because Docker Desktop holds port 3000.

## [1.9.0] - 2026-12-02 00:00:00 +06:00

### Changed
- **Tenant → User frontend label conversion**: All frontend-facing "Tenant" labels renamed to "User" across portal navigation, page titles, component names, directory structure (`/tenant/*` → `/user/*`, `/owner/tenants` → `/owner/users`), dictionary keys (`nav.tenant` → `nav.user`, `nav.tenants` → `nav.users`, `tenant.*` → `user.*`), and ReceiptModal receipt field (`tenantName` → `userName`). Backend API paths (`/api/v1/tenants`) and Prisma `Tenant` model preserved unchanged per backend constraints.

## [1.8.0] - 2026-12-01 00:00:00 +06:00

### Added
- **Multi-Image Upload + YouTube Link for Property Listings (`/api/v1/listings`)**:
  - `POST /api/v1/listings` now accepts `multipart/form-data` with multiple `images` file parts and an optional `youtubeUrl` text field (Landlord/Owner only, `listing:create` permission).
  - Images stored as base64 data URLs in `Building.images String[]` and as separate `BuildingImage` records (url, isPrimary, createdAt).
  - `Building.youtubeUrl String?` added to Prisma schema; YouTube video ID extracted for embed playback (`youtube.com/embed/<videoId>`).
  - Frontend `ListHomeForm.tsx` posts multipart `FormData` to `/api/v1/listings` with multiple image files, optional cover photo, and YouTube link.
  - Owner buildings page (`/owner/buildings`) renders image gallery and YouTube embed per building.
  - Registered `@fastify/multipart` plugin in backend `app.ts` with file upload limits.
- **API Documentation (`to-let-backend/USER_API.md`)**:
  - Documented `images` and `youtubeUrl` fields on `POST /api/v1/listings` request and response, plus multipart upload and YouTube embed playback notes.

### Changed
- **Prisma Schema (`to-let-backend/prisma/schema.prisma`)**:
  - Added `Building.images String[] @default([])` and `Building.youtubeUrl String?`.
  - Added `BuildingImage` model with `id`, `buildingId`, `url`, `isPrimary`, `createdAt` and relation to `Building`.

### Deploy
- **Docker Image & Container Update**:
  - Rebuilt `to-let-backend` Docker container with `--no-cache` to include `@fastify/multipart` and updated Prisma schema.
  - Restarted backend service via Docker Compose.

---

## [1.7.0] - 2026-11-29 23:45:00 +06:00

### Fixed
- **Rent Bill Generation Foreign Key Constraint Failure (`P2003`)**:
  - Resolved unhandled error (`"An unexpected error occurred. Please try again later."`) captured in screenshot `Screenshot 2026-11-29 230651.png` when clicking "Generate Bill" on the Landlord Rent Management portal (`/owner/rent`).
  - Added multi-tier `resolveUnitId` in `to-let-backend/src/modules/rent/rent.service.ts`:
    - Checks for matching unit by CUID.
    - Checks for matching unit by `unitNumber` (case-insensitive, e.g. `"Unit 1A"`).
    - Checks for existing units owned by the landlord.
    - Automatically provisions a default building (`"{Landlord}'s Building"`), floor (`"1st Floor"`), and occupied unit (`"Unit 1A"`) under the landlord's account if none exist, eliminating database integrity errors after demo data wipes.
  - Added `resolveTenantId` in `to-let-backend/src/modules/rent/rent.service.ts`:
    - Reconciles active tenancies on the target unit.
    - Resolves tenant-role accounts (`tenant@tolet.com`) and automatically creates an active `Tenancy` so newly billed units are properly occupied.
- **Fastify Centralized Error Handling (`errorHandlerPlugin`)**:
  - Updated `to-let-backend/src/plugins/error-handler.ts` to map Prisma code `P2003` foreign key violations directly to HTTP 400 Bad Request with descriptive message detailing the missing referenced entity, preventing generic HTTP 500 crashes.

### Added
- **Schema-First Response Serialization**:
  - Added `unitNumber: Type.Optional(Type.Union([Type.String(), Type.Null()]))` and `tenantName: Type.Optional(Type.Union([Type.String(), Type.Null()]))` to `RentRecordSchema` in `to-let-backend/src/modules/rent/rent.schema.ts`.
  - Added Prisma relational joins (`unit`, `tenant`) across `createRentRecord`, `getRentRecord`, `listRentRecords`, and `updateRentRecord` in `RentService`.
- **Landlord Rent Management UI Polish (`src/app/owner/rent/page.tsx`)**:
  - Gracefully handled zero-unit states with dynamic input fallback (`e.g. Unit 1A or Flat 101`) and helper link to `/owner/buildings`.
  - Displayed human-readable unit numbers (`Unit 1A`) and tenant names (`Jane Doe`) on rent cards and digital receipts instead of raw CUIDs.
  - Invoked `loadUnits()` after successful bill creation to automatically populate unit selector dropdowns without needing a page refresh.
- **API Documentation (`to-let-backend/USER_API.md`)**:
  - Added full documentation for Rent Records & Billing Endpoints (`/api/v1/rent`) including `POST /api/v1/rent`, `GET /api/v1/rent`, `GET /api/v1/rent/:id`, `PUT/PATCH /api/v1/rent/:id`, and `DELETE /api/v1/rent/:id`.

### Deploy
- **Docker Image & Container Update**:
  - Rebuilt `to-let-backend` Docker container with `--no-cache` (`docker compose build --no-cache backend`).
  - Replaced and restarted running backend container (`tolet_backend`) via `docker compose up -d backend`.
  - Verified end-to-end functionality via live authenticated API requests: successfully created, listed, updated to `PAID`, generated digital receipt data, and deleted rent records.

---

## [1.6.0] - 2026-11-29 23:30:00 +06:00

### Changed
- **Database Demo Data Purge & Account Preservation**:
  - Fully purged all demo operational records from PostgreSQL while retaining system roles, permissions, and demo login accounts:
    - Preserved **Admin** (`admin@tolet.com`), **Landlord / Owner** (`landlord@tolet.com`), **Caretaker** (`caretaker@tolet.com`), and **Tenant** (`tenant@tolet.com`).
    - Removed all sample buildings, floors, units, tenants, tenancies, rent records, utility bills, meter readings, maintenance requests, and notifications.
  - Purged MongoDB `activity_logs` document collections and flushed all Redis cache keys (`FLUSHALL`).
- **Prisma Seed Configuration (`to-let-backend/prisma/seed.ts`)**:
  - Removed sample operational entity creation logic (sample buildings, units, leases, rent records, and utility bills) from the seed script.
  - Maintained core RBAC permission seeding, role declarations (`ADMIN`, `LANDLORD`, `CARETAKER`, `TENANT`), role-permission mapping, and demo account provisioning.

### Deploy
- **Docker Image & Container Update**:
  - Rebuilt `to-let-backend` Docker image from scratch (`--no-cache`) to compile the updated seed script into `dist/prisma/seed.js`.
  - Recreated and restarted the backend service container (`tolet_backend`) via Docker Compose.
  - Verified container startup logs, healthy service states across PostgreSQL, MongoDB, Redis, and backend API endpoints, and confirmed successful authentication with all demo credentials.

---

## [1.5.0] - 2026-11-29 22:45:00 +06:00

### Fixed
- **Fastify Empty JSON Body Parser (`FST_ERR_CTP_EMPTY_JSON_BODY`)**:
  - Registered custom content-type parser for `application/json` in `to-let-backend/src/app.ts` that safely returns `undefined` for empty or whitespace-only bodies instead of rejecting requests with HTTP 400.
  - Updated `to-let/src/lib/api.ts` to attach `Content-Type: application/json` only when `options.body != null` and `!(options.body instanceof FormData)`, preventing unnecessary `Content-Type` headers on DELETE, GET, and parameterless requests.
- **Landlord Building Creation & Validation**:
  - Relaxed `contactPhone` in `to-let-backend/src/modules/building/building.schema.ts` (`CreateBuildingSchema`) to accept empty strings and `null`.
  - Sanitized empty `contactPhone` strings to `null` in `BuildingService.createBuilding` and `BuildingService.updateBuilding`.
- **Building Deletion Policy & Relational Cascades**:
  - Replaced restrictive check in `BuildingService.deleteBuilding` that blocked deleting buildings with units. Replaced with `hasActiveTenancies` verification: allows cascade deletion of buildings with vacant units while protecting occupied units with active tenancies.
  - Added active tenancy protection to `UnitService.deleteUnit` preventing deletion of occupied units.
- **Tenant Account Linking & Date Serialization**:
  - Fixed `TenantService.createTenant` so it only links `userId` if a matching user account is found by phone, preventing landlord's user ID from incorrectly binding to tenant records.
  - Added ISO date string serialization and cache invalidation to `TenantService.updateTenant` and `TenantService.deleteTenant`.
- **Caretaker Role Registration**:
  - Added `'CARETAKER'` to `RegisterBodySchema.role` in `to-let-backend/src/modules/auth/auth.schema.ts`, enabling landlords to register caretaker staff.
- **HTTP Method Parity (PUT & PATCH)**:
  - Added both `PUT` and `PATCH` support across Fastify routes for Buildings (`/api/v1/buildings/:id`), Units (`/api/v1/units/:id`), Tenants (`/api/v1/tenants/:id`), Rent (`/api/v1/rent/:id`), and Utilities (`/api/v1/utilities/:id`).

### Added
- **Owner Portal Full CRUD UI Controls**:
  - **Buildings & Units Management (`/owner/buildings`)**:
    - Added Edit Building modal dialog with name, city, address, and contact phone fields (`PUT /api/v1/buildings/:id`).
    - Added Edit Unit modal dialog with unit number, category, monthly rent, square feet, and status fields (`PUT /api/v1/units/:id`).
    - Added Delete Unit button with confirmation prompt (`DELETE /api/v1/units/:id`).
    - Added unit status toggle action button (`VACANT` / `OCCUPIED` / `MAINTENANCE`).
  - **Tenants Management (`/owner/tenants`)**:
    - Added Edit Tenant modal dialog with full name, phone, NID, emergency contact, security deposit, and advance rent fields (`PATCH /api/v1/tenants/:id`).
    - Added Delete Tenant button with confirmation dialog (`DELETE /api/v1/tenants/:id`).
    - Enhanced Add Tenant form with emergency contact and advance rent inputs.
  - **Rent Records Management (`/owner/rent`)**:
    - Added Delete Rent Record button with confirmation prompt (`DELETE /api/v1/rent/:id`).
    - Retained Mark Paid toggle and digital receipt viewer.
  - **Utilities Management (`/owner/utilities`)**:
    - Added Delete Utility Bill button (`DELETE /api/v1/utilities/:id`).
    - Added Mark Paid / Mark Unpaid toggle button (`PUT /api/v1/utilities/:id`).

---

## [1.4.0] - 2026-11-28 23:50:00 +06:00

### Added
- **User Activation / Deactivation Endpoint**:
  - Implemented `PUT` and `PATCH` `/api/v1/admin/users/:id/status` in Fastify backend (`admin.routes.ts`, `admin.service.ts`).
  - Added automatic Redis dynamic RBAC cache invalidation (`user:perms:<userId>`) upon status update.
  - Added user status toggle action button and dynamic role badge display (Admin, Landlord, Caretaker, Tenant) in Admin Users panel (`src/app/admin/users/page.tsx`).
- **Owner Rent Bill Generator Modal**:
  - Added "Generate Rent Bill" modal in `src/app/owner/rent/page.tsx` with dynamic unit selection, billing month, amount, and due date.
  - Wired to `POST /api/v1/rent` with auto-resolution of active tenancy and tenant.

### Changed
- **Relational Resilience & Schema Validation**:
  - `to-let-backend/src/modules/payment/payment.service.ts`: Implemented `resolveTenantId` to auto-resolve or create `Tenant` record when frontend supplies `tenantId: "current"`, preventing foreign key constraint failure `payments_tenantId_fkey`.
  - `to-let-backend/src/modules/maintenance/maintenance.service.ts`: Added `resolveTenantId`, `resolveUnitId`, and `resolveAssignedTo` with foreign key verification. Standardized date serialization for `updatedAt` to satisfy Fastify response schemas.
  - `to-let-backend/src/modules/dispute/dispute.service.ts`: Added `resolveTenantId` and `resolveUtilityBillId` to auto-link disputes to valid database entities.
  - `to-let-backend/src/modules/rent/rent.service.ts`: Implemented idempotent monthly rent generation and auto-resolution of tenant IDs.
  - `to-let-backend/src/modules/utility/utility.service.ts`: Added fallback handling for `meterType`/`currentReading` and unit auto-resolution.

### Fixed
- **API Proxy Route Destinations in Frontend**:
  - Fixed `/api/v1/caretaker/meters/route.ts`: Dispatched to `http://localhost:3000/api/v1/utilities/meters` instead of 404 `/api/v1/meter_readings`.
  - Fixed `/api/v1/owner/buildings/[id]/route.ts`: Fixed string interpolation syntax error on `GET`, `PUT`, `DELETE`.
  - Fixed `/api/v1/caretaker/maintenance/route.ts` & `/api/v1/tenant/maintenance/route.ts`: Corrected destination from 404 `/maintenance_requests` to `/maintenance`.
  - Fixed `/api/v1/tenant/bills/route.ts`: Corrected destination from 404 `/rent_records` to `/rent`.
- **Admin Users Role Filtering & Response Schema**:
  - Fixed Prisma schema validation error (`where.role = { name: query.role }`) on `GET /api/v1/admin/users?role=CARETAKER`.
  - Added `role: Type.Optional(Type.String())` in `UserResponseSchema` to ensure user role string is returned in JSON serializer.
- **Frontend Prerender & Styling**:
  - Fixed Next.js 16.4.6 static prerendering issue caused by `new Date()` evaluated during component initialization in `src/app/owner/rent/page.tsx`.
  - Fixed Framer Motion tab count color styling in `src/components/SavedDrawer.tsx`.
  - Added `data-scroll-behavior="smooth"` attribute to root `<html>` tag in `src/app/layout.tsx`.
- **Database Seed Data**:
  - Granted caretaker permissions for payments and rent management.
  - Seeded tenant record for Alice Tenant (`sample-tenant-1`), active tenancy on `sample-unit-1`, occupied status, monthly rent record, and utility bill.

---

## [1.3.0] - 2026-11-28 17:30:00 +06:00

### Added
- **Backend Expense Module (`/api/v1/expenses`)**:
  - Implemented `expense.schema.ts`, `expense.service.ts`, `expense.controller.ts`, and `expense.routes.ts`.
  - Added financial summary aggregation endpoint `GET /api/v1/expenses/summary` computing total rent collected, utility collections, direct operational expenses, maintenance ticket costs, and net income.
  - Added CRUD endpoints for building expense tracking (`GET`, `POST`, `PUT`, `DELETE` at `/api/v1/expenses`).
- **Backend Notification & Announcement Module (`/api/v1/notifications`)**:
  - Implemented `notification.schema.ts`, `notification.service.ts`, `notification.controller.ts`, and `notification.routes.ts`.
  - Added broadcast notification capabilities (`role: ALL | LANDLORD | CARETAKER | TENANT`, `broadcast: true`).
  - Added notification consumption endpoints: `GET /api/v1/notifications`, `PATCH /api/v1/notifications/:id/read`, `POST /api/v1/notifications/read-all`.
  - Updated Payment service to automatically dispatch `PAYMENT_CONFIRMED` notifications to tenants upon payment receipt.
- **Digital Receipt Modal Component (`ReceiptModal.tsx`)**:
  - Reusable printable receipt modal with official Dhaka "TO-LET" sign styling, ink borders, QR/Barcode placeholders, BDT ৳ currency formatting, and `window.print()` trigger.
- **Frontend Portals & Role Interfaces**:
  - **Owner Finances & Reports (`/owner/reports`)**: Complete financial management with net income calculation, expense breakdown by category, building filter, and printable report export.
  - **Owner Maintenance Work Orders (`/owner/maintenance`)**: Maintenance ticket workflow management (Open -> In Progress -> Resolved/Rejected) and repair expense logging.
  - **Owner Caretaker Management (`/owner/caretakers`)**: Listing assigned caretakers and registering new building manager accounts.
  - **Caretaker Assigned Buildings (`/caretaker/buildings`)**: Unit occupancy tracking, vacant vs occupied unit breakdown, and building overview.
  - **Caretaker Rent & Receipts (`/caretaker/rent`)**: Rent collection ledger with Cash, bKash, and Nagad payment recording and instant digital receipt generation.
  - **Caretaker Notifications & Announcements (`/caretaker/notifications`)**: Live feed of owner announcements and building maintenance alerts.
  - **Tenant Notifications & Alerts (`/tenant/notifications`)**: Live notification center wired to backend for rent reminders, utility notices, and broadcasts.
  - **Tenant Payments & Receipts (`/tenant/payments`)**: Integrated digital receipt viewing and printing for payment history.
  - **Admin Broadcast Center (`/admin/notifications`)**: System-wide notification dispatch form wired to `POST /api/v1/notifications`.
- **Bilingual Bengali (বাংলা) & English Dictionary Enhancements**:
  - Added full translation strings for all newly created routes, receipt actions, and management modules in `src/lib/i18n/dictionary.ts`.
  - Fixed linguistic accuracy for Bengali role labels (`মালিক`, `কেয়ারটেকার`, `ভাড়াটিয়া`).

### Changed
- **Payment Processing Automation**:
  - `to-let-backend/src/modules/payment/payment.service.ts` now automatically reconciles linked `rentRecord` (`paidAmount`, status `PAID`/`PARTIAL`), marks linked `utilityBill` as `PAID`, and dispatches user notifications upon payment creation.
- **Owner & Caretaker Navigation**:
  - Updated `src/app/owner/layout.tsx` and `src/app/caretaker/layout.tsx` to include navigation links for all newly added portal pages.
- **Admin Integration Test Helper**:
  - Corrected legacy login route from `/api/v1/admin/login` to `/api/v1/auth/login` in `to-let-backend/tests/helpers/app.ts`.

### Fixed
- Fixed Next.js 16.4.6 static prerendering issue caused by `new Date()` evaluated during component initialization on `/owner/reports`.
- Cleaned up trailing JSX syntax artifacts in `/tenant/payments/page.tsx`.
- Fixed logout redirection bug where clicking "Log out" in `AdminNav` submitted an HTML `<form action="/api/v1/auth/logout">`, which responded with raw JSON `{"ok":true,"message":"Logged out."}` instead of navigating back to the `/login` page.
- Updated `AdminNav.tsx`, `AccountMenu.tsx`, `SiteHeader.tsx`, and `/api/v1/auth/logout/route.ts` to clear `tolet_session` cookies and reliably redirect users to `/login`.

---

## [1.2.0] - 2026-11-28 15:45:00 +06:00

### Added
- Multi-role RBAC architecture (Admin, Landlord/Owner, Caretaker, Tenant).
- Next.js authenticated sub-portals under `/admin`, `/owner`, `/caretaker`, and `/tenant`.
- Fastify backend API v1 modules for Auth, Users, Roles, Buildings, Floors, Units, Tenants, Tenancies, Rent, Utilities, Payments, Maintenance, and Disputes.
- Comprehensive PostgreSQL Prisma schema with relational models and audit logging.
- MongoDB and Redis integration for fast audit trail and JWT token revocation.
- Cookie-based authentication forwarding through `proxy.ts`.

---

## [1.0.0] - 2026-11-28 12:00:00 +06:00

### Added
- Initial release of To-Let platform frontend.
- Modern House & Apartment Rental Platform public showcase for Dhaka.
- Monsoon Coral design tokens, Archivo and Hind Siliguri typography.
- Signature "TO-LET" sign aesthetic with ink offset shadows.
