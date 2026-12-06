DROP POLICY IF EXISTS "Anyone can create booking" ON public.consultation_bookings;
CREATE POLICY "Anyone can create booking"
ON public.consultation_bookings
FOR INSERT
TO public
WITH CHECK (
  status = 'pending'
  AND char_length(btrim(name)) BETWEEN 1 AND 100
  AND email = btrim(email)
  AND char_length(email) BETWEEN 3 AND 254
  AND email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
  AND service_type IN ('hourly-consulting', 'pre-opening-advisory', 'operational-audit', 'training-workshop')
  AND preferred_time IN ('09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '01:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM')
  AND duration = CASE service_type
    WHEN 'hourly-consulting' THEN 60
    WHEN 'pre-opening-advisory' THEN 120
    WHEN 'operational-audit' THEN 180
    WHEN 'training-workshop' THEN 240
  END
  AND (phone IS NULL OR char_length(btrim(phone)) BETWEEN 1 AND 40)
  AND (company IS NULL OR char_length(btrim(company)) BETWEEN 1 AND 160)
  AND (message IS NULL OR char_length(message) <= 4000)
);

DROP POLICY IF EXISTS "Anyone can insert contact messages" ON public.contact_messages;
CREATE POLICY "Anyone can insert contact messages"
ON public.contact_messages
FOR INSERT
TO public
WITH CHECK (
  status = 'new'
  AND char_length(btrim(name)) BETWEEN 1 AND 100
  AND email = btrim(email)
  AND char_length(email) BETWEEN 3 AND 254
  AND email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
  AND char_length(btrim(subject)) BETWEEN 1 AND 200
  AND char_length(btrim(message)) BETWEEN 1 AND 2000
  AND (phone IS NULL OR char_length(btrim(phone)) BETWEEN 1 AND 40)
);

DROP POLICY IF EXISTS "Anyone can subscribe to newsletter" ON public.newsletter_subscribers;
CREATE POLICY "Anyone can subscribe to newsletter"
ON public.newsletter_subscribers
FOR INSERT
TO public
WITH CHECK (
  status = 'active'
  AND email = btrim(email)
  AND char_length(email) BETWEEN 3 AND 254
  AND email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
  AND (name IS NULL OR char_length(btrim(name)) BETWEEN 1 AND 100)
);

DROP POLICY IF EXISTS "Roles are viewable by authenticated users" ON public.user_roles;
CREATE POLICY "Users can view own role"
ON public.user_roles
FOR SELECT
TO authenticated
USING (user_id = auth.uid());