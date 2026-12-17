import { NextResponse } from "next/server";
import { getAllPrizesAdmin } from "@/lib/admin-data";
import { getAdminSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });

  try {
    const prizes = await getAllPrizesAdmin();
    return NextResponse.json({ ok: true, prizes }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[api/admin/prizes] Failed to load prizes:", error);
    return NextResponse.json({ ok: false, error: "Could not load prizes." }, { status: 500 });
  }
}

export async function POST() {
  // Prizes are edited in place through PATCH /api/admin/prizes/[id].
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  return NextResponse.json({ ok: false, error: "Use PATCH on a prize." }, { status: 405 });
}

export const runtime = "nodejs";
