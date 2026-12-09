CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE(_user_id = auth.uid(), false)
    AND EXISTS (
      SELECT 1
      FROM public.user_roles
      WHERE user_id = auth.uid()
        AND role = _role
    );
$$;

ALTER POLICY "Published awards are viewable by everyone"
  ON public.awards TO anon, authenticated
  USING (published = true);

ALTER POLICY "Published blog posts are viewable by everyone"
  ON public.blog_posts TO anon, authenticated
  USING (published = true);

ALTER POLICY "Published case studies are viewable by everyone"
  ON public.case_studies TO anon, authenticated
  USING (published = true);

ALTER POLICY "Published media items are viewable by everyone"
  ON public.media_items TO anon, authenticated
  USING (published = true);

ALTER POLICY "Published projects are viewable by everyone"
  ON public.projects TO anon, authenticated
  USING (published = true);

ALTER POLICY "Published speaking engagements are viewable by everyone"
  ON public.speaking_engagements TO anon, authenticated
  USING (published = true);

ALTER POLICY "Published testimonials are viewable by everyone"
  ON public.testimonials TO anon, authenticated
  USING (published = true);

ALTER POLICY "Admins can view all bookings"
  ON public.consultation_bookings TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role));

ALTER POLICY "Admins can update bookings"
  ON public.consultation_bookings TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

ALTER POLICY "Only admins can manage LinkedIn settings"
  ON public.linkedin_settings TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::public.app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::public.app_role));

DROP POLICY "Profiles are viewable by everyone" ON public.profiles;
CREATE POLICY "Profiles are visible to owners and admins"
  ON public.profiles FOR SELECT TO authenticated
  USING (
    id = auth.uid()
    OR public.has_role(auth.uid(), 'admin'::public.app_role)
  );

DROP POLICY "Site settings are viewable by everyone" ON public.site_settings;

REVOKE ALL ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated, service_role;

CREATE TABLE public.internal_job_secrets (
  job_name text PRIMARY KEY,
  secret uuid NOT NULL DEFAULT gen_random_uuid()
);
GRANT SELECT ON TABLE public.internal_job_secrets TO service_role;
ALTER TABLE public.internal_job_secrets ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Only service role can read internal job secrets"
  ON public.internal_job_secrets FOR SELECT TO service_role
  USING (true);
INSERT INTO public.internal_job_secrets (job_name)
VALUES ('generate-daily-article')
ON CONFLICT (job_name) DO NOTHING;