import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_URL } from "../../../../../lib/backendUrl";

async function clearSessionAndRespond(req: NextRequest) {
  const sessionCookie = req.cookies.get("tolet_session")?.value;
  if (sessionCookie) {
    try {
      await fetch(`${BACKEND_URL}/api/v1/auth/logout`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${sessionCookie}`,
        },
      });
    } catch {
      // Backend best effort
    }
  }

  const accept = req.headers.get("accept") || "";
  const isHtml = accept.includes("text/html");

  if (isHtml) {
    const res = NextResponse.redirect(new URL("/login", req.url), 303);
    res.cookies.set("tolet_session", "", { httpOnly: true, path: "/", maxAge: 0 });
    return res;
  }

  const res = NextResponse.json({ ok: true, message: "Logged out." });
  res.cookies.set("tolet_session", "", { httpOnly: true, path: "/", maxAge: 0 });
  return res;
}

export async function POST(req: NextRequest) {
  return clearSessionAndRespond(req);
}

export async function GET(req: NextRequest) {
  return clearSessionAndRespond(req);
}
