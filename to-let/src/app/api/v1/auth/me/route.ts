import { NextResponse, type NextRequest } from "next/server";
export async function GET(req: NextRequest) {
  const session = req.cookies.get("tolet_session")?.value || req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  try {
    const res = await fetch("http://localhost:3000/api/v1/auth/me", {
      headers: { Authorization: `Bearer ${session}`, Cookie: `tolet_session=${session}` },
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Session expired." }, { status: 401 });
  }
}
