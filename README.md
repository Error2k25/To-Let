# To-Let (BhaRaKhata) — Full-Stack Rent & Property Management Platform

A modern, production-ready property and rental management platform built for Dhaka and beyond. Includes a public rental discovery showcase, multi-building management, tenant onboarding, digital rent tracking, utility bill management, digital payments (bKash/Nagad/Cash), role-based dashboards (`/admin`, `/owner`, `/caretaker`, `/tenant`), and bilingual support (English & বাংলা).

---

## Architecture Overview

```
                                      ┌────────────────────────────────────────┐
                                      │         Next.js 16 App Router          │
                                      │         Frontend (Port 3001)           │
                                      │                                        │
                                      │  Public:  /, /explore, /homes/[slug]   │
                                      │  Auth:    /login, /register            │
                                      │  Roles:   /admin, /owner, /caretaker,  │
                                      │           /tenant                      │
                                      │  Proxy:   /api/v1/* Route Handlers     │
                                      │           (Cookie -> Bearer forward)   │
                                      └──────────────────┬─────────────────────┘
                                                         │
                                               HTTP (JSON + Cookies)
                                                         │
                                                         ▼
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                                Docker Compose Network                                  │
│                                                                                        │
│   ┌───────────────────────────┐      ┌─────────────────┐      ┌────────────────────┐   │
│   │    tolet_backend (3000)   │      │ tolet_postgres  │      │   tolet_mongodb    │   │
│   │    Fastify + TypeScript   ├─────►│  Postgres 16    │      │     Mongo 7.0      │   │
│   │    Prisma ORM, JWT, RBAC  │      │  (Port 5432)    │      │    (Port 27017)    │   │
│   └─────────────┬─────────────┘      └─────────────────┘      └────────────────────┘   │
│                 │                                                                      │
│                 ▼                                                                      │
│        ┌─────────────────┐                                                             │
│        │   tolet_redis   │                                                             │
│        │  Redis 7-alpine │                                                             │
│        │  (Port 6379)    │                                                             │
│        └─────────────────┘                                                             │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | Next.js 16.4 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS v4, Framer Motion, Lucide Icons |
| **Backend** | Fastify 5, TypeScript (NodeNext), Prisma ORM 6, TypeBox schemas, Pino logger |
| **Databases** | PostgreSQL 16 (Relational: Users, Buildings, Units, Rent, Bills, Payments), MongoDB 7.0 (Audit logs, chat threads), Redis 7 (Cache, rate limits, session blocklist) |
| **Authentication** | Cookie-based HttpOnly JWT sessions (`tolet_session`) forwarded as Bearer tokens |
| **Testing** | Playwright (E2E browser tests), Vitest (Backend unit & integration tests) |
| **DevOps** | Docker, Docker Compose (Multi-stage builds, healthchecks, auto-seeding) |

---

## Prerequisites

Ensure you have the following installed on your machine:

1. **Docker Desktop** (version 24+ with Compose v2) — [Download](https://www.docker.com/products/docker-desktop/)
2. **Node.js** (v22.x LTS recommended) — [Download](https://nodejs.org/)
3. **npm** (v10+)

---

## Quick Start (3 Steps)

### Step 1: Clone and Navigate

```bash
git clone <repository-url>
cd To-Let
```

### Step 2: Start the Backend via Docker

Navigate to `to-let-backend/` and run docker compose:

```bash
cd to-let-backend
docker compose up -d
```

This single command will:
- Build the optimized Node 22 backend container (`tolet_backend`)
- Start PostgreSQL (`tolet_postgres`), MongoDB (`tolet_mongodb`), and Redis (`tolet_redis`)
- Wait for databases to pass health checks
- Automatically run `prisma db push` to synchronize all database tables
- Automatically run `prisma/seed.js` to create roles, permissions, and test accounts
- Launch the Fastify server on `http://localhost:3000`

**Verify Backend Health:**
```bash
# Check running containers
docker ps --filter "name=tolet"

# Health endpoint (should return {"status":"ok"})
curl http://localhost:3000/health

# Interactive Swagger API Docs
# Open in browser: http://localhost:3000/docs
```

### Step 3: Start the Frontend

Open a new terminal window, navigate to `to-let/`, and start the Next.js app on port 3001 (port 3000 is reserved for the backend):

```bash
cd to-let
npm install
npm run dev -- -p 3001
```

The frontend will start at **`http://localhost:3001`**.

> **Tip:** In production mode, you can build and start:
> ```bash
> cd to-let
> npm run build
> npx next start -p 3001
> ```
> cd to-let
> npm run build
> npm run start -- -p 3001
> ```

---

## Default Test Accounts & Credentials

The database is pre-seeded with sample users for all roles:

| Role | Email | Password | Phone | Accessible Portals |
|---|---|---|---|---|
| **Platform Admin** | `admin@tolet.com` | `Admin@123456` | `+1234567890` | `/admin/*`, All Portals |
| **Landlord / Owner** | `landlord@tolet.com` | `Landlord@123456` | `+1987654321` | `/owner/*`, Public |
| **Tenant** | `tenant@tolet.com` | `Tenant@123456` | `+1122334455` | `/tenant/*`, Public |
| **Caretaker** | `caretaker@tolet.com` | `Caretaker@123456` | `+1555666777` | `/caretaker/*`, Public |

---

## Application Routes & Portals

### 1. Public Showcase
- **Home**: `http://localhost:3001/` — Dhaka rental discovery, hero sign, featured homes, neighborhoods, yield calculator
- **Explore**: `http://localhost:3001/explore` — Full listings search, filters by beds, price, type, city
- **Property Detail**: `http://localhost:3001/homes/[slug]` — Photo galleries, pricing breakdown, amenities
- **Neighborhoods**: `http://localhost:3001/neighborhoods` — Gulshan, Banani, Dhanmondi guides

### 2. Authentication
- **Login**: `http://localhost:3001/login` — Email & password login (sets HttpOnly cookie)
- **Register**: `http://localhost:3001/register` — Mobile number, role selector (Tenant/Owner), password
- **Forgot Password**: `http://localhost:3001/forgot-password` — OTP password reset

### 3. Role-Based Portals (Cookie-Protected)
- **Platform Admin (`/admin`)**:
  - Dashboard: `/admin/dashboard` — Platform-wide user, building, revenue statistics
  - User Management: `/admin/users` — View, activate, deactivate registered users
  - Building Approvals: `/admin/buildings` — Approve or revoke building registrations
  - Reports: `/admin/reports` — Financial summaries
  - Notifications: `/admin/notifications` — Broadcast alerts to roles

- **Owner (`/owner`)**:
  - Dashboard: `/owner/dashboard` — Overview of buildings, units, and collections
  - Buildings: `/owner/buildings` — Add, view, edit buildings
  - Tenants: `/owner/tenants` — Register tenants, record security deposits
  - Rent: `/owner/rent` — Monthly rent tracking, payment reconciliation
  - Utilities: `/owner/utilities` — Create electricity/gas/water bills with split modes

- **Caretaker (`/caretaker`)**:
  - Dashboard: `/caretaker/dashboard` — Assigned building workload
  - Maintenance: `/caretaker/maintenance` — Work orders (Open → In Progress → Resolved)
  - Meters: `/caretaker/meters` — Utility meter reading entry
  - Tenants: `/caretaker/tenants` — Tenant roster

- **Tenant (`/tenant`)**:
  - Dashboard: `/tenant/dashboard` — Outstanding rent and utility balances
  - Bills: `/tenant/bills` — Breakdown of rent and utility dues
  - Payments: `/tenant/payments` — Submit payments via bKash, Nagad, or Cash with TrxID
  - Maintenance: `/tenant/maintenance` — Submit repair requests
  - Disputes: `/tenant/disputes` — Dispute incorrect utility bill charges

---

## Running Tests

### End-to-End Tests (Playwright)

Make sure the backend is running (`docker compose up -d`) and frontend is built:

```bash
cd to-let
npm run test:e2e
```

To run tests with UI runner:
```bash
npx playwright test --ui
```

### Backend Type-Check & Unit Tests

```bash
cd to-let-backend
npm run typecheck
npm test
```

### Frontend Type-Check & Lint

```bash
cd to-let
npx tsc --noEmit
npm run lint
npm run check
```

---

## Docker Commands Reference

```bash
# Start all backend containers in background
cd to-let-backend
docker compose up -d

# View live backend logs
docker logs -f tolet_backend

# Stop all backend containers
docker compose down

# Stop and wipe database volumes (clean slate)
docker compose down -v

# Rebuild backend image after code changes
docker compose build backend
docker compose up -d --force-recreate backend

# Open interactive PostgreSQL shell
docker exec -it tolet_postgres psql -U postgres -d tolet_db

# Open interactive Redis CLI
docker exec -it tolet_redis redis-cli

# Open interactive MongoDB shell
docker exec -it tolet_mongodb mongosh tolet_db
```

---

## Environment Variables

### Backend (`to-let-backend/.env`)

```env
NODE_ENV=production
PORT=3000
HOST=0.0.0.0

# Relational DB
DATABASE_URL=postgresql://postgres:postgrespassword@localhost:5432/tolet_db?schema=public

# High-throughput document logs
MONGODB_URL=mongodb://localhost:27017/tolet_db

# Cache & RBAC
REDIS_URL=redis://localhost:6379

# JWT
JWT_SECRET=super-secret-jwt-key-change-this-in-production-min-32-chars
JWT_EXPIRES_IN=1d

# Rate Limiting
RATE_LIMIT_MAX=100
RATE_LIMIT_TIME_WINDOW=1 minute
```

### Frontend (`to-let/.env.local`)

```env
NEXT_PUBLIC_SITE_URL=http://localhost:3001
MAINTENANCE_MODE=0
```

---

## License

Private repository. All rights reserved.
