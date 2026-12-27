CREATE TABLE public.videos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tiktok_id text UNIQUE NOT NULL,
  source_url text,
  payload jsonb,
  provider text,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz NOT NULL
);
CREATE INDEX videos_expires_at_idx ON public.videos (expires_at);
GRANT SELECT ON public.videos TO anon, authenticated;
GRANT ALL ON public.videos TO service_role;
ALTER TABLE public.videos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public temporary videos are readable" ON public.videos FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE public.provider_health (
  id serial PRIMARY KEY,
  provider text NOT NULL,
  ok boolean NOT NULL,
  latency_ms integer,
  checked_at timestamptz DEFAULT now()
);
CREATE INDEX provider_health_provider_checked_at_idx ON public.provider_health (provider, checked_at DESC);
GRANT ALL ON public.provider_health TO service_role;
ALTER TABLE public.provider_health ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.rate_limit (
  ip text NOT NULL,
  window_start timestamptz NOT NULL,
  hits integer DEFAULT 0,
  PRIMARY KEY (ip, window_start)
);
GRANT ALL ON public.rate_limit TO service_role;
ALTER TABLE public.rate_limit ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.downloads (
  id bigserial PRIMARY KEY,
  tiktok_id text,
  provider text,
  kind text,
  created_at timestamptz DEFAULT now()
);
CREATE INDEX downloads_created_at_idx ON public.downloads (created_at DESC);
GRANT ALL ON public.downloads TO service_role;
ALTER TABLE public.downloads ENABLE ROW LEVEL SECURITY;

CREATE TABLE public.settings (
  key text PRIMARY KEY,
  value text
);
GRANT ALL ON public.settings TO service_role;
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.consume_rate_limit(p_ip text, p_window_start timestamptz)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_hits integer;
BEGIN
  INSERT INTO public.rate_limit (ip, window_start, hits)
  VALUES (p_ip, p_window_start, 1)
  ON CONFLICT (ip, window_start)
  DO UPDATE SET hits = rate_limit.hits + 1
  RETURNING hits INTO v_hits;
  RETURN v_hits;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.consume_rate_limit(text, timestamptz) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, timestamptz) TO service_role;