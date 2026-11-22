CREATE TABLE public.spall_workspaces (user_id uuid PRIMARY KEY, data jsonb NOT NULL DEFAULT '{"projects":[],"inspections":[],"defects":[]}'::jsonb, updated_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT, INSERT, UPDATE ON public.spall_workspaces TO authenticated;
GRANT ALL ON public.spall_workspaces TO service_role;
ALTER TABLE public.spall_workspaces ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own workspace" ON public.spall_workspaces FOR SELECT TO authenticated USING (auth.uid()=user_id);
CREATE POLICY "Create own workspace" ON public.spall_workspaces FOR INSERT TO authenticated WITH CHECK (auth.uid()=user_id);
CREATE POLICY "Update own workspace" ON public.spall_workspaces FOR UPDATE TO authenticated USING (auth.uid()=user_id) WITH CHECK (auth.uid()=user_id);
CREATE TABLE public.spall_readings (id uuid PRIMARY KEY, user_id uuid NOT NULL, filename text NOT NULL, image_data text NOT NULL, note text NOT NULL DEFAULT '', defect_id text NOT NULL DEFAULT '', status text NOT NULL DEFAULT 'processing' CHECK (status IN ('processing','completed','refunded')), reading text, error text, cost integer NOT NULL DEFAULT 1 CHECK (cost=1), created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.spall_readings TO authenticated;
GRANT ALL ON public.spall_readings TO service_role;
ALTER TABLE public.spall_readings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own concrete readings" ON public.spall_readings FOR SELECT TO authenticated USING (auth.uid()=user_id);
CREATE INDEX spall_readings_owner_date ON public.spall_readings(user_id,created_at DESC);
CREATE TABLE public.spall_ai_access (id boolean PRIMARY KEY DEFAULT true CHECK (id), blocked boolean NOT NULL DEFAULT false, message text NOT NULL DEFAULT '', updated_at timestamptz NOT NULL DEFAULT now());
GRANT ALL ON public.spall_ai_access TO service_role;
ALTER TABLE public.spall_ai_access ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.begin_spall_reading(_id uuid,_user_id uuid,_filename text,_image_data text,_note text,_defect_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE existing public.spall_readings; balance integer;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(_id::text,0));
 SELECT * INTO existing FROM public.spall_readings WHERE id=_id;
 IF FOUND THEN
  IF existing.user_id<>_user_id THEN RAISE EXCEPTION 'Reading not available'; END IF;
  RETURN jsonb_build_object('started',false,'status',existing.status,'reading',existing.reading,'error',existing.error);
 END IF;
 IF EXISTS (SELECT 1 FROM public.spall_readings WHERE user_id=_user_id AND status='processing') THEN RETURN jsonb_build_object('started',false,'status','busy'); END IF;
 balance:=public.spend_coins(_user_id,1,'Concrete damage reading');
 IF balance<0 OR balance IS NULL THEN RETURN jsonb_build_object('started',false,'status','no_coins'); END IF;
 INSERT INTO public.spall_readings(id,user_id,filename,image_data,note,defect_id) VALUES(_id,_user_id,_filename,_image_data,coalesce(_note,''),coalesce(_defect_id,''));
 RETURN jsonb_build_object('started',true,'coins',balance);
END $$;
REVOKE ALL ON FUNCTION public.begin_spall_reading(uuid,uuid,text,text,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.begin_spall_reading(uuid,uuid,text,text,text,text) TO service_role;
CREATE OR REPLACE FUNCTION public.finish_spall_reading(_id uuid,_user_id uuid,_reading text,_error text) RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE job public.spall_readings; balance integer;
BEGIN
 SELECT * INTO job FROM public.spall_readings WHERE id=_id AND user_id=_user_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Reading not found'; END IF;
 IF job.status='processing' THEN
  IF _reading IS NOT NULL AND length(trim(_reading))>0 THEN UPDATE public.spall_readings SET status='completed',reading=_reading WHERE id=_id;
  ELSE
   balance:=public.add_coins(_user_id,1,'Refund: concrete reading failed');
   UPDATE public.spall_readings SET status='refunded',error=coalesce(_error,'Reading failed') WHERE id=_id;
  END IF;
 END IF;
 SELECT coins INTO balance FROM public.profiles WHERE id=_user_id;
 RETURN balance;
END $$;
REVOKE ALL ON FUNCTION public.finish_spall_reading(uuid,uuid,text,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.finish_spall_reading(uuid,uuid,text,text) TO service_role;