CREATE TABLE public.profiles (
  id uuid PRIMARY KEY,
  display_name text,
  sign text,
  coins integer NOT NULL DEFAULT 3 CHECK (coins >= 0),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own profile read" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Own profile update" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
REVOKE UPDATE ON public.profiles FROM authenticated;
GRANT UPDATE (display_name, sign) ON public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION public.handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name) VALUES (NEW.id, NEW.raw_user_meta_data->>'display_name') ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
INSERT INTO public.profiles (id) SELECT id FROM auth.users ON CONFLICT DO NOTHING;

ALTER TABLE public.oracle_readings ADD COLUMN user_id uuid;
CREATE INDEX oracle_readings_user_idx ON public.oracle_readings(user_id, created_at DESC);
CREATE POLICY "Users read own readings" ON public.oracle_readings FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE TABLE public.coin_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  amount integer NOT NULL,
  reason text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.coin_transactions TO authenticated;
GRANT ALL ON public.coin_transactions TO service_role;
ALTER TABLE public.coin_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Own transactions read" ON public.coin_transactions FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.spend_coins(_user_id uuid, _amount integer, _reason text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE remaining integer;
BEGIN
  UPDATE public.profiles SET coins = coins - _amount WHERE id = _user_id AND coins >= _amount RETURNING coins INTO remaining;
  IF remaining IS NULL THEN RETURN -1; END IF;
  INSERT INTO public.coin_transactions (user_id, amount, reason) VALUES (_user_id, -_amount, _reason);
  RETURN remaining;
END $$;
REVOKE EXECUTE ON FUNCTION public.spend_coins(uuid, integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.spend_coins(uuid, integer, text) TO service_role;
CREATE OR REPLACE FUNCTION public.add_coins(_user_id uuid, _amount integer, _reason text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE remaining integer;
BEGIN
  UPDATE public.profiles SET coins = coins + _amount WHERE id = _user_id RETURNING coins INTO remaining;
  INSERT INTO public.coin_transactions (user_id, amount, reason) VALUES (_user_id, _amount, _reason);
  RETURN remaining;
END $$;
REVOKE EXECUTE ON FUNCTION public.add_coins(uuid, integer, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.add_coins(uuid, integer, text) TO service_role;