REVOKE ALL ON TABLE public.internal_job_secrets FROM PUBLIC, anon, authenticated;

DO $$
DECLARE
  secured_command text;
BEGIN
  SELECT
    substring(command FROM 1 FOR position('headers:=' IN command) - 1)
    || 'headers:=jsonb_build_object(''Content-Type'',''application/json'',''x-cron-secret'',(SELECT secret::text FROM public.internal_job_secrets WHERE job_name=''generate-daily-article'')), '
    || substring(command FROM position('body:=' IN command))
  INTO secured_command
  FROM cron.job
  WHERE jobid = 1
    AND active = true
    AND position('headers:=' IN command) > 0
    AND position('body:=' IN command) > position('headers:=' IN command);

  IF secured_command IS NULL THEN
    RAISE EXCEPTION 'The active daily article schedule was not found or had an unexpected format';
  END IF;

  PERFORM cron.alter_job(1, NULL, secured_command, NULL, NULL, NULL);
END;
$$;