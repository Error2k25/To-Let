import { NextResponse, type NextRequest } from "next/server";

const PROTECTED_ROUTES = ["/admin", "/owner", "/caretaker", "/tenant"];
const AUTH_ROUTES = ["/login", "/register", "/forgot-password", "/reset-password"];

// Maps both backend DB role names (ADMIN, LANDLORD, CARETAKER, TENANT)
// and frontend display role names to their home dashboards.
const ROLE_PATH_PREFIX: Record<string, string> = {
  // Backend roles
  ADMIN: "/admin/dashboard",
  LANDLORD: "/owner/dashboard",
  CARETAKER: "/caretaker/dashboard",
  TENANT: "/tenant/dashboard",
  // Lowercase / aliases
  platform_admin: "/admin/dashboard",
  admin: "/admin/dashboard",
  owner: "/owner/dashboard",
  landlord: "/owner/dashboard",
  caretaker: "/caretaker/dashboard",
  tenant: "/tenant/dashboard",
  renter: "/tenant/dashboard",
};

// Route prefix to allowed roles
const ROUTE_ALLOWED_ROLES: Record<string, string[]> = {
  "/admin": ["ADMIN", "platform_admin", "admin"],
  "/owner": ["ADMIN", "LANDLORD", "owner", "landlord"],
  "/caretaker": ["ADMIN", "CARETAKER", "caretaker"],
  "/tenant": ["ADMIN", "TENANT", "tenant", "renter"],
};

function isProtectedRoute(pathname: string): boolean {
  return PROTECTED_ROUTES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function isAuthRoute(pathname: string): boolean {
  return AUTH_ROUTES.some((p) => pathname === p);
}

export async function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip static assets and Next.js internals
  if (
    pathname.startsWith("/_next") ||
    pathname === "/favicon.ico" ||
    pathname.startsWith("/icon") ||
    pathname.startsWith("/opengraph-image")
  ) {
    return NextResponse.next();
  }

  // Forward the HttpOnly session cookie as a Bearer token to the backend.
  const sessionCookie = req.cookies.get("tolet_session");
  const requestHeaders = new Headers(req.headers);
  if (sessionCookie?.value) {
    requestHeaders.set("Authorization", `Bearer ${sessionCookie.value}`);
  }

  // Validate session by calling backend /auth/me for protected routes or auth pages
  let sessionRole: string | null = null;
  if (sessionCookie?.value && (isProtectedRoute(pathname) || isAuthRoute(pathname))) {
    try {
      const meRes = await fetch("http://localhost:3000/api/v1/auth/me", {
        headers: {
          Authorization: `Bearer ${sessionCookie.value}`,
          Cookie: `tolet_session=${sessionCookie.value}`,
        },
        cache: "no-store",
      });
      if (meRes.ok) {
        const me = await meRes.json();
        sessionRole = me.role;
      }
    } catch {
      // Backend unreachable or invalid session
    }
  }

  // Auth routes (/login, /register, etc.): redirect already-authenticated users to their dashboard
  if (isAuthRoute(pathname) && sessionRole) {
    const target = ROLE_PATH_PREFIX[sessionRole] || "/";
    return NextResponse.redirect(new URL(target, req.url));
  }

  // Protected routes: require valid session and matching role
  if (isProtectedRoute(pathname)) {
    if (!sessionRole) {
      const loginUrl = new URL("/login", req.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Check if user has permission for this route prefix
    const matchedPrefix = PROTECTED_ROUTES.find(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
    );

    if (matchedPrefix) {
      const allowedRoles = ROUTE_ALLOWED_ROLES[matchedPrefix] || [];
      const isAllowed = allowedRoles.includes(sessionRole) || sessionRole === "ADMIN" || sessionRole === "platform_admin";
      if (!isAllowed) {
        const target = ROLE_PATH_PREFIX[sessionRole] || "/";
        return NextResponse.redirect(new URL(target, req.url));
      }
    }
  }

  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icon|opengraph-image|favicon|robots.txt|sitemap.xml).*)"],
};
