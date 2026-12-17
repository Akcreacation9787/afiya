import { NextResponse } from "next/server";
import { z } from "zod";
import { getAdminSession, isSameOriginRequest } from "@/lib/auth";
import { redeemReward } from "@/lib/redeem";

export const dynamic = "force-dynamic";

const redeemSchema = z.object({ code: z.string().trim().min(3).max(32) }).strict();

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

  const parsed = redeemSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Enter a coupon code." }, { status: 400 });
  }

  try {
    const outcome = await redeemReward(parsed.data.code, session.id);
    if (outcome.ok) {
      return NextResponse.json(
        { ok: true, reward: outcome.reward, message: "Reward marked as redeemed." },
        { headers: { "Cache-Control": "no-store" } },
      );
    }

    const status = outcome.code === "NOT_FOUND" ? 404 : 409;
    return NextResponse.json(
      { ok: false, code: outcome.code, error: outcome.error, reward: outcome.reward },
      { status, headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[api/admin/rewards/redeem] Redeem failed:", error);
    return NextResponse.json({ ok: false, error: "Could not redeem this reward." }, { status: 500 });
  }
}

export const runtime = "nodejs";
