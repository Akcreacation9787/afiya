import type { Metadata } from "next";
import { getAllRewards } from "@/lib/redeem";
import { expireCoupons } from "@/lib/game";
import { serializeReward } from "@/lib/admin-types";
import { RewardsManager } from "@/components/admin/rewards-manager";

export const metadata: Metadata = { title: "Rewards & Redemption" };
export const dynamic = "force-dynamic";

export default async function AdminRewardsPage() {
  await expireCoupons();
  const rewards = await getAllRewards();
  return <RewardsManager initialRewards={rewards.map(serializeReward)} />;
}
