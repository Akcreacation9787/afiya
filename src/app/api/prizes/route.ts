import { NextResponse } from "next/server";
import { getPublicGameConfig } from "@/lib/game";
import { toPublicPrize } from "@/lib/prizes";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  try {
    const config = await getPublicGameConfig();
    return NextResponse.json(
      {
        ok: true,
        prizes: config.prizes.map(toPublicPrize),
        gameEnabled: config.gameEnabled,
        redemptionDays: config.redemptionDays,
      },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch (error) {
    console.error("[api/prizes] Failed to load prizes:", error);
    return NextResponse.json(
      { ok: false, error: "Unable to load the wheel right now." },
      { status: 500 },
    );
  }
}
