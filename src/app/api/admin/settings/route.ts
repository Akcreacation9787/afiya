import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { settings } from "@/db/schema";
import { getAdminSession, isSameOriginRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

const settingsSchema = z
  .object({
    gameEnabled: z.boolean(),
    redemptionDays: z.coerce
      .number()
      .int("Use a whole number of days.")
      .min(1, "Use at least 1 day.")
      .max(60, "Use at most 60 days."),
  })
  .strict();

export async function PATCH(request: Request) {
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

  const parsed = settingsSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid settings." },
      { status: 400 },
    );
  }

  try {
    const db = getDb();
    const entries: [string, string][] = [
      ["game_enabled", parsed.data.gameEnabled ? "true" : "false"],
      ["redemption_days", String(parsed.data.redemptionDays)],
    ];

    for (const [key, value] of entries) {
      const existing = await db.select().from(settings).where(eq(settings.key, key)).limit(1);
      if (existing.length > 0) {
        await db.update(settings).set({ value }).where(eq(settings.key, key));
      } else {
        await db.insert(settings).values({ key, value });
      }
    }

    return NextResponse.json({ ok: true, settings: parsed.data }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[api/admin/settings] Update failed:", error);
    return NextResponse.json({ ok: false, error: "Could not save settings." }, { status: 500 });
  }
}

export const runtime = "nodejs";
