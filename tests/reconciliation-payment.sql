-- Read-only live regression: keeps the spell distinct from the cheaper Token pack.
SELECT 1 / CASE WHEN EXISTS (
  SELECT 1 FROM public.coin_packs
  WHERE name = 'Reconciliation Spell — Bring Back Your Ex'
    AND coins = 50 AND price = 50 AND currency = 'USDT' AND active
) AND EXISTS (
  SELECT 1 FROM public.crypto_wallets
  WHERE asset = 'USDT' AND network = 'TRC-20'
    AND address = 'TSThbFbqfViVxNSg9cnQ6taqSghH8p6kyc' AND active
) AND EXISTS (
  SELECT 1 FROM public.coin_packs
  WHERE name = 'Token' AND coins = 50 AND price = 20 AND currency = 'USDT' AND active
) THEN 1 ELSE 0 END AS reconciliation_payment_configuration_passed;