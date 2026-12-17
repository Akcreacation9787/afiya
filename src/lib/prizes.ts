export type DefaultPrize = {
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

/**
 * Default wheel layout and prize weights. Weights are in basis points:
 * 10000 = 100%. All eight weights add up to 100%.
 */
export const DEFAULT_PRIZES: DefaultPrize[] = [
  {
    prizeKey: "discount_20",
    name: "₹20 Discount",
    description: "Flat ₹20 off on your snack purchase at the store.",
    icon: "🏷️",
    color: "#D62828",
    textColor: "#FFF8E8",
    weight: 1400,
    isWin: true,
    isActive: true,
    sortOrder: 0,
  },
  {
    prizeKey: "discount_50",
    name: "₹50 Discount",
    description: "Flat ₹50 off on your snack purchase at the store.",
    icon: "💎",
    color: "#F2B705",
    textColor: "#12372A",
    weight: 300,
    isWin: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    prizeKey: "discount_5",
    name: "5% Discount",
    description: "Save 5% on your snack purchase at the store.",
    icon: "✨",
    color: "#1F6F43",
    textColor: "#FFF8E8",
    weight: 2200,
    isWin: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    prizeKey: "discount_10",
    name: "10% Discount",
    description: "Save 10% on your snack purchase at the store.",
    icon: "🔥",
    color: "#E76F00",
    textColor: "#FFF8E8",
    weight: 1000,
    isWin: true,
    isActive: true,
    sortOrder: 3,
  },
  {
    prizeKey: "free_snack",
    name: "Free Snack",
    description: "One tasty snack from our counter, on the house.",
    icon: "🍿",
    color: "#F6E7C1",
    textColor: "#12372A",
    weight: 500,
    isWin: true,
    isActive: true,
    sortOrder: 4,
  },
  {
    prizeKey: "bogo",
    name: "Buy 1 Get 1",
    description: "Buy any snack and get one of equal or lower value free.",
    icon: "👯",
    color: "#8F1D2C",
    textColor: "#FFF8E8",
    weight: 400,
    isWin: true,
    isActive: true,
    sortOrder: 5,
  },
  {
    prizeKey: "surprise_gift",
    name: "Surprise Gift",
    description: "A mystery gift from our counter, revealed at the store.",
    icon: "🎁",
    color: "#0E7490",
    textColor: "#FFF8E8",
    weight: 200,
    isWin: true,
    isActive: true,
    sortOrder: 6,
  },
  {
    prizeKey: "better_luck",
    name: "Better Luck Next Time",
    description: "No prize this time. Visit us for fresh & tasty snacks!",
    icon: "🍀",
    color: "#5C4A36",
    textColor: "#FFF8E8",
    weight: 4000,
    isWin: false,
    isActive: true,
    sortOrder: 7,
  },
];

export type PublicPrize = {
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

export function toPublicPrize(prize: {
  id: number;
  prizeKey: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  textColor: string;
  isWin: boolean;
  sortOrder: number;
}): PublicPrize {
  return {
    id: prize.id,
    prizeKey: prize.prizeKey,
    name: prize.name,
    description: prize.description,
    icon: prize.icon,
    color: prize.color,
    textColor: prize.textColor,
    isWin: prize.isWin,
    sortOrder: prize.sortOrder,
  };
}

export const FALLBACK_PRIZES: PublicPrize[] = DEFAULT_PRIZES.map((prize, index) => ({
  ...prize,
  id: -(index + 1),
}));
