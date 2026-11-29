"use client";

import { useEffect, useState } from "react";
import { apiRequest, ApiError } from "./api";

export type Role = "renter" | "owner" | "admin" | "caretaker";
export type ApiRole = "TENANT" | "LANDLORD" | "ADMIN" | "CARETAKER";

export function getRoleDashboard(role?: string): string {
  switch (role?.toUpperCase()) {
    case "ADMIN":
      return "/admin/dashboard";
    case "LANDLORD":
    case "OWNER":
      return "/owner/dashboard";
    case "CARETAKER":
      return "/caretaker/dashboard";
    case "TENANT":
    case "RENTER":
    default:
      return "/tenant/dashboard";
  }
}

export interface BackendUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: string;
  isActive: boolean;
  isVerified: boolean;
  role: string;
  permissions?: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface Session {
  id: string;
  name: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  role: Role;
  apiRole: ApiRole;
  isActive: boolean;
  isVerified: boolean;
  permissions: string[];
  createdAt: string;
  updatedAt?: string;
}

const SESSION = "tolet:session";

export function toApiRole(role?: Role | ApiRole | string): ApiRole {
  const r = role?.toUpperCase();
  if (r === "ADMIN") return "ADMIN";
  if (r === "CARETAKER") return "CARETAKER";
  if (r === "OWNER" || r === "LANDLORD") return "LANDLORD";
  return "TENANT";
}

export function toDisplayRole(role?: Role | ApiRole | string): Role {
  const r = role?.toUpperCase();
  if (r === "ADMIN") return "admin";
  if (r === "CARETAKER") return "caretaker";
  if (r === "LANDLORD" || r === "OWNER") return "owner";
  return "renter";
}

export function toSession(user: BackendUser): Session {
  const firstName = user.firstName || "";
  const lastName = user.lastName || "";
  const name = `${firstName} ${lastName}`.trim() || user.email;
  const apiRole = toApiRole(user.role);
  const role = toDisplayRole(user.role);

  return {
    id: user.id,
    name,
    firstName,
    lastName,
    email: user.email,
    phone: user.phone,
    role,
    apiRole,
    isActive: user.isActive,
    isVerified: user.isVerified,
    permissions: user.permissions || [],
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

/**
 * 1. Register User
 * POST /api/v1/auth/register
 */
export async function register(input: {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  password: string;
  role?: Role | ApiRole;
}) {
  try {
    const res = await apiRequest<{
      message: string;
      userId: string;
      phone: string;
      isVerified: boolean;
    }>("/auth/register", {
      method: "POST",
      body: JSON.stringify({
        firstName: input.firstName.trim(),
        lastName: input.lastName.trim(),
        email: input.email.trim().toLowerCase(),
        phone: input.phone.trim(),
        password: input.password,
        role: toApiRole(input.role),
      }),
    });

    return {
      ok: true,
      userId: res.userId,
      phone: res.phone,
      message: res.message,
    } as const;
  } catch (err) {
    const message = err instanceof ApiError ? err.message : "Failed to register. Please try again.";
    return { error: message } as const;
  }
}

/**
 * 2. Verify Phone OTP (sets HttpOnly session cookie)
 * POST /api/v1/auth/verify-otp
 */
export async function verifyOtp(phone: string, otp: string) {
  try {
    const res = await apiRequest<{
      token: string;
      user: BackendUser;
    }>("/auth/verify-otp", {
      method: "POST",
      body: JSON.stringify({
        phone: phone.trim(),
        otp: otp.trim(),
      }),
    });

    const session = toSession(res.user);
    writeStoredSession(session);

    return { ok: true, user: session } as const;
  } catch (err) {
    const message = err instanceof ApiError ? err.message : "Invalid verification code. Please try again.";
    return { error: message } as const;
  }
}

/** Backward compatibility alias */
export async function verifyCode(code: string, phone?: string) {
  if (!phone) {
    const current = readStoredSession();
    if (!current?.phone) {
      return { error: "Phone number required for verification." } as const;
    }
    phone = current.phone;
  }
  return verifyOtp(phone, code);
}

/**
 * 3. Resend Phone OTP
 * POST /api/v1/auth/resend-otp
 */
export async function resendOtp(phone: string) {
  try {
    const res = await apiRequest<{ message: string }>("/auth/resend-otp", {
      method: "POST",
      body: JSON.stringify({ phone: phone.trim() }),
    });
    return { ok: true, message: res.message } as const;
  } catch (err) {
    const message = err instanceof ApiError ? err.message : "Unable to resend verification code.";
    return { error: message } as const;
  }
}

/**
 * 4. Login User (sets HttpOnly session cookie)
 * POST /api/v1/auth/login
 */
export async function logIn(email: string, password: string) {
  try {
    const res = await apiRequest<{
      token: string;
      user: BackendUser;
    }>("/auth/login", {
      method: "POST",
      body: JSON.stringify({
        email: email.trim().toLowerCase(),
        password,
      }),
    });

    const session = toSession(res.user);
    writeStoredSession(session);

    return { ok: true, user: session } as const;
  } catch (err) {
    if (err instanceof ApiError) {
      if (err.statusCode === 403 && (err.requiresVerification || err.message.toLowerCase().includes("verify"))) {
        return {
          error: err.message,
          requiresVerification: true,
          phone: err.phone,
        } as const;
      }
      return { error: err.message } as const;
    }
    return { error: "Invalid email or password" } as const;
  }
}

/**
 * 5. Get Authenticated Profile (reads HttpOnly cookie server-side)
 * GET /api/v1/auth/me
 */
export async function getMe() {
  try {
    const res = await apiRequest<BackendUser>("/auth/me");
    const session = toSession(res);
    writeStoredSession(session);
    return { ok: true, user: session } as const;
  } catch (err) {
    if (err instanceof ApiError && err.statusCode === 401) {
      removeStoredSession();
    }
    const message = err instanceof ApiError ? err.message : "Failed to load profile.";
    return { error: message } as const;
  }
}

/**
 * 6. Logout (clears HttpOnly session cookie)
 * POST /api/v1/auth/logout
 */
export async function logOut() {
  try {
    await apiRequest<{ message: string }>("/auth/logout", {
      method: "POST",
    });
  } catch {
    // Best-effort remote revocation
  } finally {
    removeStoredSession();
    if (typeof document !== "undefined") {
      document.cookie = "tolet_session=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT";
    }
  }
  return { ok: true } as const;
}

/**
 * 7. Change Password
 * POST /api/v1/auth/change-password
 */
export async function changePassword(currentPassword: string, newPassword: string) {
  try {
    await apiRequest<{ message: string }>("/auth/change-password", {
      method: "POST",
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    removeStoredSession();
    return { ok: true, message: "Password changed. Please log in again." } as const;
  } catch (err) {
    const message = err instanceof ApiError ? err.message : "Failed to change password.";
    return { error: message } as const;
  }
}

/**
 * 8. Forgot Password (Request SMS OTP)
 * POST /api/v1/auth/forgot-password
 */
export async function forgotPassword(phone: string) {
  try {
    const res = await apiRequest<{ message: string }>("/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ phone: phone.trim() }),
    });
    return { ok: true, message: res.message } as const;
  } catch (err) {
    const message = err instanceof ApiError ? err.message : "Failed to send password reset code.";
    return { error: message } as const;
  }
}

/**
 * 9. Reset Password (Verify OTP & Set New Password)
 * POST /api/v1/auth/reset-password
 */
export async function resetPassword(input: {
  phone: string;
  otp: string;
  newPassword: string;
}) {
  try {
    const res = await apiRequest<{ message: string }>("/auth/reset-password", {
      method: "POST",
      body: JSON.stringify({
        phone: input.phone.trim(),
        otp: input.otp.trim(),
        newPassword: input.newPassword,
      }),
    });
    return { ok: true, message: res.message } as const;
  } catch (err) {
    const message = err instanceof ApiError ? err.message : "Failed to reset password.";
    return { error: message } as const;
  }
}

/**
 * User Profile Endpoints (/api/v1/users)
 * 1. Get Profile
 * GET /api/v1/users/profile
 */
export async function getProfile() {
  try {
    const res = await apiRequest<BackendUser>("/users/profile");
    return { ok: true, profile: res } as const;
  } catch (err) {
    const message = err instanceof ApiError ? err.message : "Failed to fetch user profile.";
    return { error: message } as const;
  }
}

/**
 * 2. Update Profile
 * PUT /api/v1/users/profile
 */
export async function updateProfile(data: {
  firstName?: string;
  lastName?: string;
  phone?: string;
}) {
  try {
    const res = await apiRequest<BackendUser>("/users/profile", {
      method: "PUT",
      body: JSON.stringify(data),
    });

    const current = readStoredSession();
    if (current) {
      const updated = toSession({
        ...current,
        firstName: res.firstName,
        lastName: res.lastName,
        phone: res.phone,
        email: res.email,
        isActive: res.isActive,
        isVerified: res.isVerified,
        role: res.role,
        createdAt: res.createdAt,
        updatedAt: res.updatedAt,
      });
      writeStoredSession(updated);
    }

    return { ok: true, profile: res } as const;
  } catch (err) {
    const message = err instanceof ApiError ? err.message : "Failed to update profile.";
    return { error: message } as const;
  }
}

/** Client-side session mirror (non-sensitive display data only; the real session is the HttpOnly cookie). */
function writeStoredSession(session: Session): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(SESSION, JSON.stringify(session));
  } catch {}
  window.dispatchEvent(new Event("tolet:auth-change"));
  window.dispatchEvent(new Event("tolet-storage"));
}

function readStoredSession(): Session | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}

function removeStoredSession(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(SESSION);
  } catch {}
  window.dispatchEvent(new Event("tolet:auth-change"));
  window.dispatchEvent(new Event("tolet-storage"));
}

export function useAccount(): Session | null {
  const [account, setAccount] = useState<Session | null>(null);

  // Hydrate session from localStorage on the client only, so SSR and client
  // render the same initial HTML (avoids hydration mismatch).
  useEffect(() => {
    const stored = readStoredSession();
    if (stored) {
      setAccount(stored);
      getMe().then((res) => {
        if ("ok" in res && res.ok) {
          writeStoredSession(res.user);
          setAccount(res.user);
        }
      });
    }
  }, []);

  return account;
}
