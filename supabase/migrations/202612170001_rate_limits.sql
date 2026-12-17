-- Serverless fixed-window rate limiting backed by PostgreSQL
CREATE TABLE IF NOT EXISTS public.request_rate_limits (
  bucket_key text PRIMARY KEY,
  hits integer NOT NULL DEFAULT 1,
  window_start timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.request_rate_limits ENABLE ROW LEVEL SECURITY;

-- No direct table policies: access is mediated strictly through consume_request_rate_limit()
CREATE OR REPLACE FUNCTION public.consume_request_rate_limit(
  p_key text,
  p_limit integer DEFAULT 6,
  p_window_seconds integer DEFAULT 60
)
RETURNS TABLE(allowed boolean, retry_after_seconds integer)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_now timestamptz := now();
  v_rec public.request_rate_limits%ROWTYPE;
  v_elapsed integer;
BEGIN
  -- Opportunistic cleanup of expired buckets (> 1 hour old)
  DELETE FROM public.request_rate_limits
  WHERE window_start < v_now - interval '1 hour';

  INSERT INTO public.request_rate_limits (bucket_key, hits, window_start)
  VALUES (p_key, 1, v_now)
  ON CONFLICT (bucket_key) DO UPDATE
  SET
    hits = CASE
      WHEN public.request_rate_limits.window_start + make_interval(secs => p_window_seconds) <= v_now THEN 1
      ELSE public.request_rate_limits.hits + 1
    END,
    window_start = CASE
      WHEN public.request_rate_limits.window_start + make_interval(secs => p_window_seconds) <= v_now THEN v_now
      ELSE public.request_rate_limits.window_start
    END
  RETURNING * INTO v_rec;

  IF v_rec.hits > p_limit THEN
    v_elapsed := GREATEST(0, floor(extract(epoch FROM (v_now - v_rec.window_start)))::integer);
    RETURN QUERY SELECT false, GREATEST(1, p_window_seconds - v_elapsed);
  ELSE
    RETURN QUERY SELECT true, 0;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.consume_request_rate_limit(text, integer, integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.consume_request_rate_limit(text, integer, integer) TO anon, authenticated, service_role;
