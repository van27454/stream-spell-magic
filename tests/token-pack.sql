-- Read-only regression check: fails if the confirmed live pack is missing.
SELECT 1 / CASE WHEN EXISTS (
  SELECT 1 FROM public.coin_packs
  WHERE name = 'Token' AND coins = 50 AND price = 20
    AND currency = 'USDT' AND active = true
) THEN 1 ELSE 0 END AS token_pack_pricing_passed;