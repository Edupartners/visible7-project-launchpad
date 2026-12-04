-- Ruční přístupy ze správy: členství a jednotlivé kurzy.
-- Jen pro správce. Nic nemaže, jen nastaví datum platnosti.

CREATE OR REPLACE FUNCTION public.admin_set_membership(p_user UUID, p_days INT)
RETURNS TIMESTAMPTZ
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_until TIMESTAMPTZ;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Jen pro správce' USING ERRCODE = '42501';
  END IF;
  INSERT INTO public.user_access (user_id) VALUES (p_user) ON CONFLICT (user_id) DO NOTHING;
  IF COALESCE(p_days, 0) <= 0 THEN
    -- Vypnout: přístup skončí teď.
    UPDATE public.user_access SET plan = 'free', access_until = NOW(), updated_at = NOW()
     WHERE user_id = p_user;
    RETURN NULL;
  END IF;
  -- Zapnout nebo prodloužit: od konce dosavadního členství, jinak od dneška.
  SELECT CASE WHEN public.is_paid(p_user) AND access_until > NOW() THEN access_until ELSE NOW() END
         + make_interval(days => p_days)
    INTO v_until FROM public.user_access WHERE user_id = p_user;
  UPDATE public.user_access SET plan = 'clenstvi', access_until = v_until, updated_at = NOW()
   WHERE user_id = p_user;
  RETURN v_until;
END;
$$;

CREATE OR REPLACE FUNCTION public.admin_set_course(p_user UUID, p_course TEXT, p_days INT)
RETURNS TIMESTAMPTZ
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
DECLARE
  v_until TIMESTAMPTZ;
BEGIN
  IF NOT public.is_admin() THEN
    RAISE EXCEPTION 'Jen pro správce' USING ERRCODE = '42501';
  END IF;
  IF COALESCE(p_days, 0) <= 0 THEN
    UPDATE public.course_access SET access_until = NOW(), updated_at = NOW()
     WHERE user_id = p_user AND course_id = p_course;
    RETURN NULL;
  END IF;
  INSERT INTO public.course_access (user_id, course_id, access_until)
  VALUES (p_user, p_course, NOW() + make_interval(days => p_days))
  ON CONFLICT (user_id, course_id) DO UPDATE
    SET access_until = GREATEST(course_access.access_until, NOW()) + make_interval(days => p_days),
        updated_at = NOW()
  RETURNING access_until INTO v_until;
  RETURN v_until;
END;
$$;

REVOKE ALL ON FUNCTION public.admin_set_membership(UUID, INT) FROM PUBLIC, anon;
REVOKE ALL ON FUNCTION public.admin_set_course(UUID, TEXT, INT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_membership(UUID, INT) TO authenticated;
GRANT EXECUTE ON FUNCTION public.admin_set_course(UUID, TEXT, INT) TO authenticated;
