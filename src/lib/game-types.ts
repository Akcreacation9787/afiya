export type CouponStatus = "active" | "redeemed" | "expired";

export type SpinCoupon = {
  id: number;
  code: string;
  status: CouponStatus;
  expiresAt: string;
  redeemedAt: string | null;
  createdAt: string;
};

export type SpinPrize = {
  id: number;
  prizeKey: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  textColor: string;
  isWin: boolean;
};

export type SpinResult = {
  alreadyPlayed: boolean;
  isWin: boolean;
  prize: SpinPrize;
  segmentIndex: number;
  coupon: SpinCoupon | null;
  playedAt: string;
  message: string;
};

export type SpinApiResponse =
  | { ok: true; result: SpinResult }
  | { ok: false; error: string; code?: string; result?: SpinResult };

export type PublicGameConfig = {
  prizes: {
    id: number;
    prizeKey: string;
    name: string;
    description: string;
    icon: string;
    color: string;
    textColor: string;
    isWin: boolean;
    sortOrder: number;
  }[];
  gameEnabled: boolean;
  redemptionDays: number;
  dbReady: boolean;
};
