-- Replace the wheel with the 5 combo offer segments only.
-- Existing prizes are deactivated rather than deleted so historical spins/coupons keep valid foreign keys.

UPDATE public.prizes
SET
  is_active = FALSE,
  weight = 0
WHERE prize_key NOT IN (
  'seed_combo_offer',
  'villages_combo',
  'nuts_combo_50g',
  'nuts_combo_100g',
  'snacks_combo'
);

INSERT INTO public.prizes (
  prize_key,
  name,
  description,
  icon,
  color,
  text_color,
  weight,
  is_win,
  is_active,
  sort_order
)
VALUES
  (
    'seed_combo_offer',
    'Seed Combo Offer',
    'Flax, Chia, Sunflower & Pumpkin Seeds + Black Raisin (100g each) — Offer Price ₹290.',
    '🌱',
    '#1F6F43',
    '#FFF8E8',
    2000,
    TRUE,
    TRUE,
    0
  ),
  (
    'villages_combo',
    'Villages Combo',
    '500g Tang, 400g Milo, Twister Roll, Cream Cracker & Jelly Pocket — Combo Price ₹999.',
    '🏡',
    '#D62828',
    '#FFF8E8',
    2000,
    TRUE,
    TRUE,
    1
  ),
  (
    'nuts_combo_50g',
    '50g Nuts Combo',
    'Almond, Cashew, Fig & Pista (50g each) — Offer Price ₹298.',
    '🥜',
    '#F2B705',
    '#12372A',
    2000,
    TRUE,
    TRUE,
    2
  ),
  (
    'nuts_combo_100g',
    '100g Nuts Combo',
    'Almond, Cashew, Fig & Pista (100g each) — Offer Price ₹600.',
    '🌰',
    '#E76F00',
    '#FFF8E8',
    2000,
    TRUE,
    TRUE,
    3
  ),
  (
    'snacks_combo',
    'Snacks Combo',
    'Chinna Paniyaram, Karupatti Thuthal, Karupatti Ottumavu & Kalakala — Offer Price ₹350.',
    '🍿',
    '#8F1D2C',
    '#FFF8E8',
    2000,
    TRUE,
    TRUE,
    4
  )
ON CONFLICT (prize_key) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  icon = EXCLUDED.icon,
  color = EXCLUDED.color,
  text_color = EXCLUDED.text_color,
  weight = EXCLUDED.weight,
  is_win = EXCLUDED.is_win,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;
