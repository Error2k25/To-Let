import { NextResponse, type NextRequest } from "next/server";
export async function POST(req: NextRequest) {
  try {
    const { phone, otp, newPassword } = await req.json();
    const res = await fetch("http://localhost:3000/api/v1/auth/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ phone, otp, newPassword }),
    });
    const data = await res.json();
    return NextResponse.json(data, { status: res.status });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Reset password failed." }, { status: 500 });
  }
}
