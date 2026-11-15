CREATE TABLE public.coin_packs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  coins integer NOT NULL CHECK (coins > 0),
  price numeric(18,8) NOT NULL CHECK (price > 0),
  currency text NOT NULL DEFAULT 'EUR',
  active boolean NOT NULL DEFAULT true,
  sort integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.coin_packs TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.coin_packs TO authenticated;
GRANT ALL ON public.coin_packs TO service_role;
ALTER TABLE public.coin_packs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone sees active packs" ON public.coin_packs FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage packs" ON public.coin_packs FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.crypto_wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  asset text NOT NULL,
  network text NOT NULL,
  address text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.crypto_wallets TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.crypto_wallets TO authenticated;
GRANT ALL ON public.crypto_wallets TO service_role;
ALTER TABLE public.crypto_wallets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone sees active wallets" ON public.crypto_wallets FOR SELECT TO anon, authenticated USING (active OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins manage wallets" ON public.crypto_wallets FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE TABLE public.coin_purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  pack_id uuid REFERENCES public.coin_packs(id) ON DELETE SET NULL,
  pack_name text NOT NULL,
  coins integer NOT NULL,
  price numeric(18,8) NOT NULL,
  currency text NOT NULL,
  wallet_id uuid REFERENCES public.crypto_wallets(id) ON DELETE SET NULL,
  asset text NOT NULL,
  network text NOT NULL,
  address text NOT NULL,
  tx_hash text NOT NULL UNIQUE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_at timestamptz
);
GRANT SELECT ON public.coin_purchases TO authenticated;
GRANT ALL ON public.coin_purchases TO service_role;
ALTER TABLE public.coin_purchases ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users see own purchases" ON public.coin_purchases FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.submit_coin_purchase(_pack_id uuid, _wallet_id uuid, _tx_hash text) RETURNS uuid
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE p public.coin_packs; w public.crypto_wallets; new_id uuid; tx text := btrim(_tx_hash);
BEGIN
  IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Sign in required'; END IF;
  IF length(tx) < 10 OR length(tx) > 200 THEN RAISE EXCEPTION 'Invalid transaction ID'; END IF;
  SELECT * INTO p FROM public.coin_packs WHERE id = _pack_id AND active;
  IF NOT FOUND THEN RAISE EXCEPTION 'Pack unavailable'; END IF;
  SELECT * INTO w FROM public.crypto_wallets WHERE id = _wallet_id AND active;
  IF NOT FOUND THEN RAISE EXCEPTION 'Wallet unavailable'; END IF;
  IF (SELECT count(*) FROM public.coin_purchases WHERE user_id = auth.uid() AND status = 'pending') >= 5 THEN RAISE EXCEPTION 'Too many pending payments'; END IF;
  INSERT INTO public.coin_purchases (user_id, pack_id, pack_name, coins, price, currency, wallet_id, asset, network, address, tx_hash)
  VALUES (auth.uid(), p.id, p.name, p.coins, p.price, p.currency, w.id, w.asset, w.network, w.address, tx) RETURNING id INTO new_id;
  RETURN new_id;
END $$;
REVOKE EXECUTE ON FUNCTION public.submit_coin_purchase(uuid, uuid, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_coin_purchase(uuid, uuid, text) TO authenticated;

CREATE OR REPLACE FUNCTION public.review_coin_purchase(_purchase_id uuid, _approve boolean, _note text DEFAULT NULL) RETURNS text
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE c public.coin_purchases;
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN RAISE EXCEPTION 'Forbidden'; END IF;
  SELECT * INTO c FROM public.coin_purchases WHERE id = _purchase_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Not found'; END IF;
  IF c.status <> 'pending' THEN RAISE EXCEPTION 'Already reviewed'; END IF;
  UPDATE public.coin_purchases SET status = CASE WHEN _approve THEN 'approved' ELSE 'rejected' END, note = _note, reviewed_at = now() WHERE id = _purchase_id;
  IF _approve THEN PERFORM public.add_coins(c.user_id, c.coins, 'Coin pack: ' || c.pack_name); END IF;
  RETURN CASE WHEN _approve THEN 'approved' ELSE 'rejected' END;
END $$;
REVOKE EXECUTE ON FUNCTION public.review_coin_purchase(uuid, boolean, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.review_coin_purchase(uuid, boolean, text) TO authenticated;