-- Swap descriptions between Villages Combo and Snacks Combo so each matches its poster.
-- Villages Combo: traditional snacks (₹350)
-- Snacks Combo: 500g Tang, 400g Milo, Twister Roll, Cream Cracker & Jelly Pocket (₹999)

UPDATE public.prizes
SET description = 'Chinna Paniyaram, Karupatti Thuthal, Karupatti Ottumavu & Kalakala — Offer Price ₹350.'
WHERE prize_key = 'villages_combo';

UPDATE public.prizes
SET description = '500g Tang, 400g Milo, Twister Roll, Cream Cracker & Jelly Pocket — Combo Price ₹999.'
WHERE prize_key = 'snacks_combo';
