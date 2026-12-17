import type { CouponStatus } from "./game-types";

/** Reward data in the shape sent from the server to client components. */
export type RewardView = {
  id: number;
  code: string;
  status: CouponStatus;
  expiresAt: string;
  redeemedAt: string | null;
  createdAt: string;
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

/** Prize data shown in the admin prize editor. */
export type PrizeView = {
  id: number;
  prizeKey: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  textColor: string;
  weight: number;
  isWin: boolean;
  isActive: boolean;
  sortOrder: number;
};

export type GameSettingsView = {
  gameEnabled: boolean;
  redemptionDays: number;
};

/** Convert Date fields to ISO strings for client components. */
export function serializeReward(reward: {
  id: number;
  code: string;
  status: CouponStatus;
  expiresAt: Date;
  redeemedAt: Date | null;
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
}): RewardView {
  return {
    ...reward,
    expiresAt: reward.expiresAt.toISOString(),
    redeemedAt: reward.redeemedAt ? reward.redeemedAt.toISOString() : null,
    createdAt: reward.createdAt.toISOString(),
  };
}
