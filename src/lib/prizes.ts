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
 * Optimized offer poster image for each combo prize key.
 * Full-resolution originals are kept in `public/offers/`.
 */
export const PRIZE_IMAGE_BY_KEY: Record<string, string> = {
  seed_combo_offer: "/offers/wheel/seed-combo-offer.jpg",
  villages_combo: "/offers/wheel/snacks-combo.jpg?v=2",
  nuts_combo_50g: "/offers/wheel/50g-nuts-combo.jpg",
  nuts_combo_100g: "/offers/wheel/100g-nuts-combo.jpg",
  snacks_combo: "/offers/wheel/villages-combo.jpg",
};

export function getPrizeImage(prizeKey: string): string | null {
  return PRIZE_IMAGE_BY_KEY[prizeKey] ?? null;
}

/**
 * Five-segment combo wheel layout and default weights.
 * Weights are in basis points: 10000 = 100%. Each combo gets 20%.
 */
export const DEFAULT_PRIZES: DefaultPrize[] = [
  {
    prizeKey: "seed_combo_offer",
    name: "Seed Combo Offer",
    description: "Flax, Chia, Sunflower & Pumpkin Seeds + Black Raisin (100g each) — Offer Price ₹290.",
    icon: "🌱",
    color: "#1F6F43",
    textColor: "#FFF8E8",
    weight: 2000,
    isWin: true,
    isActive: true,
    sortOrder: 0,
  },
  {
    prizeKey: "villages_combo",
    name: "Villages Combo",
    description: "Chinna Paniyaram, Karupatti Thuthal, Karupatti Ottumavu & Kalakala — Offer Price ₹350.",
    icon: "🏡",
    color: "#D62828",
    textColor: "#FFF8E8",
    weight: 2000,
    isWin: true,
    isActive: true,
    sortOrder: 1,
  },
  {
    prizeKey: "nuts_combo_50g",
    name: "50g Nuts Combo",
    description: "Almond, Cashew, Fig & Pista (50g each) — Offer Price ₹298.",
    icon: "🥜",
    color: "#F2B705",
    textColor: "#12372A",
    weight: 2000,
    isWin: true,
    isActive: true,
    sortOrder: 2,
  },
  {
    prizeKey: "nuts_combo_100g",
    name: "100g Nuts Combo",
    description: "Almond, Cashew, Fig & Pista (100g each) — Offer Price ₹600.",
    icon: "🌰",
    color: "#E76F00",
    textColor: "#FFF8E8",
    weight: 2000,
    isWin: true,
    isActive: true,
    sortOrder: 3,
  },
  {
    prizeKey: "snacks_combo",
    name: "Snacks Combo",
    description: "500g Tang, 400g Milo, Twister Roll, Cream Cracker & Jelly Pocket — Combo Price ₹999.",
    icon: "🍿",
    color: "#8F1D2C",
    textColor: "#FFF8E8",
    weight: 2000,
    isWin: true,
    isActive: true,
    sortOrder: 4,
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
