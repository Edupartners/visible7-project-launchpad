-- Sledování videí: kdo které video pustil a kolik z něj viděl.
-- Jeden řádek na uživatele a video (Vimeo ID), ukládá se nejvyšší dosažené procento.

CREATE TABLE IF NOT EXISTS public.video_watch (
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  vimeo_id text NOT NULL CHECK (vimeo_id ~ '^[0-9]{5,12}$'),
  plays int NOT NULL DEFAULT 0,
  max_pct smallint NOT NULL DEFAULT 0 CHECK (max_pct BETWEEN 0 AND 100),
  first_at timestamptz NOT NULL DEFAULT now(),
  last_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, vimeo_id)
);
CREATE INDEX IF NOT EXISTS video_watch_vimeo_idx ON public.video_watch (vimeo_id);

ALTER TABLE public.video_watch ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Vlastní sledování" ON public.video_watch FOR SELECT TO authenticated
  USING (user_id = (SELECT auth.uid()));
REVOKE ALL ON public.video_watch FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.video_watch TO authenticated;

-- Zápis jen přes funkci: přehrání (+1) nebo posun (nejvyšší procento).
CREATE OR REPLACE FUNCTION public.video_progress(p_vimeo text, p_pct int, p_play boolean DEFAULT false)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_pct smallint := greatest(0, least(100, coalesce(p_pct, 0)));
BEGIN
  IF v_uid IS NULL OR p_vimeo !~ '^[0-9]{5,12}$' THEN
    RETURN;
  END IF;
  INSERT INTO video_watch AS w (user_id, vimeo_id, plays, max_pct)
  VALUES (v_uid, p_vimeo, CASE WHEN p_play THEN 1 ELSE 0 END, v_pct)
  ON CONFLICT (user_id, vimeo_id) DO UPDATE
    SET plays = w.plays + CASE WHEN p_play THEN 1 ELSE 0 END,
        max_pct = greatest(w.max_pct, excluded.max_pct),
        last_at = now();
END;
$$;
REVOKE ALL ON FUNCTION public.video_progress(text, int, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.video_progress(text, int, boolean) TO authenticated;

-- Přehled pro správu: po videích, bez administrátorů.
CREATE OR REPLACE FUNCTION public.admin_video_stats()
RETURNS TABLE (
  vimeo_id text,
  title text,
  blocks text[],
  people int,
  finished int,
  avg_pct int,
  plays int,
  last_at timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Přístup jen pro administrátory';
  END IF;
  RETURN QUERY
  SELECT w.vimeo_id,
         (SELECT min(b.title) FROM block_videos b WHERE b.vimeo_id = w.vimeo_id),
         (SELECT array_agg(DISTINCT b.block_key) FROM block_videos b WHERE b.vimeo_id = w.vimeo_id),
         count(*)::int,
         count(*) FILTER (WHERE w.max_pct >= 90)::int,
         round(avg(w.max_pct))::int,
         sum(w.plays)::int,
         max(w.last_at)
  FROM video_watch w
  WHERE NOT EXISTS (SELECT 1 FROM admins a WHERE a.user_id = w.user_id)
  GROUP BY w.vimeo_id
  ORDER BY count(*) DESC, max(w.last_at) DESC;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_video_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_video_stats() TO authenticated;

-- Videa jednoho uživatele (detail v Uživatelích).
CREATE OR REPLACE FUNCTION public.admin_user_videos(p_user uuid)
RETURNS TABLE (vimeo_id text, title text, max_pct int, plays int, last_at timestamptz)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NOT is_admin() THEN
    RAISE EXCEPTION 'Přístup jen pro administrátory';
  END IF;
  RETURN QUERY
  SELECT w.vimeo_id,
         (SELECT min(b.title) FROM block_videos b WHERE b.vimeo_id = w.vimeo_id),
         w.max_pct::int,
         w.plays,
         w.last_at
  FROM video_watch w
  WHERE w.user_id = p_user
  ORDER BY w.last_at DESC;
END;
$$;
REVOKE ALL ON FUNCTION public.admin_user_videos(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_user_videos(uuid) TO authenticated;
