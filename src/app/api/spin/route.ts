import { NextResponse } from "next/server";
import { z } from "zod";
import { normalizeIndianMobile } from "@/lib/format";
import { GameError, spinForMobile } from "@/lib/game";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const dynamic = "force-dynamic";

const spinSchema = z
  .object({
    mobile: z.string().max(20),
    acceptedRules: z.literal(true),
  })
  .strict();

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const limit = rateLimit(`spin:${ip}`, 20, 60 * 1000);
  if (!limit.success) {
    return NextResponse.json(
      { ok: false, code: "RATE_LIMITED", error: "Too many tries. Please wait a minute and try again." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, code: "INVALID_INPUT", error: "Invalid request." }, { status: 400 });
  }

  // Only the mobile number and rule acceptance are accepted from the browser.
  const parsed = spinSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        code: "INVALID_INPUT",
        error: "Enter a valid mobile number and accept the game rules to play.",
      },
      { status: 400 },
    );
  }

  const mobile = normalizeIndianMobile(parsed.data.mobile);
  if (!mobile) {
    return NextResponse.json(
      { ok: false, code: "INVALID_MOBILE", error: "Enter a valid 10-digit Indian mobile number." },
      { status: 400 },
    );
  }

  try {
    const result = await spinForMobile(mobile);
    return NextResponse.json(
      { ok: true, result },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    if (error instanceof GameError) {
      return NextResponse.json(
        { ok: false, code: error.code, error: error.message },
        { status: error.status },
      );
    }
    console.error("[api/spin] Spin failed:", error);
    return NextResponse.json(
      { ok: false, code: "SERVER_ERROR", error: "Something went wrong. Please try again in a moment." },
      { status: 500 },
    );
  }
}
