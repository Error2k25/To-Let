import { NextResponse, type NextRequest } from "next/server";
import { BACKEND_URL } from "../../../../../../lib/backendUrl";
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = req.cookies.get("tolet_session")?.value || req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  const res = await fetch(`${BACKEND_URL}/api/v1/buildings/${id}`, {
    headers: { Authorization: `Bearer ${session}`, Cookie: `tolet_session=${session}` },
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = req.cookies.get("tolet_session")?.value || req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  const body = await req.json();
  const res = await fetch(`${BACKEND_URL}/api/v1/buildings/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${session}`, Cookie: `tolet_session=${session}` },
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = req.cookies.get("tolet_session")?.value || req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!session) return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  const { id } = await params;
  const res = await fetch(`${BACKEND_URL}/api/v1/buildings/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${session}`, Cookie: `tolet_session=${session}` },
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
