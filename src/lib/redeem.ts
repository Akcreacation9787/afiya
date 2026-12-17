import { desc, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { coupons, customers, prizes } from "@/db/schema";
import { expireCoupons } from "./game";
import type { CouponStatus } from "./game-types";

export type RewardRecord = {
  id: number;
  code: string;
  status: CouponStatus;
  expiresAt: Date;
  redeemedAt: Date | null;
  redeemedByAdminId: number | null;
  createdAt: Date;
  customerId: number;
  spinId: number;
  prizeId: number;
  mobile: string;
  prizeName: string;
  prizeIcon: string;
  prizeDescription: string;
  prizeColor: string;
  prizeIsWin: boolean;
};

export type RedeemOutcome =
  | { ok: true; reward: RewardRecord }
  | {
      ok: false;
      code: "NOT_FOUND" | "ALREADY_REDEEMED" | "EXPIRED";
      error: string;
      reward: RewardRecord | null;
    };

/** Accept typed codes with spaces, lowercase letters, or missing hyphens. */
export function normalizeCouponCode(input: string): string {
  const compact = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  if (compact.length === 11 && compact.startsWith("AFY")) {
    return `AFY-${compact.slice(3, 7)}-${compact.slice(7, 11)}`;
  }
  return input.trim().toUpperCase();
}

const rewardSelection = {
  id: coupons.id,
  code: coupons.code,
  status: coupons.status,
  expiresAt: coupons.expiresAt,
  redeemedAt: coupons.redeemedAt,
  redeemedByAdminId: coupons.redeemedByAdminId,
  createdAt: coupons.createdAt,
  customerId: coupons.customerId,
  spinId: coupons.spinId,
  prizeId: coupons.prizeId,
  mobile: customers.mobile,
  prizeName: prizes.name,
  prizeIcon: prizes.icon,
  prizeDescription: prizes.description,
  prizeColor: prizes.color,
  prizeIsWin: prizes.isWin,
};

export async function getRewardByCode(codeInput: string): Promise<RewardRecord | null> {
  const code = normalizeCouponCode(codeInput);
  if (!code) return null;

  const db = getDb();
  const [row] = await db
    .select(rewardSelection)
    .from(coupons)
    .innerJoin(customers, eq(coupons.customerId, customers.id))
    .innerJoin(prizes, eq(coupons.prizeId, prizes.id))
    .where(eq(coupons.code, code))
    .limit(1);

  if (!row) return null;

  if (row.status === "active" && row.expiresAt.getTime() <= Date.now()) {
    await db.update(coupons).set({ status: "expired" }).where(eq(coupons.id, row.id));
    return { ...row, status: "expired" };
  }
  return row;
}

export async function getAllRewards(limit = 300): Promise<RewardRecord[]> {
  const db = getDb();
  return db
    .select(rewardSelection)
    .from(coupons)
    .innerJoin(customers, eq(coupons.customerId, customers.id))
    .innerJoin(prizes, eq(coupons.prizeId, prizes.id))
    .orderBy(desc(coupons.createdAt))
    .limit(limit);
}

/**
 * Staff redemption. Locks the coupon row, then checks state again so the same
 * code cannot be redeemed twice, even by two staff members at the same time.
 */
export async function redeemReward(codeInput: string, adminId: number): Promise<RedeemOutcome> {
  const normalized = normalizeCouponCode(codeInput);
  const db = getDb();

  const outcome = await db.transaction(async (tx) => {
    const [row] = await tx
      .select({ id: coupons.id, status: coupons.status, expiresAt: coupons.expiresAt })
      .from(coupons)
      .where(eq(coupons.code, normalized))
      .limit(1)
      .for("update");

    if (!row) {
      return { ok: false as const, code: "NOT_FOUND" as const, error: "No reward found for this code." };
    }

    const now = new Date();
    if (row.status === "redeemed") {
      return {
        ok: false as const,
        code: "ALREADY_REDEEMED" as const,
        error: "This reward has already been redeemed.",
      };
    }

    if (row.status === "expired" || row.expiresAt.getTime() <= now.getTime()) {
      if (row.status === "active") {
        await tx.update(coupons).set({ status: "expired" }).where(eq(coupons.id, row.id));
      }
      return {
        ok: false as const,
        code: "EXPIRED" as const,
        error: "This reward has expired and cannot be used.",
      };
    }

    await tx
      .update(coupons)
      .set({ status: "redeemed", redeemedAt: now, redeemedByAdminId: adminId })
      .where(eq(coupons.id, row.id));

    return { ok: true as const, code: normalized };
  });

  if (!outcome.ok) {
    await expireCoupons();
    return { ...outcome, reward: await getRewardByCode(normalized) };
  }

  const reward = await getRewardByCode(normalized);
  if (!reward) {
    return { ok: false, code: "NOT_FOUND", error: "No reward found for this code.", reward: null };
  }
  return { ok: true, reward };
}
