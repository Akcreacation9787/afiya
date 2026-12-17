import { randomInt } from "node:crypto";
import { and, asc, eq, lt, sql } from "drizzle-orm";
import { getDb } from "@/db";
import { coupons, customers, prizes, settings, spins, type Prize } from "@/db/schema";
import type { CouponStatus, SpinCoupon, SpinPrize, SpinResult } from "./game-types";

export class GameError extends Error {
  code: string;
  status: number;

  constructor(code: string, message: string, status = 400) {
    super(message);
    this.name = "GameError";
    this.code = code;
    this.status = status;
  }
}

const COUPON_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function generateCouponCode(): string {
  const block = (length: number) => {
    let value = "";
    for (let i = 0; i < length; i += 1) {
      value += COUPON_ALPHABET[randomInt(0, COUPON_ALPHABET.length)];
    }
    return value;
  };
  return `AFY-${block(4)}-${block(4)}`;
}

/** Pick one prize using the server-side weights. Never call this in the browser. */
export function pickPrizeByWeight(activePrizes: Pick<Prize, "id" | "weight">[]): Prize | null;
export function pickPrizeByWeight<T extends { id: number; weight: number }>(activePrizes: T[]): T | null;
export function pickPrizeByWeight<T extends { id: number; weight: number }>(activePrizes: T[]): T | null {
  const totalWeight = activePrizes.reduce((sum, item) => sum + Math.max(0, item.weight), 0);
  if (activePrizes.length === 0 || totalWeight <= 0) return null;

  let ticket = randomInt(0, totalWeight);
  for (const item of activePrizes) {
    ticket -= Math.max(0, item.weight);
    if (ticket < 0) return item;
  }
  return activePrizes[activePrizes.length - 1];
}

export async function getSettingsMap(): Promise<Record<string, string>> {
  const db = getDb();
  const rows = await db.select().from(settings);
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export function parseRedemptionDays(value: string | undefined | null): number {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed)) return 7;
  return Math.min(60, Math.max(1, parsed));
}

export async function getPublicGameConfig(): Promise<{
  prizes: Prize[];
  gameEnabled: boolean;
  redemptionDays: number;
}> {
  const db = getDb();
  const [activePrizes, settingsMap] = await Promise.all([
    db
      .select()
      .from(prizes)
      .where(eq(prizes.isActive, true))
      .orderBy(asc(prizes.sortOrder), asc(prizes.id)),
    getSettingsMap(),
  ]);

  return {
    prizes: activePrizes,
    gameEnabled: settingsMap.game_enabled !== "false",
    redemptionDays: parseRedemptionDays(settingsMap.redemption_days),
  };
}

export async function expireCoupons(): Promise<number> {
  const db = getDb();
  const now = new Date();
  const [result] = await db
    .update(coupons)
    .set({ status: "expired" })
    .where(and(eq(coupons.status, "active"), lt(coupons.expiresAt, now)));
  return Number(result.affectedRows ?? 0);
}

function toSpinPrize(prize: Prize): SpinPrize {
  return {
    id: prize.id,
    prizeKey: prize.prizeKey,
    name: prize.name,
    description: prize.description,
    icon: prize.icon,
    color: prize.color,
    textColor: prize.textColor,
    isWin: prize.isWin,
  };
}

function effectiveStatus(status: CouponStatus, expiresAt: Date, now: Date): CouponStatus {
  if (status === "active" && expiresAt.getTime() <= now.getTime()) return "expired";
  return status;
}

/**
 * The only place where a spin is created. The browser sends a mobile number
 * and rule acceptance only; the prize is always chosen here.
 */
export async function spinForMobile(mobile: string): Promise<SpinResult> {
  await expireCoupons();
  const db = getDb();

  return db.transaction(async (tx) => {
    const now = new Date();

    // Create the customer if needed, then lock that row so two taps cannot race.
    await tx.execute(
      sql`INSERT IGNORE INTO customers (mobile, rules_accepted_at, created_at, updated_at)
          VALUES (${mobile}, UTC_TIMESTAMP(), UTC_TIMESTAMP(), UTC_TIMESTAMP())`,
    );
    const [customer] = await tx
      .select()
      .from(customers)
      .where(eq(customers.mobile, mobile))
      .limit(1)
      .for("update");

    if (!customer) {
      throw new GameError("CUSTOMER_ERROR", "We could not save your entry. Please try again.", 500);
    }

    const activePrizes = await tx
      .select()
      .from(prizes)
      .where(eq(prizes.isActive, true))
      .orderBy(asc(prizes.sortOrder), asc(prizes.id));

    // One spin per customer: return the existing result instead of spinning again.
    const [existing] = await tx
      .select({
        spinId: spins.id,
        prizeId: spins.prizeId,
        prizeKey: prizes.prizeKey,
        prizeName: prizes.name,
        prizeDescription: prizes.description,
        prizeIcon: prizes.icon,
        prizeColor: prizes.color,
        prizeTextColor: prizes.textColor,
        prizeIsWin: prizes.isWin,
        prizeSortOrder: prizes.sortOrder,
        playedAt: spins.createdAt,
        couponId: coupons.id,
        couponCode: coupons.code,
        couponStatus: coupons.status,
        couponExpiresAt: coupons.expiresAt,
        couponRedeemedAt: coupons.redeemedAt,
        couponCreatedAt: coupons.createdAt,
      })
      .from(spins)
      .innerJoin(prizes, eq(spins.prizeId, prizes.id))
      .leftJoin(coupons, eq(coupons.spinId, spins.id))
      .where(eq(spins.customerId, customer.id))
      .limit(1);

    if (existing) {
      const existingCoupon: SpinCoupon | null =
        existing.couponId && existing.couponCode && existing.couponStatus && existing.couponExpiresAt && existing.couponCreatedAt
          ? {
              id: existing.couponId,
              code: existing.couponCode,
              status: effectiveStatus(existing.couponStatus, existing.couponExpiresAt, now),
              expiresAt: existing.couponExpiresAt.toISOString(),
              redeemedAt: existing.couponRedeemedAt ? existing.couponRedeemedAt.toISOString() : null,
              createdAt: existing.couponCreatedAt.toISOString(),
            }
          : null;

      const activeIndex = activePrizes.findIndex((item) => item.id === existing.prizeId);
      const segmentIndex = activeIndex >= 0 ? activeIndex : Math.max(0, existing.prizeSortOrder);

      return {
        alreadyPlayed: true,
        isWin: existing.prizeIsWin,
        prize: {
          id: existing.prizeId,
          prizeKey: existing.prizeKey,
          name: existing.prizeName,
          description: existing.prizeDescription,
          icon: existing.prizeIcon,
          color: existing.prizeColor,
          textColor: existing.prizeTextColor,
          isWin: existing.prizeIsWin,
        },
        segmentIndex,
        coupon: existingCoupon,
        playedAt: existing.playedAt.toISOString(),
        message: "This mobile number has already used its one spin.",
      } satisfies SpinResult;
    }

    const enabledRow = await tx.select().from(settings).where(eq(settings.key, "game_enabled")).limit(1);
    if (enabledRow[0]?.value === "false") {
      throw new GameError("GAME_PAUSED", "The game is paused right now. Please try again later.", 503);
    }

    if (activePrizes.length < 2) {
      throw new GameError("NOT_READY", "The wheel is being prepared. Please try again in a moment.", 503);
    }

    const chosen = pickPrizeByWeight(activePrizes);
    if (!chosen) {
      throw new GameError("NOT_READY", "The wheel is being prepared. Please try again in a moment.", 503);
    }

    const redemptionRow = await tx.select().from(settings).where(eq(settings.key, "redemption_days")).limit(1);
    const redemptionDays = parseRedemptionDays(redemptionRow[0]?.value);
    const expiresAt = new Date(now.getTime() + redemptionDays * 24 * 60 * 60 * 1000);

    const [spinInsert] = await tx.insert(spins).values({
      customerId: customer.id,
      prizeId: chosen.id,
      mobile,
      prizeName: chosen.name,
      prizeIcon: chosen.icon,
      createdAt: now,
    });
    const spinId = spinInsert.insertId;

    let coupon: SpinCoupon | null = null;
    if (chosen.isWin) {
      let code: string | null = null;
      for (let attempt = 0; attempt < 8; attempt += 1) {
        const candidate = generateCouponCode();
        const duplicate = await tx.select({ id: coupons.id }).from(coupons).where(eq(coupons.code, candidate)).limit(1);
        if (duplicate.length === 0) {
          code = candidate;
          break;
        }
      }
      if (!code) {
        throw new GameError("COUPON_ERROR", "We could not create your coupon. Please try again.", 500);
      }

      const [couponInsert] = await tx.insert(coupons).values({
        code,
        spinId,
        customerId: customer.id,
        prizeId: chosen.id,
        status: "active",
        expiresAt,
        createdAt: now,
      });

      coupon = {
        id: couponInsert.insertId,
        code,
        status: "active",
        expiresAt: expiresAt.toISOString(),
        redeemedAt: null,
        createdAt: now.toISOString(),
      };
    }

    const segmentIndex = activePrizes.findIndex((item) => item.id === chosen.id);

    return {
      alreadyPlayed: false,
      isWin: chosen.isWin,
      prize: toSpinPrize(chosen),
      segmentIndex,
      coupon,
      playedAt: now.toISOString(),
      message: chosen.isWin ? `You won ${chosen.name}!` : "Better luck next time!",
    } satisfies SpinResult;
  });
}
