import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, isSameOriginRequest } from "@/lib/auth";
import { getRewardByCode } from "@/lib/redeem";

export const dynamic = "force-dynamic";

const verifySchema = z.object({ code: z.string().trim().min(3).max(32) }).strict();

export async function POST(request: Request) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, error: "Invalid request origin." }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = verifySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Enter a coupon code." }, { status: 400 });
  }

  try {
    const reward = await getRewardByCode(parsed.data.code);
    if (!reward) {
      return NextResponse.json({ ok: false, error: "No reward found for this code." }, { status: 404 });
    }
    return NextResponse.json({ ok: true, reward }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[api/admin/rewards/verify] Lookup failed:", error);
    return NextResponse.json({ ok: false, error: "Could not check this code." }, { status: 500 });
  }
}

export const runtime = "nodejs";
