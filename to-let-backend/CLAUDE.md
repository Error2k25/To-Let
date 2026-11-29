Use Superpower / ECC / karpathy or any mcp / plugin / skills to perform this project job (Must use Context7 mcp for latest version of coding and Playwright mcp / dev tools for testing and debugging), But while planning must use superpower:brainstorming or ecc:planner for hardest planning, give you best in this project.

NOTE: Always maintain CHANGELOG.md file in the root folder of this project. And after this please update the docker for this project.

# AI Agent Development Guidelines & Rules (`AGENTS.md`)

This repository is built with **Fastify**, **Prisma (PostgreSQL)**, **MongoDB**, **Redis**, and **TypeScript**.
All AI agents, engineers, and contributors working on this codebase **MUST** strictly adhere to the following rules, conventions, and architectural boundaries.

---

  <!-- Hard-rules -->
  
  NOTE: Use the context7 mcp right now. You can now use it to perform this project job. Check this. And
  The project name is changed from Bharakhata to To-Let.
  And Note this hard note in the plan:
  1. Ensure that api is correct
  2. Admin panel should be in the same frontend, I mean I want like "/admin"
  3. User mode: Normal mode
  4. Authentication should be as it is, cookies based.

## 1. Absolute Golden Rules

1. **NEVER use PostgreSQL directly (`pg`, `pg-pool`, raw SQL connections).**
   - All relational database access **MUST** flow through `fastify.prisma` / `PrismaClient`.
   - Never import `pg` or attempt raw driver socket connections.

2. **NEVER store server logs in any database.**
   - Pino logs are strictly streamed to stdout/stderr using Fastify's native logger with an asynchronous memory buffer (`pino.destination({ sync: false })`).
   - Never write Fastify/Pino request logs into PostgreSQL, MongoDB, or Redis.
   - MongoDB is reserved exclusively for explicit domain events (such as audit trails and inquiry message documents via `AuditService`).

3. **Access-Token-Only JWT Authentication (NO Refresh Tokens).**
   - Fastify's native `@fastify/jwt` is used for token signing and verification.
   - Do NOT introduce refresh token endpoints, refresh token database tables, or rotation mechanisms.
   - Use `request.jwtVerify()` through the `fastify.authenticate` decorator.
   - Token revocation is handled instantly by adding token `jti` to the Redis blocklist: `blocklist:jti:<jti>`.

4. **Strict Route Segregation & Plugin Encapsulation:**
   - **Normal User / Landlord / Public Routes**: Mounted under `/api/v1/*` (e.g., `/api/v1/auth`, `/api/v1/users`, `/api/v1/listings`, `/api/v1/bookings`, `/api/v1/inquiries`).
   - **Admin Routes**: Mounted strictly under `/api/v1/admin/*`.
   - Admin routes **MUST** be encapsulated inside a Fastify plugin using native plugin-level hooks:

     ```ts
     fastify.addHook('preHandler', fastify.authenticate);
     fastify.addHook('preHandler', fastify.requireRoles(['ADMIN']));
     ```

   - Never leak admin functionality into public/tenant route namespaces.

5. **Code Simplicity & Reusability:**
   - Do NOT implement overly complex abstractions, speculative microservice patterns, or multi-nested inheritance.
   - Use clean, standard 3-layer architecture:

     ```text
     Route (HTTP + Schema) -> Controller (Fastify req/reply) -> Service (Business logic) -> Data (Prisma/Mongo/Redis)
     ```

   - Reusable logic (caching, auditing, auth guards) must live in reusable services under `src/services/` or `src/plugins/`.

6. **Mandatory API Documentation Maintenance (`USER_API.md` & `ADMIN_API.md`):**
   - Whenever any new API endpoint is created, updated, or deprecated, the corresponding documentation file (`USER_API.md` for public/tenant/landlord routes under `/api/v1/*`, `ADMIN_API.md` for administrative routes under `/api/v1/admin/*`) **MUST be immediately updated**.
   - Every documented endpoint must include:
     - HTTP Method and Route Path
     - Authentication & RBAC Requirements (Public, Bearer Token, Required Permissions, Roles)
     - Request specification (Headers, URL Parameters, Query Parameters, JSON Request Body)
     - Concrete Request Example (JSON payload)
     - Concrete Response Examples with HTTP status codes (Success 200/201 and Common Errors 400, 401, 403, 404, 409, 429).
   - Never finalize an API implementation without synchronizing its documentation in `USER_API.md` or `ADMIN_API.md`.

---

## 2. Directory Structure Conventions

```text
to-let-backend/
├── prisma/
│   ├── schema.prisma       # Relational models & Dynamic RBAC tables
│   └── seed.ts             # Seeds default permissions, roles, and admin account
├── src/
│   ├── config/
│   │   └── env.ts          # Strictly validated environment configuration
│   ├── middlewares/
│   │   └── rbac.ts         # Fastify-native dynamic RBAC pre-handler & Redis caching
│   ├── modules/
│   │   ├── admin/          # Admin management: users, roles, permissions, audit logs
│   │   ├── auth/           # Access-token authentication, registration, logout
│   │   ├── booking/        # Rental applications & tenant bookings
│   │   ├── inquiry/        # Tenant-landlord chat/inquiry threads (MongoDB)
│   │   ├── listing/        # Property listing search (Redis cached) & landlord CRUD
│   │   └── user/           # Self-service user profile operations
│   ├── plugins/
│   │   ├── error-handler.ts# Centralized Fastify error mapping (Ajv, Prisma, HTTP)
│   │   ├── jwt.ts          # @fastify/jwt native plugin & Redis blocklist
│   │   ├── logger.ts       # Pino async configuration (no DB writes)
│   │   ├── mongodb.ts      # @fastify/mongodb integration
│   │   ├── prisma.ts       # Prisma Client Fastify decorator
│   │   ├── redis.ts        # @fastify/redis integration
│   │   └── security.ts     # Helmet, CORS, Rate-limiting, Swagger/OpenAPI
│   ├── routes/
│   │   └── v1/
│   │       ├── index.ts    # Aggregator: /api/v1/* and /api/v1/admin/*
│   │       └── admin/      # Encapsulated admin routes
│   ├── services/
│   │   ├── audit.service.ts# MongoDB document audit logger
│   │   ├── cache.service.ts# Reusable Redis caching helper
│   │   └── sms.service.ts  # Pluggable SMS delivery (RegisterCamp & Dev mock)
│   ├── types/
│   │   └── index.ts        # Fastify & JWT TypeScript type augmentations
│   ├── app.ts              # Fastify application factory
│   └── server.ts           # Server runner & graceful shutdown handler
├── ADMIN_API.md            # Comprehensive API specification for /api/v1/admin/*
├── USER_API.md             # Comprehensive API specification for /api/v1/*
├── AGENTS.md               # AI agent instructions (this document)
├── ARCHITECTURE.md         # Full architecture and system topology documentation
├── docker-compose.yml      # Local PostgreSQL, MongoDB, Redis containers
├── package.json
└── tsconfig.json
```

---

## 3. Technology Stack & Database Partitioning Matrix

| Technology | Purpose | Access Rule |
| :--- | :--- | :--- |
| **PostgreSQL** | Relational data: Users, Roles, Permissions, Listings, Bookings | **ONLY via `app.prisma`**. Never connect directly via `pg`. |
| **MongoDB** | High-throughput document logs: `audit_logs`, `activity_logs`, and chat `inquiry_threads` / `inquiry_messages` | Official `@fastify/mongodb` (`app.mongo.db`). |
| **Redis** | In-memory operations: rate limiting, token blocklist (`blocklist:jti:<jti>`), dynamic RBAC cache (`user:perms:<userId>`), hot listing queries | Official `@fastify/redis` (`app.redis`). |
| **Pino Logger** | High-performance application logging | Native Fastify logger with non-blocking async stream. **NEVER save to database**. |

---

## 4. Coding Standards & Fastify Best Practices

### Schema-First Route Definitions

Always define route schemas using `@sinclair/typebox`:

```ts
fastify.post('/login', {
  schema: {
    tags: ['Authentication'],
    body: LoginBodySchema,
    response: {
      200: AuthTokenResponseSchema,
    },
  },
  handler: controller.login,
});
```

### Dynamic Role-Based Access Control (RBAC)

Protect routes by checking permissions dynamically:

```ts
// Require specific granular permissions
fastify.get('/my-listings', {
  preHandler: [fastify.authenticate, fastify.requirePermissions(['listing:read'])],
  handler: controller.getMyListings,
});

// Require specific role (e.g. ADMIN)
fastify.post('/roles', {
  preHandler: [fastify.authenticate, fastify.requireRoles(['ADMIN'])],
  handler: controller.createRole,
});
```

### Redis Cache Invalidation

Whenever roles, permissions, or listings are modified, invalidate the relevant Redis cache keys:

- Role/Permission update -> invalidate `user:perms:*`
- Listing create/update/delete -> invalidate `cache:listings:*`

### Error Handling

Throw errors with `statusCode` properties, or allow Prisma and TypeBox errors to bubble up to the centralized error handler in `src/plugins/error-handler.ts`:

```ts
const error: any = new Error('Resource not found');
error.statusCode = 404;
throw error;
```

---

## 5. Development & Testing Commands

```bash
# 1. Start Docker dependencies (PostgreSQL, MongoDB, Redis)
docker compose up -d

# 2. Sync database schema
npm run prisma:push

# 3. Seed roles, permissions, and default accounts
npm run prisma:seed

# 4. Start local development server (with tsx watch)
npm run dev

# 5. Type-check and build
npm run typecheck
npm run build

# 6. Start production build
npm start
```
