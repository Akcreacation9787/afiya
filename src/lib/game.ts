import { randomInt } from "node:crypto";
import { getDb } from "@/db";
import { settings } from "@/db/schema";
import { createClient } from "@/lib/supabase/server";
import type { CouponStatus, SpinCoupon, SpinPrize, SpinResult } from "./game-types";

type GamePrize = {
  id: number;
  prizeKey: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  textColor: string;
  isWin: boolean;
  sortOrder: number;
};

type PublicGameConfig = {
  prizes: GamePrize[];
  gameEnabled: boolean;
  redemptionDays: number;
};

type RpcFailure = {
  errorCode: "GAME_PAUSED" | "NOT_READY" | "INVALID_MOBILE";
};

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
    for (let index = 0; index < length; index += 1) value += COUPON_ALPHABET[randomInt(0, COUPON_ALPHABET.length)];
    return value;
  };
  return `AFY-${block(4)}-${block(4)}`;
}

export function parseRedemptionDays(value: string | undefined | null): number {
  const parsed = Number.parseInt(value ?? "", 10);
  if (!Number.isFinite(parsed)) return 7;
  return Math.min(60, Math.max(1, parsed));
}

/** Temporary compatibility helper for the existing MySQL-backed admin pages. */
export async function getSettingsMap(): Promise<Record<string, string>> {
  const rows = await getDb().select().from(settings);
  return Object.fromEntries(rows.map((row) => [row.key, row.value]));
}

export async function getPublicGameConfig(): Promise<PublicGameConfig> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_public_game_config");
  if (error || !data) throw new Error(error?.message ?? "Supabase did not return game configuration.");

  const config = data as PublicGameConfig;
  return {
    prizes: config.prizes ?? [],
    gameEnabled: config.gameEnabled !== false,
    redemptionDays: parseRedemptionDays(String(config.redemptionDays ?? 7)),
  };
}

export async function expireCoupons(): Promise<number> {
  // The atomic spin RPC expires stale coupons before it reads or writes game data.
  return 0;
}

function throwRpcFailure(failure: RpcFailure): never {
  switch (failure.errorCode) {
    case "GAME_PAUSED":
      throw new GameError("GAME_PAUSED", "The game is paused right now. Please try again later.", 503);
    case "NOT_READY":
      throw new GameError("NOT_READY", "The wheel is being prepared. Please try again in a moment.", 503);
    default:
      throw new GameError("INVALID_MOBILE", "Enter a valid 10-digit Indian mobile number.");
  }
}

export async function spinForMobile(mobile: string): Promise<SpinResult> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("spin_for_mobile", { p_mobile: mobile });
  if (error || !data) throw new GameError("SERVER_ERROR", "We could not save your entry. Please try again.", 500);

  const result = data as SpinResult | RpcFailure;
  if ("errorCode" in result) throwRpcFailure(result);
  return result;
}

export type { CouponStatus, SpinCoupon, SpinPrize };
