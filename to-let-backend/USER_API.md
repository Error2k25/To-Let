# User & Public API Documentation (`USER_API.md`)

This document specifies all public, tenant, and landlord API endpoints mounted under the `/api/v1/*` namespace in the **To-Let Backend**.

---

## Table of Contents
1. [General Information](#general-information)
2. [Authentication Endpoints (`/api/v1/auth`)](#authentication-endpoints-apiv1auth)
   - [Register User](#1-register-user)
   - [Verify Phone OTP](#2-verify-phone-otp)
   - [Resend Phone OTP](#3-resend-phone-otp)
   - [Login User](#4-login-user)
   - [Get Authenticated Profile](#5-get-authenticated-profile)
   - [Logout (Revoke Token)](#6-logout-revoke-token)
   - [Change Password](#7-change-password)
   - [Forgot Password (Request SMS OTP)](#8-forgot-password-request-sms-otp)
   - [Reset Password (Verify OTP & Set New Password)](#9-reset-password-verify-otp--set-new-password)
3. [User Profile Endpoints (`/api/v1/users`)](#user-profile-endpoints-apiv1users)
   - [Get Profile](#1-get-profile)
   - [Update Profile](#2-update-profile)
4. [Property Listing Endpoints (`/api/v1/listings`)](#property-listing-endpoints-apiv1listings)
   - [Search Listings (Public / Redis Cached)](#1-search-listings-public--redis-cached)
   - [Get Listing by ID (Public)](#2-get-listing-by-id-public)
   - [Get Landlord's Own Listings](#3-get-landlords-own-listings)
   - [Create Listing (Landlord)](#4-create-listing-landlord)
   - [Update Listing (Landlord)](#5-update-listing-landlord)
   - [Delete Listing (Landlord)](#6-delete-listing-landlord)
5. [Booking & Application Endpoints (`/api/v1/bookings`)](#booking--application-endpoints-apiv1bookings)
   - [Submit Booking Request (Tenant)](#1-submit-booking-request-tenant)
   - [Get Tenant Applications](#2-get-tenant-applications)
   - [Get Applications for Listing (Landlord)](#3-get-applications-for-listing-landlord)
   - [Update Booking Status](#4-update-booking-status)
6. [Inquiry & Messaging Endpoints (`/api/v1/inquiries`)](#inquiry--messaging-endpoints-apiv1inquiries)
   - [Start or Continue Listing Inquiry (Tenant)](#1-start-or-continue-listing-inquiry-tenant)
   - [List User Inquiry Threads](#2-list-user-inquiry-threads)
   - [Get Thread Messages](#3-get-thread-messages)
   - [Reply to Inquiry Thread](#4-reply-to-inquiry-thread)
7. [Expense & Financial Summary Endpoints (`/api/v1/expenses`)](#expense--financial-summary-endpoints-apiv1expenses)
   - [Record New Expense](#1-record-new-expense)
   - [Get Financial Summary](#2-get-financial-summary)
8. [Notification Endpoints (`/api/v1/notifications`)](#notification-endpoints-apiv1notifications)
   - [List Notifications](#1-list-notifications)
   - [Send or Broadcast Notification](#2-send-or-broadcast-notification)
   - [Mark Notification as Read](#3-mark-notification-as-read)
   - [Mark All Notifications as Read](#4-mark-all-notifications-as-read)
9. [Rent Records & Billing Endpoints (`/api/v1/rent`)](#rent-records--billing-endpoints-apiv1rent)
   - [Create or Generate Rent Bill](#1-create-or-generate-rent-bill)
   - [List Rent Records](#2-list-rent-records)
   - [Get Rent Record by ID](#3-get-rent-record-by-id)
   - [Update Rent Record](#4-update-rent-record)
   - [Delete Rent Record](#5-delete-rent-record)

---

## General Information

- **Base URL**: `http://localhost:3000/api/v1`
- **Content-Type**: `application/json`
- **Authentication**: JWT Bearer token in the `Authorization` header:
  ```http
  Authorization: Bearer <ACCESS_TOKEN>
  ```
- **Error Format**: All errors return a standardized JSON structure:
  ```json
  {
    "statusCode": 400,
    "error": "Bad Request",
    "message": "Detailed error message"
  }
  ```

---

## Authentication Endpoints (`/api/v1/auth`)

### 1. Register User
Registers a new `TENANT` or `LANDLORD` account and triggers an SMS OTP verification code. Unverified users cannot log in until phone verification is completed.

- **Method**: `POST`
- **Path**: `/api/v1/auth/register`
- **Access**: Public
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `firstName` | `string` | Yes | First name (1-50 characters) |
  | `lastName` | `string` | Yes | Last name (1-50 characters) |
  | `email` | `string` | Yes | Valid email address |
  | `phone` | `string` | Yes | Phone number with country code (e.g. `+15551234567`) |
  | `password` | `string` | Yes | Minimum 6 characters |
  | `role` | `string` | No | `'TENANT'` or `'LANDLORD'` (Default: `'TENANT'`). `'ADMIN'` is forbidden. |

**Request Example:**
```json
{
  "firstName": "Sarah",
  "lastName": "Connor",
  "email": "sarah.connor@example.com",
  "phone": "+15551234567",
  "password": "SecurePassword123",
  "role": "TENANT"
}
```

**Success Response (`201 Created`):**
```json
{
  "message": "Registration successful. An SMS verification code has been sent to your phone.",
  "userId": "cmwfh8v3o0000abc123456789",
  "phone": "+15551234567",
  "isVerified": false
}
```

**Error Responses:**
- `400 Bad Request` (Validation error):
  ```json
  {
    "statusCode": 400,
    "error": "Bad Request",
    "message": "body/email must match format \"email\""
  }
  ```
- `403 Forbidden` (Attempted admin registration):
  ```json
  {
    "statusCode": 403,
    "error": "Forbidden",
    "message": "Cannot register as administrator"
  }
  ```
- `409 Conflict` (Duplicate email or phone):
  ```json
  {
    "statusCode": 409,
    "error": "Conflict",
    "message": "Email is already registered"
  }
  ```

---

### 2. Verify Phone OTP
Verifies the 6-digit SMS OTP code, activates the account (`isVerified: true`), and issues an access token.

- **Method**: `POST`
- **Path**: `/api/v1/auth/verify-otp`
- **Access**: Public
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `phone` | `string` | Yes | Registered phone number |
  | `otp` | `string` | Yes | 6-digit numeric OTP code |

**Request Example:**
```json
{
  "phone": "+15551234567",
  "otp": "384912"
}
```

**Success Response (`200 OK`):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "cmwfh8v3o0000abc123456789",
    "email": "sarah.connor@example.com",
    "firstName": "Sarah",
    "lastName": "Connor",
    "phone": "+15551234567",
    "isActive": true,
    "isVerified": true,
    "role": "TENANT",
    "createdAt": "2026-11-14T10:00:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request` (Invalid code or expired):
  ```json
  {
    "statusCode": 400,
    "error": "Bad Request",
    "message": "Invalid verification code. 4 attempt(s) remaining."
  }
  ```
- `429 Too Many Requests` (Exceeded 5 attempts):
  ```json
  {
    "statusCode": 429,
    "error": "Too Many Requests",
    "message": "Maximum OTP verification attempts exceeded. Please request a new code."
  }
  ```

---

### 3. Resend Phone OTP
Dispatches a new 6-digit OTP to the registered phone number. Enforces a 60-second cooldown rate limit.

- **Method**: `POST`
- **Path**: `/api/v1/auth/resend-otp`
- **Access**: Public
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `phone` | `string` | Yes | Registered phone number |

**Request Example:**
```json
{
  "phone": "+15551234567"
}
```

**Success Response (`200 OK`):**
```json
{
  "message": "A new verification code has been sent to your phone."
}
```

**Error Responses:**
- `404 Not Found` (Phone number not registered):
  ```json
  {
    "statusCode": 404,
    "error": "Not Found",
    "message": "User with this phone number was not found"
  }
  ```
- `400 Bad Request` (Already verified):
  ```json
  {
    "statusCode": 400,
    "error": "Bad Request",
    "message": "Phone number is already verified. Please log in."
  }
  ```
- `429 Too Many Requests` (Within 60-second cooldown):
  ```json
  {
    "statusCode": 429,
    "error": "Too Many Requests",
    "message": "Please wait 54 seconds before requesting a new code."
  }
  ```

---

### 4. Login User
Authenticates a user using email and password. Unverified users are rejected with `403 Forbidden`.

- **Method**: `POST`
- **Path**: `/api/v1/auth/login`
- **Access**: Public
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `email` | `string` | Yes | Registered email |
  | `password` | `string` | Yes | Password |

**Request Example:**
```json
{
  "email": "sarah.connor@example.com",
  "password": "SecurePassword123"
}
```

**Success Response (`200 OK`):**
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "cmwfh8v3o0000abc123456789",
    "email": "sarah.connor@example.com",
    "firstName": "Sarah",
    "lastName": "Connor",
    "phone": "+15551234567",
    "isActive": true,
    "isVerified": true,
    "role": "TENANT",
    "createdAt": "2026-11-14T10:00:00.000Z"
  }
}
```

**Error Responses:**
- `401 Unauthorized`:
  ```json
  {
    "statusCode": 401,
    "error": "Unauthorized",
    "message": "Invalid email or password"
  }
  ```
- `403 Forbidden` (Phone unverified):
  ```json
  {
    "statusCode": 403,
    "error": "Forbidden",
    "message": "Phone number is not verified. Please verify your phone number via SMS OTP before logging in."
  }
  ```

---

### 5. Get Authenticated Profile
Retrieves the profile and active dynamic RBAC permissions of the authenticated user.

- **Method**: `GET`
- **Path**: `/api/v1/auth/me`
- **Access**: Bearer Token required
- **Headers**:
  ```http
  Authorization: Bearer <ACCESS_TOKEN>
  ```

**Success Response (`200 OK`):**
```json
{
  "id": "cmwfh8v3o0000abc123456789",
  "email": "landlord@tolet.com",
  "firstName": "John",
  "lastName": "Landlord",
  "phone": "+1987654321",
  "isActive": true,
  "isVerified": true,
  "role": "LANDLORD",
  "permissions": [
    "listing:create",
    "listing:read",
    "listing:update",
    "listing:delete",
    "booking:read",
    "booking:update",
    "inquiry:create",
    "inquiry:read",
    "user:read",
    "user:update"
  ],
  "createdAt": "2026-11-14T10:00:00.000Z"
}
```

---

### 6. Logout (Revoke Token)
Instantly revokes the caller's JWT access token by adding its `jti` to the Redis blocklist (`blocklist:jti:<jti>`).

- **Method**: `POST`
- **Path**: `/api/v1/auth/logout`
- **Access**: Bearer Token required
- **Headers**:
  ```http
  Authorization: Bearer <ACCESS_TOKEN>
  ```

**Success Response (`200 OK`):**
```json
{
  "message": "Successfully logged out and token revoked"
}
```

---

### 7. Change Password
Changes account password and revokes the active JWT access token to force re-login.

- **Method**: `POST`
- **Path**: `/api/v1/auth/change-password`
- **Access**: Bearer Token required
- **Headers**:
  ```http
  Authorization: Bearer <ACCESS_TOKEN>
  ```
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `currentPassword` | `string` | Yes | Existing account password |
  | `newPassword` | `string` | Yes | New password (6-100 characters) |

**Request Example:**
```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewPassword456"
}
```

**Success Response (`200 OK`):**
```json
{
  "message": "Password changed successfully. Please log in again."
}
```

---

### 8. Forgot Password (Request SMS OTP)
Initiates password reset by dispatching a 6-digit verification code to the registered phone number. Enforces a 60-second cooldown rate limit.

- **Method**: `POST`
- **Path**: `/api/v1/auth/forgot-password`
- **Access**: Public
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `phone` | `string` | Yes | Registered account phone number |

**Request Example:**
```json
{
  "phone": "+15551234567"
}
```

**Success Response (`200 OK`):**
```json
{
  "message": "Password reset code has been sent to your phone."
}
```

**Error Responses:**
- `404 Not Found` (Phone number not registered):
  ```json
  {
    "statusCode": 404,
    "error": "Not Found",
    "message": "User with this phone number was not found"
  }
  ```
- `429 Too Many Requests` (Within 60-second cooldown):
  ```json
  {
    "statusCode": 429,
    "error": "Too Many Requests",
    "message": "Please wait 52 seconds before requesting a new code."
  }
  ```

---

### 9. Reset Password (Verify OTP & Set New Password)
Verifies the 6-digit SMS OTP and resets the account password. Rejects after 5 invalid attempts.

- **Method**: `POST`
- **Path**: `/api/v1/auth/reset-password`
- **Access**: Public
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `phone` | `string` | Yes | Registered phone number |
  | `otp` | `string` | Yes | 6-digit numeric OTP code |
  | `newPassword` | `string` | Yes | New account password (6-100 characters) |

**Request Example:**
```json
{
  "phone": "+15551234567",
  "otp": "654321",
  "newPassword": "NewSecurePassword123"
}
```

**Success Response (`200 OK`):**
```json
{
  "message": "Password has been reset successfully. Please log in with your new password."
}
```

**Error Responses:**
- `400 Bad Request` (Invalid or expired OTP):
  ```json
  {
    "statusCode": 400,
    "error": "Bad Request",
    "message": "Invalid verification code. 4 attempt(s) remaining."
  }
  ```
- `429 Too Many Requests` (Exceeded maximum attempts):
  ```json
  {
    "statusCode": 429,
    "error": "Too Many Requests",
    "message": "Maximum verification attempts exceeded. Please request a new code."
  }
  ```

---

## User Profile Endpoints (`/api/v1/users`)

### 1. Get Profile
Retrieves the user's personal profile information.

- **Method**: `GET`
- **Path**: `/api/v1/users/profile`
- **Access**: Bearer Token required

**Success Response (`200 OK`):**
```json
{
  "id": "cmwfh8v3o0000abc123456789",
  "email": "sarah.connor@example.com",
  "firstName": "Sarah",
  "lastName": "Connor",
  "phone": "+15551234567",
  "isActive": true,
  "isVerified": true,
  "role": "TENANT",
  "createdAt": "2026-11-14T10:00:00.000Z",
  "updatedAt": "2026-11-14T10:00:00.000Z"
}
```

---

### 2. Update Profile
Updates `firstName`, `lastName`, or `phone`.

- **Method**: `PUT`
- **Path**: `/api/v1/users/profile`
- **Access**: Bearer Token required
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `firstName` | `string` | No | 1-50 characters |
  | `lastName` | `string` | No | 1-50 characters |
  | `phone` | `string` | No | 6-20 characters |

**Request Example:**
```json
{
  "firstName": "Sarah",
  "lastName": "Reese",
  "phone": "+15559876543"
}
```

**Success Response (`200 OK`):**
```json
{
  "id": "cmwfh8v3o0000abc123456789",
  "email": "sarah.connor@example.com",
  "firstName": "Sarah",
  "lastName": "Reese",
  "phone": "+15559876543",
  "isActive": true,
  "isVerified": true,
  "role": "TENANT",
  "createdAt": "2026-11-14T10:00:00.000Z",
  "updatedAt": "2026-11-14T10:15:00.000Z"
}
```

---

## Property Listing Endpoints (`/api/v1/listings`)

### 1. Search Listings (Public / Redis Cached)
Searches and filters active listings with Redis caching (60s TTL).

- **Method**: `GET`
- **Path**: `/api/v1/listings`
- **Access**: Public
- **Query Parameters**:
  | Parameter | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `city` | `string` | No | Case-insensitive city search |
  | `propertyType` | `string` | No | e.g. `'APARTMENT'`, `'STUDIO'`, `'HOUSE'` |
  | `minRent` | `number` | No | Minimum monthly rent |
  | `maxRent` | `number` | No | Maximum monthly rent |
  | `bedrooms` | `integer`| No | Minimum bedroom count |
  | `page` | `integer`| No | Page number (Default: `1`) |
  | `limit` | `integer`| No | Items per page (Default: `10`, Max: `100`) |

**Success Response (`200 OK`):**
```json
{
  "items": [
    {
      "id": "sample-listing-1",
      "landlordId": "cmwfgzg7q0002ifeq9001abcd",
      "title": "Modern 2-Bedroom Apartment in Downtown",
      "description": "Fully furnished sunny apartment with balcony and modern amenities.",
      "propertyType": "APARTMENT",
      "address": "123 Main St, Apt 4B",
      "city": "New York",
      "rentAmount": 2500,
      "bedrooms": 2,
      "bathrooms": 2,
      "isAvailable": true,
      "status": "AVAILABLE",
      "createdAt": "2026-11-14T10:00:00.000Z",
      "updatedAt": "2026-11-14T10:00:00.000Z",
      "landlord": {
        "id": "cmwfgzg7q0002ifeq9001abcd",
        "firstName": "John",
        "lastName": "Landlord",
        "email": "landlord@tolet.com",
        "phone": "+1987654321"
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

### 2. Get Listing by ID (Public)
Retrieves single property listing details by its ID.

- **Method**: `GET`
- **Path**: `/api/v1/listings/:id`
- **Access**: Public
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `id` | `string` | Listing ID |

**Success Response (`200 OK`):**
```json
{
  "id": "sample-listing-1",
  "landlordId": "cmwfgzg7q0002ifeq9001abcd",
  "title": "Modern 2-Bedroom Apartment in Downtown",
  "description": "Fully furnished sunny apartment with balcony and modern amenities.",
  "propertyType": "APARTMENT",
  "address": "123 Main St, Apt 4B",
  "city": "New York",
  "rentAmount": 2500,
  "bedrooms": 2,
  "bathrooms": 2,
  "isAvailable": true,
  "status": "AVAILABLE",
  "createdAt": "2026-11-14T10:00:00.000Z",
  "updatedAt": "2026-11-14T10:00:00.000Z",
  "landlord": {
    "id": "cmwfgzg7q0002ifeq9001abcd",
    "firstName": "John",
    "lastName": "Landlord",
    "email": "landlord@tolet.com",
    "phone": "+1987654321"
  }
}
```

---

### 3. Get Landlord's Own Listings
Retrieves all property listings created by the authenticated landlord.

- **Method**: `GET`
- **Path**: `/api/v1/listings/my-listings`
- **Access**: Bearer Token + Permission `listing:read`

**Success Response (`200 OK`):**
```json
[
  {
    "id": "sample-listing-1",
    "landlordId": "cmwfgzg7q0002ifeq9001abcd",
    "title": "Modern 2-Bedroom Apartment in Downtown",
    "description": "Fully furnished sunny apartment.",
    "propertyType": "APARTMENT",
    "address": "123 Main St, Apt 4B",
    "city": "New York",
    "rentAmount": 2500,
    "bedrooms": 2,
    "bathrooms": 2,
    "isAvailable": true,
    "status": "AVAILABLE",
    "createdAt": "2026-11-14T10:00:00.000Z",
    "updatedAt": "2026-11-14T10:00:00.000Z",
    "_count": {
      "bookings": 1
    }
  }
]
```

---

### 4. Create Listing (Landlord)
Creates a new property listing. Automatically evicts the listing Redis cache (`cache:listings:*`).

- **Method**: `POST`
- **Path**: `/api/v1/listings`
- **Access**: Bearer Token + Permission `listing:create`
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `title` | `string` | Yes | 3-200 characters |
  | `description` | `string` | Yes | Minimum 10 characters |
  | `propertyType` | `string` | No | Default: `'APARTMENT'` |
  | `address` | `string` | Yes | Street address |
  | `city` | `string` | Yes | City |
  | `rentAmount` | `number` | Yes | Monthly rent amount |
  | `bedrooms` | `integer`| No | Minimum 1 (Default: `1`) |
  | `bathrooms` | `integer`| No | Minimum 1 (Default: `1`) |
  | `images` | `file[]` | No | Multiple property photo files (multipart upload, base64 stored) |
  | `youtubeUrl` | `string` | No | YouTube video URL for a virtual tour |

**Request Example:**
```json
{
  "title": "Luxury 3-Bedroom Penthouse with Sea View",
  "description": "Exquisite penthouse with panoramic ocean views and rooftop pool.",
  "propertyType": "PENTHOUSE",
  "address": "789 Ocean Drive, Floor 25",
  "city": "Miami",
  "rentAmount": 5500,
  "bedrooms": 3,
  "bathrooms": 3,
  "images": [],
  "youtubeUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ"
}
```

**Success Response (`201 Created`):**
```json
{
  "id": "cmwfh9x8q0001ifeq34567890",
  "landlordId": "cmwfgzg7q0002ifeq9001abcd",
  "title": "Luxury 3-Bedroom Penthouse with Sea View",
  "description": "Exquisite penthouse with panoramic ocean views and rooftop pool.",
  "propertyType": "PENTHOUSE",
  "address": "789 Ocean Drive, Floor 25",
  "city": "Miami",
  "rentAmount": 5500,
  "bedrooms": 3,
  "bathrooms": 3,
  "isAvailable": true,
  "status": "AVAILABLE",
  "images": [],
  "youtubeUrl": "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
  "buildingImages": [],
  "createdAt": "2026-11-14T10:30:00.000Z",
  "updatedAt": "2026-11-14T10:30:00.000Z"
}
```

> **Note:** This endpoint consumes `multipart/form-data`. Image files are sent as `images` field parts and stored as base64 data URLs in the `images` String[] field and as separate `BuildingImage` records. The `youtubeUrl` is sent as a text field and returned as-is; the frontend extracts the YouTube video ID for embed playback via `youtube.com/embed/<videoId>`.

---

### 5. Update Listing (Landlord)
Updates an existing listing owned by the landlord. Automatically evicts Redis cache.

- **Method**: `PUT`
- **Path**: `/api/v1/listings/:id`
- **Access**: Bearer Token + Permission `listing:update`
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `id` | `string` | Listing ID |
- **Request Body**: Partial `CreateListingBodySchema`

**Request Example:**
```json
{
  "rentAmount": 5200,
  "description": "Updated rental price for seasonal offer."
}
```

**Success Response (`200 OK`):**
```json
{
  "id": "cmwfh9x8q0001ifeq34567890",
  "landlordId": "cmwfgzg7q0002ifeq9001abcd",
  "title": "Luxury 3-Bedroom Penthouse with Sea View",
  "description": "Updated rental price for seasonal offer.",
  "propertyType": "PENTHOUSE",
  "address": "789 Ocean Drive, Floor 25",
  "city": "Miami",
  "rentAmount": 5200,
  "bedrooms": 3,
  "bathrooms": 3,
  "isAvailable": true,
  "status": "AVAILABLE",
  "createdAt": "2026-11-14T10:30:00.000Z",
  "updatedAt": "2026-11-14T10:35:00.000Z"
}
```

---

### 6. Delete Listing (Landlord)
Deletes a property listing owned by the authenticated landlord.

- **Method**: `DELETE`
- **Path**: `/api/v1/listings/:id`
- **Access**: Bearer Token + Permission `listing:delete`
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `id` | `string` | Listing ID |

**Success Response (`200 OK`):**
```json
{
  "message": "Property listing deleted successfully"
}
```

---

## Booking & Application Endpoints (`/api/v1/bookings`)

### 1. Submit Booking Request (Tenant)
Submits a rental booking application for an available property.

- **Method**: `POST`
- **Path**: `/api/v1/bookings`
- **Access**: Bearer Token + Permission `booking:create`
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `listingId` | `string` | Yes | Target listing ID |
  | `startDate` | `string` | Yes | ISO 8601 date-time string |
  | `note` | `string` | No | Max 500 characters |

**Request Example:**
```json
{
  "listingId": "sample-listing-1",
  "startDate": "2026-12-01T00:00:00.000Z",
  "note": "Looking to move in early next month. I have good credit history."
}
```

**Success Response (`201 Created`):**
```json
{
  "id": "cmwfhaz120000ifeq45678901",
  "listingId": "sample-listing-1",
  "tenantId": "cmwfgzg7q0003ifeq7890abcd",
  "startDate": "2026-12-01T00:00:00.000Z",
  "note": "Looking to move in early next month. I have good credit history.",
  "status": "PENDING",
  "createdAt": "2026-11-14T10:40:00.000Z",
  "updatedAt": "2026-11-14T10:40:00.000Z",
  "listing": {
    "id": "sample-listing-1",
    "title": "Modern 2-Bedroom Apartment in Downtown",
    "address": "123 Main St, Apt 4B",
    "city": "New York",
    "rentAmount": 2500
  }
}
```

---

### 2. Get Tenant Applications
Retrieves all rental applications submitted by the caller.

- **Method**: `GET`
- **Path**: `/api/v1/bookings/my-bookings`
- **Access**: Bearer Token + Permission `booking:read`

**Success Response (`200 OK`):**
```json
[
  {
    "id": "cmwfhaz120000ifeq45678901",
    "listingId": "sample-listing-1",
    "tenantId": "cmwfgzg7q0003ifeq7890abcd",
    "startDate": "2026-12-01T00:00:00.000Z",
    "note": "Looking to move in early next month.",
    "status": "PENDING",
    "createdAt": "2026-11-14T10:40:00.000Z",
    "updatedAt": "2026-11-14T10:40:00.000Z",
    "listing": {
      "id": "sample-listing-1",
      "title": "Modern 2-Bedroom Apartment in Downtown",
      "address": "123 Main St, Apt 4B",
      "city": "New York",
      "rentAmount": 2500
    }
  }
]
```

---

### 3. Get Applications for Listing (Landlord)
Retrieves all booking applications submitted for a property listing owned by the landlord.

- **Method**: `GET`
- **Path**: `/api/v1/bookings/listing/:listingId`
- **Access**: Bearer Token + Permission `booking:read`
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `listingId` | `string` | Listing ID |

**Success Response (`200 OK`):**
```json
[
  {
    "id": "cmwfhaz120000ifeq45678901",
    "listingId": "sample-listing-1",
    "tenantId": "cmwfgzg7q0003ifeq7890abcd",
    "startDate": "2026-12-01T00:00:00.000Z",
    "note": "Looking to move in early next month.",
    "status": "PENDING",
    "createdAt": "2026-11-14T10:40:00.000Z",
    "updatedAt": "2026-11-14T10:40:00.000Z",
    "tenant": {
      "id": "cmwfgzg7q0003ifeq7890abcd",
      "firstName": "Alice",
      "lastName": "Tenant",
      "email": "tenant@tolet.com",
      "phone": "+1122334455"
    }
  }
]
```

---

### 4. Update Booking Status
Landlords can update status to `APPROVED` or `REJECTED`. Tenants can set status to `CANCELLED`. Approving an application automatically marks the listing status as `RENTED` and `isAvailable: false`.

- **Method**: `PATCH`
- **Path**: `/api/v1/bookings/:id/status`
- **Access**: Bearer Token + Permission `booking:update`
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `id` | `string` | Booking ID |
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `status` | `string` | Yes | `'APPROVED'`, `'REJECTED'`, or `'CANCELLED'` |

**Request Example:**
```json
{
  "status": "APPROVED"
}
```

**Success Response (`200 OK`):**
```json
{
  "id": "cmwfhaz120000ifeq45678901",
  "listingId": "sample-listing-1",
  "tenantId": "cmwfgzg7q0003ifeq7890abcd",
  "startDate": "2026-12-01T00:00:00.000Z",
  "note": "Looking to move in early next month.",
  "status": "APPROVED",
  "createdAt": "2026-11-14T10:40:00.000Z",
  "updatedAt": "2026-11-14T10:45:00.000Z"
}
```

---

## Inquiry & Messaging Endpoints (`/api/v1/inquiries`)

### 1. Start or Continue Listing Inquiry (Tenant)
Starts an inquiry thread or appends to an existing thread for a property listing (persisted in MongoDB).

- **Method**: `POST`
- **Path**: `/api/v1/inquiries`
- **Access**: Bearer Token + Permission `inquiry:create`
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `listingId` | `string` | Yes | Target listing ID |
  | `message` | `string` | Yes | Initial inquiry message (1-2000 chars) |

**Request Example:**
```json
{
  "listingId": "sample-listing-1",
  "message": "Hello, are utilities included in the monthly rent?"
}
```

**Success Response (`201 Created`):**
```json
{
  "id": "6af77c859e5c18dd21ce834c",
  "listingId": "sample-listing-1",
  "listingTitle": "Modern 2-Bedroom Apartment in Downtown",
  "tenantId": "cmwfgzg7q0003ifeq7890abcd",
  "landlordId": "cmwfgzg7q0002ifeq9001abcd",
  "lastMessage": "Hello, are utilities included in the monthly rent?",
  "createdAt": "2026-11-14T11:00:00.000Z",
  "updatedAt": "2026-11-14T11:00:00.000Z"
}
```

---

### 2. List User Inquiry Threads
Retrieves all conversation threads where the user is either the tenant or the landlord.

- **Method**: `GET`
- **Path**: `/api/v1/inquiries/my-threads`
- **Access**: Bearer Token + Permission `inquiry:read`

**Success Response (`200 OK`):**
```json
[
  {
    "id": "6af77c859e5c18dd21ce834c",
    "listingId": "sample-listing-1",
    "listingTitle": "Modern 2-Bedroom Apartment in Downtown",
    "tenantId": "cmwfgzg7q0003ifeq7890abcd",
    "landlordId": "cmwfgzg7q0002ifeq9001abcd",
    "lastMessage": "Water and trash collection are included, electricity is separate.",
    "createdAt": "2026-11-14T11:00:00.000Z",
    "updatedAt": "2026-11-14T11:05:00.000Z"
  }
]
```

---

### 3. Get Thread Messages
Retrieves a thread and its chronological message history.

- **Method**: `GET`
- **Path**: `/api/v1/inquiries/thread/:threadId`
- **Access**: Bearer Token + Permission `inquiry:read`
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `threadId` | `string` | MongoDB ObjectId string |

**Success Response (`200 OK`):**
```json
{
  "id": "6af77c859e5c18dd21ce834c",
  "listingId": "sample-listing-1",
  "listingTitle": "Modern 2-Bedroom Apartment in Downtown",
  "tenantId": "cmwfgzg7q0003ifeq7890abcd",
  "landlordId": "cmwfgzg7q0002ifeq9001abcd",
  "lastMessage": "Water and trash collection are included, electricity is separate.",
  "createdAt": "2026-11-14T11:00:00.000Z",
  "updatedAt": "2026-11-14T11:05:00.000Z",
  "messages": [
    {
      "id": "6af77c859e5c18dd21ce834d",
      "senderId": "cmwfgzg7q0003ifeq7890abcd",
      "senderName": "Alice Tenant",
      "senderRole": "TENANT",
      "message": "Hello, are utilities included in the monthly rent?",
      "createdAt": "2026-11-14T11:00:00.000Z"
    },
    {
      "id": "6af77c859e5c18dd21ce834e",
      "senderId": "cmwfgzg7q0002ifeq9001abcd",
      "senderName": "John Landlord",
      "senderRole": "LANDLORD",
      "message": "Water and trash collection are included, electricity is separate.",
      "createdAt": "2026-11-14T11:05:00.000Z"
    }
  ]
}
```

---

### 4. Reply to Inquiry Thread
Sends a reply message to an active conversation thread.

- **Method**: `POST`
- **Path**: `/api/v1/inquiries/thread/:threadId/messages`
- **Access**: Bearer Token + Permission `inquiry:create`
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `threadId` | `string` | MongoDB ObjectId string |
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `message` | `string` | Yes | Reply message (1-2000 chars) |

**Request Example:**
```json
{
  "message": "Water and trash collection are included, electricity is separate."
}
```

**Success Response (`201 Created`):**
```json
{
  "id": "6af77c859e5c18dd21ce834e",
  "senderId": "cmwfgzg7q0002ifeq9001abcd",
  "senderName": "John Landlord",
  "senderRole": "LANDLORD",
  "message": "Water and trash collection are included, electricity is separate.",
  "createdAt": "2026-11-14T11:05:00.000Z"
}
```

---

## Expense & Financial Summary Endpoints (`/api/v1/expenses`)

### 1. Record New Expense
Records a building or maintenance expense.

- **Method**: `POST`
- **Path**: `/api/v1/expenses`
- **Access**: Bearer Token required
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `buildingId` | `string` | Yes | Target building ID |
  | `category` | `string` | Yes | `'MAINTENANCE'`, `'UTILITY'`, `'TAX'`, `'INSURANCE'`, `'OTHER'` |
  | `amount` | `number` | Yes | Expense amount (৳) >= 0 |
  | `date` | `string` | No | ISO date string (defaults to now) |
  | `description` | `string` | No | Details about the expense |

**Success Response (`201 Created`):**
```json
{
  "id": "cmwexp1234567890",
  "buildingId": "cmwbld1234567890",
  "category": "MAINTENANCE",
  "amount": 2500,
  "date": "2026-11-28T00:00:00.000Z",
  "description": "Generator servicing and diesel refill",
  "createdAt": "2026-11-28T15:00:00.000Z"
}
```

---

### 2. Get Financial Summary
Calculates total rent collected, total utility collections, total expenses (direct + maintenance work orders), outstanding dues, and net monthly income.

- **Method**: `GET`
- **Path**: `/api/v1/expenses/summary`
- **Access**: Bearer Token required
- **Query Parameters**:
  | Parameter | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `buildingId` | `string` | No | Filter financial summary by specific building |

**Success Response (`200 OK`):**
```json
{
  "totalRentCollected": 125000,
  "totalUtilitiesCollected": 18500,
  "totalExpenses": 24000,
  "netIncome": 119500,
  "outstandingRent": 15000,
  "outstandingUtilities": 3200,
  "expenseBreakdownByCategory": {
    "MAINTENANCE": 14000,
    "UTILITY": 5000,
    "TAX": 3000,
    "INSURANCE": 2000,
    "OTHER": 0
  }
}
```

---

## Notification Endpoints (`/api/v1/notifications`)

### 1. List Notifications
Lists user notifications and role broadcasts, with unread counters.

- **Method**: `GET`
- **Path**: `/api/v1/notifications`
- **Access**: Bearer Token required
- **Query Parameters**:
  | Parameter | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `type` | `string` | No | Filter by type (RENT_DUE, UTILITY_BILL, PAYMENT_CONFIRMED, MAINTENANCE_UPDATE, ANNOUNCEMENT, OVERDUE_ALERT) |
  | `unreadOnly` | `boolean` | No | Only return unread items |
  | `page` | `integer` | No | Page number (Default: 1) |
  | `limit` | `integer` | No | Limit per page (Default: 20) |

**Success Response (`200 OK`):**
```json
{
  "items": [
    {
      "id": "cmwnotif123",
      "userId": "cmwusr123",
      "role": "TENANT",
      "title": "Rent Due Reminder",
      "body": "December rent of ৳25,000 is due on 05 Dec 2026.",
      "type": "RENT_DUE",
      "readAt": null,
      "createdAt": "2026-11-28T09:00:00.000Z"
    }
  ],
  "total": 1,
  "unreadCount": 1,
  "page": 1,
  "limit": 20,
  "totalPages": 1
}
```

---

### 2. Send or Broadcast Notification
Allows administrators and owners to send individual or broadcast notifications.

- **Method**: `POST`
- **Path**: `/api/v1/notifications`
- **Access**: Bearer Token required
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `userId` | `string` | No | Direct recipient user ID |
  | `role` | `string` | No | Target role broadcast (`'TENANT'`, `'CARETAKER'`, `'LANDLORD'`, `'ALL'`) |
  | `title` | `string` | Yes | Notification title (2-200 chars) |
  | `body` | `string` | Yes | Notification body (2-2000 chars) |
  | `type` | `string` | No | Type of notification |
  | `broadcast` | `boolean` | No | Whether to broadcast to all matching users |

**Success Response (`201 Created`):**
```json
{
  "id": "cmwnotif123",
  "userId": "cmwusr123",
  "role": "ALL",
  "title": "Water Tank Cleaning Notice",
  "body": "The rooftop water tank will be cleaned this Saturday from 10:00 AM to 2:00 PM.",
  "type": "ANNOUNCEMENT",
  "readAt": null,
  "createdAt": "2026-11-28T10:00:00.000Z"
}
```

---

### 3. Mark Notification as Read
Marks a single notification as read.

- **Method**: `PATCH`
- **Path**: `/api/v1/notifications/:id/read`
- **Access**: Bearer Token required

**Success Response (`200 OK`):**
```json
{
  "id": "cmwnotif123",
  "userId": "cmwusr123",
  "role": null,
  "title": "Payment Confirmed",
  "body": "Payment of ৳25,000 via bKash was recorded.",
  "type": "PAYMENT_CONFIRMED",
  "readAt": "2026-11-28T15:30:00.000Z",
  "createdAt": "2026-11-28T10:00:00.000Z"
}
```

---

### 4. Mark All Notifications as Read
Marks all notifications for the authenticated user as read.

- **Method**: `POST`
- **Path**: `/api/v1/notifications/read-all`
- **Access**: Bearer Token required

**Success Response (`200 OK`):**
```json
{
  "message": "All notifications marked as read"
}
```

---

## Rent Records & Billing Endpoints (`/api/v1/rent`)

### 1. Create or Generate Rent Bill
Generates a monthly rent bill for a unit. Includes smart relational auto-provisioning:
- Resolves `unitId` by unit CUID or human-readable `unitNumber` (e.g. `"Unit 1A"`). If no units exist in the system or under the landlord, automatically provisions a default building, floor, and unit.
- Resolves `tenantId` by active tenancy or automatically links the demo/active tenant account.
- Idempotent: If a bill already exists for the same `unitId` and `month`, updates the amount and due date.
- Clears Redis rent cache (`cache:rent:*`).

- **Method**: `POST`
- **Path**: `/api/v1/rent`
- **Access**: Bearer Token + Permission `rent:create`
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `unitId` | `string` | Yes | Unit CUID or unit name/number (e.g. `"Unit 1A"`) |
  | `month` | `string` | Yes | Billing month in `YYYY-MM` format |
  | `amount` | `number` | Yes | Monthly rent amount (৳) >= 0 |
  | `dueDate` | `string` | No | Due date in ISO format |
  | `tenantId` | `string` | No | Tenant ID or omitted for auto-resolution |

**Request Example:**
```json
{
  "unitId": "Unit 1A",
  "month": "2026-11",
  "amount": 9000,
  "dueDate": "2026-11-30"
}
```

**Success Response (`201 Created`):**
```json
{
  "id": "cmwrent1234567890",
  "unitId": "cmwunit1234567890",
  "tenantId": "cmwtenant1234567890",
  "month": "2026-11",
  "amount": 9000,
  "status": "UNPAID",
  "paidAmount": 0,
  "dueDate": "2026-11-30T00:00:00.000Z",
  "paidAt": null,
  "receiptUrl": null,
  "createdAt": "2026-11-29T17:40:00.000Z",
  "updatedAt": "2026-11-29T17:40:00.000Z",
  "unitNumber": "Unit 1A",
  "tenantName": "Alice Tenant"
}
```

**Error Responses:**
- `400 Bad Request` (Invalid payload or foreign key failure):
  ```json
  {
    "statusCode": 400,
    "error": "Bad Request",
    "message": "Invalid reference: the specified referenced record does not exist"
  }
  ```
- `401 Unauthorized`:
  ```json
  {
    "statusCode": 401,
    "error": "Unauthorized",
    "message": "Authorization token is missing or expired"
  }
  ```
- `403 Forbidden`:
  ```json
  {
    "statusCode": 403,
    "error": "Forbidden",
    "message": "Insufficient permissions: missing [rent:create]"
  }
  ```

---

### 2. List Rent Records
Retrieves paginated rent billing records with unit and tenant details. Results are cached in Redis (`cache:rent:*`).

- **Method**: `GET`
- **Path**: `/api/v1/rent`
- **Access**: Bearer Token required
- **Query Parameters**:
  | Parameter | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `unitId` | `string` | No | Filter by unit ID |
  | `tenantId` | `string` | No | Filter by tenant ID (or `"current"` for logged-in tenant) |
  | `month` | `string` | No | Filter by month (`YYYY-MM`) |
  | `status` | `string` | No | Filter by status (`UNPAID`, `PARTIAL`, `PAID`) |
  | `page` | `integer` | No | Page number (Default: 1) |
  | `limit` | `integer` | No | Records per page (Default: 10, Max: 100) |

**Success Response (`200 OK`):**
```json
{
  "items": [
    {
      "id": "cmwrent1234567890",
      "unitId": "cmwunit1234567890",
      "tenantId": "cmwtenant1234567890",
      "month": "2026-11",
      "amount": 9000,
      "status": "UNPAID",
      "paidAmount": 0,
      "dueDate": "2026-11-30T00:00:00.000Z",
      "paidAt": null,
      "receiptUrl": null,
      "createdAt": "2026-11-29T17:40:00.000Z",
      "updatedAt": "2026-11-29T17:40:00.000Z",
      "unitNumber": "Unit 1A",
      "tenantName": "Alice Tenant"
    }
  ],
  "total": 1,
  "page": 1,
  "limit": 10,
  "totalPages": 1
}
```

---

### 3. Get Rent Record by ID
Retrieves a single rent record by ID with attached unit and tenant metadata.

- **Method**: `GET`
- **Path**: `/api/v1/rent/:id`
- **Access**: Bearer Token required
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `id` | `string` | Rent Record CUID |

**Success Response (`200 OK`):**
```json
{
  "id": "cmwrent1234567890",
  "unitId": "cmwunit1234567890",
  "tenantId": "cmwtenant1234567890",
  "month": "2026-11",
  "amount": 9000,
  "status": "UNPAID",
  "paidAmount": 0,
  "dueDate": "2026-11-30T00:00:00.000Z",
  "paidAt": null,
  "receiptUrl": null,
  "createdAt": "2026-11-29T17:40:00.000Z",
  "updatedAt": "2026-11-29T17:40:00.000Z",
  "unitNumber": "Unit 1A",
  "tenantName": "Alice Tenant"
}
```

**Error Responses:**
- `404 Not Found`:
  ```json
  {
    "statusCode": 404,
    "error": "Not Found",
    "message": "Rent record not found"
  }
  ```

---

### 4. Update Rent Record
Updates an existing rent record's payment status, amount, or due date. Supports both `PUT` and `PATCH`.

- **Method**: `PUT` / `PATCH`
- **Path**: `/api/v1/rent/:id`
- **Access**: Bearer Token + Permission `rent:update`
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `id` | `string` | Rent Record CUID |
- **Request Body**:
  | Field | Type | Required | Description |
  | :--- | :--- | :--- | :--- |
  | `status` | `string` | No | `'PAID'`, `'PARTIAL'`, or `'UNPAID'` |
  | `amount` | `number` | No | Updated amount or paid amount |
  | `dueDate` | `string` | No | Updated due date (ISO string) |

**Request Example:**
```json
{
  "status": "PAID"
}
```

**Success Response (`200 OK`):**
```json
{
  "id": "cmwrent1234567890",
  "unitId": "cmwunit1234567890",
  "tenantId": "cmwtenant1234567890",
  "month": "2026-11",
  "amount": 9000,
  "status": "PAID",
  "paidAmount": 9000,
  "dueDate": "2026-11-30T00:00:00.000Z",
  "paidAt": "2026-11-29T17:45:00.000Z",
  "receiptUrl": null,
  "createdAt": "2026-11-29T17:40:00.000Z",
  "updatedAt": "2026-11-29T17:45:00.000Z",
  "unitNumber": "Unit 1A",
  "tenantName": "Alice Tenant"
}
```

---

### 5. Delete Rent Record
Deletes a rent record by ID and invalidates the Redis rent cache.

- **Method**: `DELETE`
- **Path**: `/api/v1/rent/:id`
- **Access**: Bearer Token + Permission `rent:delete`
- **URL Parameters**:
  | Parameter | Type | Description |
  | :--- | :--- | :--- |
  | `id` | `string` | Rent Record CUID |

**Success Response (`200 OK`):**
```json
{
  "message": "Rent record deleted successfully"
}
```


