# Admin API Documentation (`ADMIN_API.md`)

This document specifies all administrative endpoints mounted under the `/api/v1/admin/*` namespace in the **To-Let Backend**.

All administrative management endpoints are encapsulated within Fastify and protected by:
- Fastify-native JWT authentication (`fastify.authenticate`)
- Role-based access control requiring the `ADMIN` role (`fastify.requireRoles(['ADMIN'])`)

The dedicated login endpoint `POST /api/v1/admin/login` is public to administrators only and rejects non-admin credentials with `403 Forbidden`.

---

## Table of Contents
1. [General Information](#general-information)
2. [Admin Authentication](#admin-authentication)
   - [Admin Login](#1-admin-login)
3. [User Management Endpoints](#user-management-endpoints)
   - [List Users with Filtering](#1-list-users-with-filtering)
   - [Update User Status (Activate/Deactivate)](#2-update-user-status-activatedeactivate)
   - [Assign Role to User](#3-assign-role-to-user)
   - [Remove Role from User](#4-remove-role-from-user)
4. [Roles & RBAC Management](#roles--rbac-management)
   - [List All Roles](#1-list-all-roles)
   - [Create Role](#2-create-role)
   - [Assign Permissions to Role](#3-assign-permissions-to-role)
   - [List System Permissions](#4-list-system-permissions)
5. [Listing Moderation](#listing-moderation)
   - [List Platform Listings](#1-list-platform-listings)
   - [Update Listing Status](#2-update-listing-status)
6. [Audit Trails & Compliance](#audit-trails--compliance)
   - [Query Administrative Audit Logs (MongoDB)](#1-query-administrative-audit-logs-mongodb)

---

## General Information

- **Base URL**: `http://localhost:3000/api/v1/admin`
- **Content-Type**: `application/json`
- **Authentication**: JWT Bearer token in the `Authorization` header:
  ```http
  Authorization: Bearer <ADMIN_ACCESS_TOKEN>
  ```
- **Error Format**: All errors return a standardized JSON structure:
  ```json
  {
    "statusCode": 403,
    "error": "Forbidden",
    "message": "Access denied. Role ADMIN is required."
  }
  ```

---

## Admin Authentication

### 1. Admin Login
Dedicated administrative portal login. Authenticates admin credentials and verifies that the account possesses the `ADMIN` role. Regular tenant or landlord accounts receive `403 Forbidden`.

- **Method**: `POST`
- **Path**: `/api/v1/admin/login`
- **Access**: Public (Admin credentials required)
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `email` | `string` | Yes | Registered admin email address |
  | `password` | `string` | Yes | Admin account password |

**Request Example:**
```json
{
  "email": "admin@tolet.com",
  "password": "Admin@123456"
}
```

**Success Response (`200 OK`):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "cmwfgzg7q0000ifeq1234abcd",
    "email": "admin@tolet.com",
    "firstName": "System",
    "lastName": "Administrator",
    "phone": "+1234567890",
    "isActive": true,
    "isVerified": true,
    "role": "ADMIN",
    "createdAt": "2026-11-14T09:00:00.000Z"
  }
}
```

**Error Responses:**
- `401 Unauthorized` (Invalid credentials):
  ```json
  {
    "statusCode": 401,
    "error": "Unauthorized",
    "message": "Invalid email or password"
  }
  ```
- `403 Forbidden` (User does not hold the `ADMIN` role):
  ```json
  {
    "statusCode": 403,
    "error": "Forbidden",
    "message": "Access denied. Administrator privileges required."
  }
  ```

---

## User Management Endpoints

All subsequent endpoints require `Authorization: Bearer <ADMIN_ACCESS_TOKEN>`.

### 1. List Users with Filtering
Lists and searches users with optional role, active status, or text search.

- **Method**: `GET`
- **Path**: `/api/v1/admin/users`
- **Access**: Admin Role
- **Query Parameters**:
  | Parameter | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `role` | `string` | No | Filter by role (e.g. `'TENANT'`, `'LANDLORD'`, `'ADMIN'`) |
  | `isActive` | `boolean` | No | Filter by active status |
  | `search` | `string` | No | Case-insensitive search on `firstName`, `lastName`, or `email` |
  | `page` | `integer` | No | Page number (Default: `1`) |
  | `limit` | `integer` | No | Results per page (Default: `10`, Max: `100`) |

**Success Response (`200 OK`):**
```json
{
  "items": [
    {
      "id": "cmwfgzg7q0001ifeq2345abcd",
      "email": "landlord@tolet.com",
      "firstName": "John",
      "lastName": "Landlord",
      "phone": "+1987654321",
      "isActive": true,
      "isVerified": true,
      "role": "LANDLORD",
      "createdAt": "2026-11-14T09:00:00.000Z",
      "updatedAt": "2026-11-14T09:00:00.000Z"
    }
  ],
  "total": 3,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

---

### 2. Update User Status (Activate/Deactivate)
Toggles account status. Deactivated users cannot log in.

- **Method**: `PUT` / `PATCH`
- **Path**: `/api/v1/admin/users/:id/status`
- **Access**: Admin Role
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `id` | `string` | User ID |
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `isActive` | `boolean` | Yes | Target activation status (`true` / `false`) |

**Request Example:**
```json
{
  "isActive": false
}
```

**Success Response (`200 OK`):**
```json
{
  "id": "cmwfgzg7q0001ifeq2345abcd",
  "email": "landlord@tolet.com",
  "firstName": "John",
  "lastName": "Landlord",
  "phone": "+1987654321",
  "isActive": false,
  "isVerified": true,
  "createdAt": "2026-11-14T09:00:00.000Z",
  "updatedAt": "2026-11-14T11:00:00.000Z"
}
```

---

### 3. Update User Role
Updates the assigned single role of a user and automatically evicts their Redis permission cache (`user:perms:<userId>`).

- **Method**: `PATCH`
- **Path**: `/api/v1/admin/users/:id/role`
- **Access**: Admin Role
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `id` | `string` | User ID |
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `roleName` | `string` | Yes | Name of the role to assign (e.g. `'LANDLORD'`) |

**Request Example:**
```json
{
  "roleName": "LANDLORD"
}
```

**Success Response (`200 OK`):**
```json
{
  "message": "User role updated to LANDLORD successfully",
  "user": {
    "id": "cmwfh8v3o0000abc123456789",
    "email": "sarah.connor@example.com",
    "role": "LANDLORD"
  }
}
```

---

## Roles & RBAC Management

### 1. List All Roles
Retrieves all roles along with their assigned permissions.

- **Method**: `GET`
- **Path**: `/api/v1/admin/roles`
- **Access**: Admin Role

**Success Response (`200 OK`):**
```json
[
  {
    "id": "role-admin-id",
    "name": "ADMIN",
    "description": "System Administrator with full access",
    "isSystem": true,
    "rolePermissions": [
      {
        "permission": {
          "id": "perm-1",
          "name": "listing:manage",
          "resource": "listing",
          "action": "manage"
        }
      }
    ]
  }
]
```

---

### 2. Create Role
Creates a new custom role and optionally assigns permissions immediately.

- **Method**: `POST`
- **Path**: `/api/v1/admin/roles`
- **Access**: Admin Role
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `name` | `string` | Yes | Unique role name (2-50 characters) |
  | `description` | `string` | No | Description (max 200 characters) |
  | `permissionNames` | `string[]` | No | Array of existing permission names |

**Request Example:**
```json
{
  "name": "MODERATOR",
  "description": "Community and listing moderator",
  "permissionNames": ["listing:read", "listing:manage", "inquiry:read", "inquiry:manage"]
}
```

**Success Response (`201 Created`):**
```json
{
  "id": "role-mod-id",
  "name": "MODERATOR",
  "description": "Community and listing moderator",
  "isSystem": false,
  "createdAt": "2026-11-14T11:15:00.000Z",
  "updatedAt": "2026-11-14T11:15:00.000Z"
}
```

---

### 3. Assign Permissions to Role
Replaces the permission set of a role and flushes all active user permission caches across Redis (`user:perms:*`).

- **Method**: `PUT`
- **Path**: `/api/v1/admin/roles/:id/permissions`
- **Access**: Admin Role
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `id` | `string` | Role ID |
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `permissionNames` | `string[]` | Yes | Complete list of permission names for this role |

**Request Example:**
```json
{
  "permissionNames": ["listing:read", "listing:manage", "inquiry:read"]
}
```

**Success Response (`200 OK`):**
```json
{
  "message": "Permissions assigned to role successfully"
}
```

---

### 4. List System Permissions
Retrieves all registered system permissions.

- **Method**: `GET`
- **Path**: `/api/v1/admin/permissions`
- **Access**: Admin Role

**Success Response (`200 OK`):**
```json
[
  {
    "id": "cmwfgzg7q0005ifeq3344abcd",
    "name": "listing:create",
    "resource": "listing",
    "action": "create",
    "description": "Create property listings",
    "createdAt": "2026-11-14T09:00:00.000Z",
    "updatedAt": "2026-11-14T09:00:00.000Z"
  },
  {
    "id": "cmwfgzg7q0006ifeq5566abcd",
    "name": "listing:manage",
    "resource": "listing",
    "action": "manage",
    "description": "Moderate all property listings",
    "createdAt": "2026-11-14T09:00:00.000Z",
    "updatedAt": "2026-11-14T09:00:00.000Z"
  }
]
```

---

## Listing Moderation

### 1. List Platform Listings
Lists all listings across all landlords for moderation.

- **Method**: `GET`
- **Path**: `/api/v1/admin/listings`
- **Access**: Admin Role
- **Query Parameters**:
  | Parameter | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `status` | `string` | No | `'AVAILABLE'`, `'RENTED'`, or `'ARCHIVED'` |
  | `city` | `string` | No | Filter by city name |
  | `page` | `integer` | No | Page number (Default: `1`) |
  | `limit` | `integer` | No | Results per page (Default: `10`, Max: `100`) |

**Success Response (`200 OK`):**
```json
{
  "items": [
    {
      "id": "sample-listing-1",
      "landlordId": "cmwfgzg7q0001ifeq2345abcd",
      "title": "Modern 2-Bedroom Apartment in Downtown",
      "status": "AVAILABLE",
      "isAvailable": true,
      "landlord": {
        "id": "cmwfgzg7q0001ifeq2345abcd",
        "firstName": "John",
        "lastName": "Landlord",
        "email": "landlord@tolet.com",
        "phone": "+1987654321"
      },
      "_count": {
        "bookings": 1
      }
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

---

### 2. Update Listing Status
Updates a property listing status directly and logs an administrative audit event in MongoDB.

- **Method**: `PATCH`
- **Path**: `/api/v1/admin/listings/:id/status`
- **Access**: Admin Role
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `id` | `string` | Listing ID |
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `status` | `string` | Yes | `'AVAILABLE'`, `'RENTED'`, or `'ARCHIVED'` |

**Request Example:**
```json
{
  "status": "ARCHIVED"
}
```

**Success Response (`200 OK`):**
```json
{
  "id": "sample-listing-1",
  "status": "ARCHIVED",
  "isAvailable": false,
  "updatedAt": "2026-11-14T11:20:00.000Z"
}
```

---

## Audit Trails & Compliance

### 1. Query Administrative Audit Logs (MongoDB)
Retrieves immutable administrative audit logs stored in MongoDB.

- **Method**: `GET`
- **Path**: `/api/v1/admin/audit-logs`
- **Access**: Admin Role
- **Query Parameters**:
  | Parameter | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `adminId` | `string` | No | Filter by administrator ID |
  | `targetResource` | `string` | No | Filter by resource (e.g. `'role'`, `'listing'`, `'user'`) |
  | `page` | `integer` | No | Page number (Default: `1`) |
  | `limit` | `integer` | No | Page size (Default: `20`, Max: `100`) |

**Success Response (`200 OK`):**
```json
{
  "items": [
    {
      "_id": "6af77c859e5c18dd21ce8350",
      "adminId": "cmwfgzg7q0000ifeq1234abcd",
      "action": "UPDATE_LISTING_STATUS",
      "targetResource": "listing",
      "targetId": "sample-listing-1",
      "changes": {
        "previous": "AVAILABLE",
        "current": "ARCHIVED"
      },
      "timestamp": "2026-11-14T11:20:00.000Z"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 20
}
```
