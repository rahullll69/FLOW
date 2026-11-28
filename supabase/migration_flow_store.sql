-- ═══════════════════════════════════════════════════════════════
-- FLOW Persistence Migration — Run in Supabase SQL Editor
-- ═══════════════════════════════════════════════════════════════

-- 1. Server-side data store (notes, posts, stats, users — all in one JSONB doc)
CREATE TABLE IF NOT EXISTS public.flow_store (
  id text PRIMARY KEY DEFAULT 'main',
  data jsonb NOT NULL DEFAULT '{}',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.flow_store ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow all flow_store access"
  ON public.flow_store FOR ALL
  USING (true) WITH CHECK (true);

-- Seed with empty DB if not yet present
INSERT INTO public.flow_store (id, data)
VALUES ('main', '{"notes":[],"questions":[],"attempts":[],"posts":[],"users":{},"dailyChallenge":null}')
ON CONFLICT (id) DO NOTHING;

-- 2. Storage policies for study-materials bucket (allow uploads & reads)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects' AND policyname = 'flow_storage_insert'
  ) THEN
    CREATE POLICY "flow_storage_insert"
      ON storage.objects FOR INSERT
      WITH CHECK (bucket_id = 'study-materials');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects' AND policyname = 'flow_storage_select'
  ) THEN
    CREATE POLICY "flow_storage_select"
      ON storage.objects FOR SELECT
      USING (bucket_id = 'study-materials');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'objects' AND policyname = 'flow_storage_update'
  ) THEN
    CREATE POLICY "flow_storage_update"
      ON storage.objects FOR UPDATE
      USING (bucket_id = 'study-materials')
      WITH CHECK (bucket_id = 'study-materials');
  END IF;
END $$;
