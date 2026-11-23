CREATE OR REPLACE FUNCTION public.begin_spall_reading(_id uuid,_user_id uuid,_filename text,_image_data text,_note text,_defect_id text) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE existing public.spall_readings; balance integer;
BEGIN
 PERFORM pg_advisory_xact_lock(hashtextextended(_user_id::text,0));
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