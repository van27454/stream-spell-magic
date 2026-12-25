CREATE OR REPLACE FUNCTION public.is_trc20_network(_network text) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path=public AS $$ SELECT regexp_replace(upper(coalesce(_network,'')), '[^A-Z0-9]', '', 'g') = 'TRC20' $$;
CREATE OR REPLACE FUNCTION public.valid_crypto_transaction(_tx text, _network text) RETURNS boolean LANGUAGE sql IMMUTABLE SET search_path=public AS $$ SELECT CASE WHEN public.is_trc20_network(_network) THEN coalesce(btrim(_tx) ~ '^[0-9A-Fa-f]{64}$',false) ELSE coalesce(length(btrim(_tx)) BETWEEN 10 AND 200,false) END $$;
CREATE UNIQUE INDEX coin_purchases_normalized_tx_unique ON public.coin_purchases (lower(btrim(tx_hash)));
CREATE OR REPLACE FUNCTION public.submit_coin_purchase(_pack_id uuid, _wallet_id uuid, _tx_hash text) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.coin_packs; w public.crypto_wallets; new_id uuid; tx text := btrim(_tx_hash);
BEGIN
 IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
 SELECT * INTO p FROM public.coin_packs WHERE id=_pack_id AND active;
 IF NOT FOUND THEN RAISE EXCEPTION 'Pack unavailable'; END IF;
 SELECT * INTO w FROM public.crypto_wallets WHERE id=_wallet_id AND active;
 IF NOT FOUND THEN RAISE EXCEPTION 'Wallet unavailable'; END IF;
 IF NOT public.valid_crypto_transaction(tx,w.network) THEN
  IF public.is_trc20_network(w.network) THEN RAISE EXCEPTION 'TRC-20 transaction ID must contain exactly 64 hexadecimal characters'; END IF;
  RAISE EXCEPTION 'Invalid transaction ID';
 END IF;
 IF public.is_trc20_network(w.network) THEN tx := lower(tx); END IF;
 PERFORM pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 IF (SELECT count(*) FROM public.coin_purchases WHERE user_id=auth.uid() AND status='pending')>=5 THEN RAISE EXCEPTION 'Too many pending payments'; END IF;
 INSERT INTO public.coin_purchases(user_id,pack_id,pack_name,coins,price,currency,wallet_id,asset,network,address,tx_hash)
 VALUES(auth.uid(),p.id,p.name,p.coins,p.price,p.currency,w.id,w.asset,w.network,w.address,tx) RETURNING id INTO new_id;
 RETURN new_id;
END $$;
CREATE OR REPLACE FUNCTION public.review_coin_purchase(_purchase_id uuid, _approve boolean, _note text DEFAULT NULL) RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE c public.coin_purchases;
BEGIN
 IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
 SELECT * INTO c FROM public.coin_purchases WHERE id=_purchase_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Not found'; END IF;
 IF c.status<>'pending' THEN RAISE EXCEPTION 'Already reviewed'; END IF;
 IF _approve THEN
  IF NOT public.valid_crypto_transaction(c.tx_hash,c.network) THEN RAISE EXCEPTION 'Invalid transaction ID: reject this request instead'; END IF;
  IF c.coins<=0 OR NOT EXISTS(SELECT 1 FROM public.profiles WHERE id=c.user_id) THEN RAISE EXCEPTION 'Visitor wallet unavailable'; END IF;
  PERFORM public.add_coins(c.user_id,c.coins,'Coin pack: ' || c.pack_name);
 END IF;
 UPDATE public.coin_purchases SET status=CASE WHEN _approve THEN 'approved' ELSE 'rejected' END,note=_note,reviewed_at=now() WHERE id=_purchase_id;
 RETURN CASE WHEN _approve THEN 'approved' ELSE 'rejected' END;
END $$;
REVOKE EXECUTE ON FUNCTION public.submit_coin_purchase(uuid,uuid,text), public.review_coin_purchase(uuid,boolean,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.submit_coin_purchase(uuid,uuid,text), public.review_coin_purchase(uuid,boolean,text) TO authenticated;