-- Přehled pro správce: příznak vstupní diagnostiky u projektu (has_entry_diagnosis).
CREATE OR REPLACE FUNCTION public.admin_overview()
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public', 'auth'
AS $function$
DECLARE
  result JSONB;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Přístup jen pro správce' USING ERRCODE = '42501';
  END IF;

  WITH proj AS (
    SELECT
      p.id,
      p.user_id,
      p.name,
      p.business_type,
      p.created_at,
      p.archived_at,
      GREATEST(p.updated_at, COALESCE((SELECT MAX(d.updated_at) FROM public.project_data d WHERE d.project_id = p.id), p.updated_at)) AS last_activity,
      COALESCE((
        SELECT jsonb_agg(DISTINCT e::int ORDER BY e::int)
        FROM public.project_data d, jsonb_array_elements_text(
          CASE WHEN jsonb_typeof(d.data_value) = 'array' THEN d.data_value ELSE '[]'::jsonb END
        ) e
        WHERE d.project_id = p.id AND d.data_key = 'completed_phases' AND e ~ '^[1-7]$'
      ), '[]'::jsonb) AS gates,
      EXISTS (SELECT 1 FROM public.project_data d WHERE d.project_id = p.id AND d.data_key = 'diagnosis') AS has_diagnosis,
      EXISTS (SELECT 1 FROM public.project_data d WHERE d.project_id = p.id AND d.data_key = 'entry_diagnosis') AS has_entry_diagnosis,
      (SELECT COUNT(*) FROM public.certificates c WHERE c.project_id = p.id) AS certificates,
      (SELECT COUNT(*) FROM public.ai_outputs a WHERE a.project_id = p.id) AS ai_calls
    FROM public.projects p
  ),
  usr AS (
    SELECT
      u.id,
      u.email,
      u.created_at,
      u.last_sign_in_at,
      u.email_confirmed_at IS NOT NULL AS confirmed,
      NULLIF(TRIM(CONCAT_WS(' ', u.raw_user_meta_data ->> 'first_name', u.raw_user_meta_data ->> 'last_name')), '') AS name,
      u.raw_user_meta_data ->> 'phone' AS phone,
      COALESCE(ua.plan, 'free') AS plan,
      ua.access_until,
      ua.promo_code_used,
      (SELECT c.granted FROM public.consents c WHERE c.user_id = u.id AND c.kind = 'klub' ORDER BY c.created_at DESC LIMIT 1) AS klub,
      (SELECT c.granted FROM public.consents c WHERE c.user_id = u.id AND c.kind = 'marketing' ORDER BY c.created_at DESC LIMIT 1) AS marketing,
      EXISTS (SELECT 1 FROM public.admins a WHERE a.user_id = u.id) AS is_admin
    FROM auth.users u
    LEFT JOIN public.user_access ua ON ua.user_id = u.id
  )
  SELECT jsonb_build_object(
    'generated_at', NOW(),
    'users', COALESCE((
      SELECT jsonb_agg(
        to_jsonb(usr) || jsonb_build_object(
          'paid', usr.plan <> 'free' AND (usr.access_until IS NULL OR usr.access_until > NOW()),
          'projects', COALESCE((
            SELECT jsonb_agg(to_jsonb(proj) - 'user_id' ORDER BY proj.last_activity DESC)
            FROM proj WHERE proj.user_id = usr.id
          ), '[]'::jsonb)
        )
        ORDER BY usr.created_at DESC
      )
      FROM usr
    ), '[]'::jsonb)
  ) INTO result;

  RETURN result;
END;
$function$;
