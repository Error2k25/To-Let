# System Architecture Documentation (`ARCHITECTURE.md`)

## 1. Executive Overview

The **To-Let Backend** is a production-grade, enterprise-ready REST API built with **Fastify**, engineered specifically for high throughput, predictable latency, and maximum maintainability.

The application architecture utilizes a **polyglot persistence model**:

- **PostgreSQL via Prisma ORM**: Transactional integrity, ACID guarantees, relational structures, and dynamic RBAC.
- **MongoDB**: Unstructured and append-heavy operational data (audit trails, activity history, inquiry messaging).
- **Redis**: Distributed sub-millisecond caching, rate-limiting, and instantaneous token revocation.
- **Pino (Async)**: Ultra-fast asynchronous non-blocking logging streamed strictly to standard output without database overhead.

---

## 2. High-Level System Architecture Diagram

```mermaid
flowchart TD
    Client([HTTP / Mobile Client])
    
    subgraph Fastify Gateway
        FW[Fastify Server]
        Logger[Pino Async Stream - stdout/stderr]
        Security[Helmet / CORS / Swagger UI]
        RateLimit[Rate Limit Guard]
        Auth[Fastify-Native JWT Authenticate Hook]
        RBAC[Dynamic RBAC Pre-Handler]
    end

    subgraph Route Namespaces
        NormalRoutes["/api/v1/* (Public / Tenant / Landlord)"]
        AdminRoutes["/api/v1/admin/* (Encapsulated Admin Plugin)"]
    end

    subgraph Service Layer
        AuthService[Auth Service]
        UserService[User Service]
        ListingService[Listing Service]
        BookingService[Booking Service]
        InquiryService[Inquiry Service]
        AdminService[Admin Service]
        AuditService[Audit Service]
        CacheService[Cache Service]
    end

    subgraph Polyglot Storage Tier
        Prisma[Prisma Client]
        PG[(PostgreSQL 16\nACID Relational Core)]
        Mongo[(MongoDB 7.0\nAudit & Inquiries)]
        Redis[(Redis 7.0\nCache, Rate Limit & Blocklist)]
    end

    Client -->|HTTP Request| FW
    FW --> Security
    Security --> RateLimit
    RateLimit <--> Redis
    FW -.->|Async Non-Blocking| Logger

    FW --> NormalRoutes
    FW --> AdminRoutes

    NormalRoutes --> Auth
    AdminRoutes --> Auth
    AdminRoutes --> RBAC

    NormalRoutes --> AuthService & UserService & ListingService & BookingService & InquiryService
    AdminRoutes --> AdminService

    AuthService & UserService & ListingService & BookingService & AdminService --> Prisma
    Prisma --> PG

    InquiryService & AuditService --> Mongo
    ListingService & RBAC & AuthService --> CacheService
    CacheService --> Redis
```

---

## 3. Database Partitioning & Storage Strategy

### A. PostgreSQL via Prisma Client (Strictly No Direct Drivers)

- **Role**: Source of truth for relational and transactional entities.
- **Enforcement Rule**: Direct connections via `pg` or `pg-pool` are strictly forbidden. All relational queries use `fastify.prisma`.
- **Entities**:
  - `users`: Core identity, encrypted credentials, active status, verification, single assigned `roleId`.
  - `roles`: Dynamic roles (`ADMIN`, `LANDLORD`, `TENANT`, plus custom roles).
  - `permissions`: Fine-grained privileges (`resource:action`).
  - `role_permissions`: Join table linking roles to permissions.
  - `property_listings`: Rental inventory, price, address, status (`AVAILABLE`, `RENTED`, `ARCHIVED`).
  - `bookings`: Rental requests and applications linking tenants to property listings.

### B. MongoDB Document Store

- **Role**: Append-heavy, document-oriented logs and flexible communication threads.
- **Collections**:
  - `activity_logs`: User actions (`USER_LOGIN`, `USER_REGISTERED`, `PASSWORD_CHANGED`).
  - `audit_logs`: Administrative actions with before/after state diffs for compliance and traceability.
  - `inquiry_threads`: Tenant-to-landlord property discussion threads.
  - `inquiry_messages`: Chat messages within an inquiry thread.

### C. Redis In-Memory Engine

- **Role**: High-velocity data caching and distributed synchronization.
- **Key Patterns**:
  - `blocklist:jti:<jti>`: Stores revoked JWT IDs with TTL matching token validity. Checked on every authenticated request.
  - `user:perms:<userId>`: Caches resolved roles and permissions with a 10-minute TTL. Evicted immediately when roles or permissions are updated.
  - `cache:listings:<params>`: Caches public search query results for 60 seconds. Evicted on listing mutations.
  - `@fastify/rate-limit`: Distributed rate-limiting sliding windows.

### D. Asynchronous Pino Logging

- Configured using `pino.destination({ sync: false, minLength: 4096 })` in production.
- Logs are buffered in memory and flushed asynchronously to standard output, completely bypassing disk I/O bottlenecks.
- **Zero Database Logging**: Server logs are NEVER persisted into PostgreSQL, MongoDB, or Redis.

---

## 4. Authentication & Dynamic RBAC Architecture

### Fastify-Native JWT System (Access-Token Only)

The application intentionally uses a **single access-token design** to eliminate refresh-token synchronization pitfalls and complex rotation locks:

1. **Token Generation**:
   - Payload: `{ sub: user.id, email: user.email, role: primaryRole, jti: uuid() }`
   - Signed using Fastify's native `@fastify/jwt` (`app.signAccessToken()`).
   - Default validity: 1 day (`JWT_EXPIRES_IN=1d`).
2. **Token Verification**:
   - Handled via `request.jwtVerify()` inside the `fastify.authenticate` decorator.
   - Decodes payload into `request.user`.
   - Checks Redis `blocklist:jti:<jti>`. If found, immediately returns HTTP 401 Unauthorized.
3. **Instantaneous Revocation (Logout)**:
   - Calling `POST /api/v1/auth/logout` takes `request.user.jti` and writes it to Redis under `blocklist:jti:<jti>` with a TTL.
   - Calling `POST /api/v1/auth/change-password` also revokes the current token instantly.

### Dynamic Role-Based Access Control (RBAC) Data Flow

```mermaid
sequenceDiagram
    autonumber
    actor Client
    participant Fastify as Fastify Route
    participant Guard as RBAC Pre-Handler
    participant Redis as Redis Cache
    participant Prisma as Prisma (PostgreSQL)

    Client->>Fastify: Request with Bearer Token
    Fastify->>Guard: fastify.requirePermissions(['listing:create'])
    Guard->>Redis: GET user:perms:{userId}
    
    alt Cache Hit
        Redis-->>Guard: Return cached { role, permissions }
    else Cache Miss
        Guard->>Prisma: Fetch User -> Role -> Permissions
        Prisma-->>Guard: Return resolved records
        Guard->>Redis: SETEX user:perms:{userId} 600 JSON
    end

    alt Has Required Permission or ADMIN
        Guard-->>Fastify: Proceed to Controller
        Fastify-->>Client: HTTP 200 / 201 Success
    else Missing Permission
        Guard-->>Client: HTTP 403 Forbidden
    end
```

### Cache Invalidation on RBAC Changes

When an administrator modifies a role's permissions or assigns a role to a user:

1. The PostgreSQL join tables are updated in a Prisma transaction.
2. `invalidateUserPermissions(redis, userId)` or `invalidateAllUserPermissions(redis)` is called.
3. The next user request automatically fetches the fresh permission set from PostgreSQL and populates Redis.

---

## 5. Route Namespaces & Encapsulation

Fastify's plugin encapsulation provides strict security boundaries without duplicate middleware code:

### 1. Normal User / Tenant / Landlord Namespace: `/api/v1/*`

- `/api/v1/auth`: Registration, login, logout, me, change-password.
- `/api/v1/users`: Profile viewing and updating.
- `/api/v1/listings`: Public search, property details, landlord listing management.
- `/api/v1/bookings`: Rental applications, tenant history, landlord approvals.
- `/api/v1/inquiries`: Messaging and property inquiries between tenants and landlords.

### 2. Admin Namespace: `/api/v1/admin/*`

All admin routes are registered inside an encapsulated Fastify plugin in `src/modules/admin/admin.routes.ts`. Plugin-level hooks automatically protect every child route:

```ts
fastify.addHook('preHandler', fastify.authenticate);
fastify.addHook('preHandler', fastify.requireRoles(['ADMIN']));
```

Child routes:

- `/api/v1/admin/users`: Moderate user accounts (activate/deactivate), update single assigned role.
- `/api/v1/admin/roles`: Create custom roles, list roles.
- `/api/v1/admin/roles/:id/permissions`: Modify permission bindings for any role.
- `/api/v1/admin/permissions`: View system permission catalog.
- `/api/v1/admin/listings`: Platform-wide listing moderation.
- `/api/v1/admin/audit-logs`: Query MongoDB administrative audit trails.

---

## 6. Centralized Error Handling Matrix

| Error Scenario | Fastify Error Source | HTTP Status Code | Response Structure |
| :--- | :--- | :--- | :--- |
| **Invalid Request Body/Query** | TypeBox / Ajv Schema Validation | `400 Bad Request` | `{ statusCode: 400, error: 'Bad Request', message, details: [...] }` |
| **Missing / Expired Token** | `@fastify/jwt` | `401 Unauthorized` | `{ statusCode: 401, error: 'Unauthorized', message: '...' }` |
| **Revoked Token** | Redis Blocklist (`blocklist:jti:*`) | `401 Unauthorized` | `{ statusCode: 401, error: 'Unauthorized', message: 'Token has been revoked' }` |
| **Insufficient Permissions** | Dynamic RBAC Pre-Handler | `403 Forbidden` | `{ statusCode: 403, error: 'Forbidden', message: 'Missing required permissions...' }` |
| **Unique Constraint Violation** | Prisma `P2002` | `409 Conflict` | `{ statusCode: 409, error: 'Conflict', message: 'Resource already exists' }` |
| **Record Not Found** | Prisma `P2025` / Service | `404 Not Found` | `{ statusCode: 404, error: 'Not Found', message: '...' }` |
| **Unhandled Exception** | Runtime | `500 Internal Server Error` | `{ statusCode: 500, error: 'Internal Server Error', message: '...' }` |
