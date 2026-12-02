CREATE TABLE IF NOT EXISTS public.tv_apps (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), category text NOT NULL, name text NOT NULL,
 is_recommended boolean NOT NULL DEFAULT true, downloader_code text, store_url text,
 tutorial_steps text NOT NULL, whatsapp_template text, sort_order integer NOT NULL DEFAULT 0,
 is_active boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.tv_apps TO authenticated;
GRANT ALL ON public.tv_apps TO service_role;
REVOKE ALL ON public.tv_apps FROM PUBLIC, anon;
ALTER TABLE public.tv_apps ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Admins gerenciam tv_apps" ON public.tv_apps;
CREATE POLICY "Admins gerenciam tv_apps" ON public.tv_apps FOR ALL TO authenticated USING ((select public.has_role((select auth.uid()), 'admin'))) WITH CHECK ((select public.has_role((select auth.uid()), 'admin')));
CREATE INDEX IF NOT EXISTS tv_apps_category_idx ON public.tv_apps(category, sort_order);
ALTER TABLE public.tv_apps ADD COLUMN IF NOT EXISTS image_path text;
CREATE POLICY "Admins read tv app images" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'tv-app-images' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins upload tv app images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'tv-app-images' AND (select public.has_role((select auth.uid()), 'admin')));
CREATE POLICY "Admins delete tv app images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'tv-app-images' AND (select public.has_role((select auth.uid()), 'admin')));