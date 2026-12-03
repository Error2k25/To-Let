import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_URL } from "../../../../../lib/backendUrl";
export async function POST(req: NextRequest) {
  try {
    const { phone } = await req.json();
    const res = await fetch(`${BACKEND_URL}/api/v1/auth/resend-otp`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone }),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Resend failed." }, { status: 500 });
  }
}
