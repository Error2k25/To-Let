import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_URL } from "../../../../../lib/backendUrl";
export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const res = await fetch(`${BACKEND_URL}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
    });
    const data = await res.json();
    const res2 = NextResponse.json(data, { status: res.status });
    if (data.token) {
      const isHttps = req.headers.get("x-forwarded-proto") === "https" || req.nextUrl.protocol === "https:";
      res2.cookies.set("tolet_session", data.token, {
        httpOnly: true,
        secure: isHttps,
        sameSite: "lax",
        path: "/",
        maxAge: 7 * 24 * 60 * 60,
      });
    }
    return res2;
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Login failed." }, { status: 500 });
  }
}
