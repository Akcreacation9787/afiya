import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/db";
import { prizes } from "@/db/schema";
import { getAdminSession, isSameOriginRequest } from "@/lib/auth";

export const dynamic = "force-dynamic";

const prizeSchema = z
  .object({
    name: z.string().trim().min(2, "Name is too short.").max(60, "Name is too long."),
    description: z.string().trim().min(2, "Description is too short.").max(160, "Description is too long."),
    icon: z.string().trim().min(1, "Add an icon.").max(8, "Use one emoji or a few letters."),
    weight: z.coerce.number().int("Use a whole number.").min(0, "Minimum is 0%.").max(10000, "Maximum is 100%."),
    isWin: z.boolean(),
    isActive: z.boolean(),
  })
  .strict();

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ ok: false, error: "Unauthorized." }, { status: 401 });
  if (!isSameOriginRequest(request)) {
    return NextResponse.json({ ok: false, error: "Invalid request origin." }, { status: 403 });
  }

  const id = Number((await context.params).id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ ok: false, error: "Invalid prize id." }, { status: 400 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid request." }, { status: 400 });
  }

  const parsed = prizeSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Invalid prize settings.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }

  try {
    const db = getDb();
    const allPrizes = await db.select().from(prizes);
    const current = allPrizes.find((prize) => prize.id === id);
    if (!current) {
      return NextResponse.json({ ok: false, error: "Prize not found." }, { status: 404 });
    }

    const proposed = allPrizes.map((prize) => (prize.id === id ? { ...prize, ...parsed.data } : prize));
    const active = proposed.filter((prize) => prize.isActive);
    if (active.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Keep at least two prizes active so the wheel can spin." },
        { status: 400 },
      );
    }
    if (active.reduce((sum, prize) => sum + prize.weight, 0) <= 0) {
      return NextResponse.json(
        { ok: false, error: "At least one active prize must have a winning percentage above 0%." },
        { status: 400 },
      );
    }

    await db
      .update(prizes)
      .set({
        name: parsed.data.name,
        description: parsed.data.description,
        icon: parsed.data.icon,
        weight: parsed.data.weight,
        isWin: parsed.data.isWin,
        isActive: parsed.data.isActive,
      })
      .where(eq(prizes.id, id));

    const [updated] = await db.select().from(prizes).where(eq(prizes.id, id)).limit(1);
    return NextResponse.json({ ok: true, prize: updated }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("[api/admin/prizes/:id] Update failed:", error);
    return NextResponse.json({ ok: false, error: "Could not save this prize." }, { status: 500 });
  }
}

export const runtime = "nodejs";
