import type { Metadata } from "next";
import { getAllPrizesAdmin } from "@/lib/admin-data";
import { getSettingsMap, parseRedemptionDays } from "@/lib/game";
import type { PrizeView } from "@/lib/admin-types";
import { PrizeManager } from "@/components/admin/prize-manager";

export const metadata: Metadata = { title: "Prizes & Winning Chances" };
export const dynamic = "force-dynamic";

export default async function AdminPrizesPage() {
  const [prizeRows, settingsMap] = await Promise.all([getAllPrizesAdmin(), getSettingsMap()]);

  const initialPrizes: PrizeView[] = prizeRows.map((prize) => ({
    id: prize.id,
    prizeKey: prize.prizeKey,
    name: prize.name,
    description: prize.description,
    icon: prize.icon,
    color: prize.color,
    textColor: prize.textColor,
    weight: prize.weight,
    isWin: prize.isWin,
    isActive: prize.isActive,
    sortOrder: prize.sortOrder,
  }));

  return (
    <PrizeManager
      initialPrizes={initialPrizes}
      initialSettings={{
        gameEnabled: settingsMap.game_enabled !== "false",
        redemptionDays: parseRedemptionDays(settingsMap.redemption_days),
      }}
    />
  );
}
