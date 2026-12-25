-- Read-only live regression check; never submits or approves a payment.
SELECT 1 / CASE WHEN
  public.valid_crypto_transaction(repeat('a1', 32), 'TRC-20')
  AND public.valid_crypto_transaction('  ' || repeat('AB', 32) || '  ', 'trc20')
  AND NOT public.valid_crypto_transaction(repeat('g', 64), 'TRC 20')
  AND NOT public.valid_crypto_transaction(repeat('a', 63), 'TRC-20')
  AND NOT public.valid_crypto_transaction(repeat('a', 65), 'TRC-20')
  AND NOT public.valid_crypto_transaction('0x' || repeat('a', 64), 'TRC-20')
  AND NOT public.valid_crypto_transaction(NULL, 'TRC-20')
  AND EXISTS (
    SELECT 1 FROM pg_indexes WHERE schemaname = 'public'
      AND indexname = 'coin_purchases_normalized_tx_unique'
  )
THEN 1 ELSE 0 END AS crypto_validation_passed;