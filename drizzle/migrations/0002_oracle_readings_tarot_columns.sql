ALTER TABLE public.oracle_readings
  ADD COLUMN IF NOT EXISTS kind text NOT NULL DEFAULT 'oracle',
  ADD COLUMN IF NOT EXISTS cards jsonb;