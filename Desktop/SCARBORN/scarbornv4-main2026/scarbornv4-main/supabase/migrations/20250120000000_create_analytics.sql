-- ============================================
-- SISTEMA DE ANALYTICS CUSTOM PARA SCARBORN
-- ============================================

-- Tabla para tracking de sesiones
CREATE TABLE IF NOT EXISTS public.analytics_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  session_id TEXT NOT NULL,
  started_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  ended_at TIMESTAMP WITH TIME ZONE,
  duration_seconds INTEGER,
  page_count INTEGER DEFAULT 0,
  device_type TEXT, -- 'desktop', 'mobile', 'tablet'
  browser TEXT,
  referrer TEXT,
  landing_page TEXT,
  exit_page TEXT,
  is_active BOOLEAN DEFAULT true
);

-- Tabla para tracking de page views
CREATE TABLE IF NOT EXISTS public.analytics_page_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  page_path TEXT NOT NULL,
  page_title TEXT,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  time_on_page_seconds INTEGER,
  referrer TEXT,
  is_unique BOOLEAN DEFAULT false
);

-- Tabla para eventos custom
CREATE TABLE IF NOT EXISTS public.analytics_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id TEXT NOT NULL,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  event_name TEXT NOT NULL,
  event_category TEXT,
  event_value TEXT,
  properties JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_user_id ON public.analytics_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_session_id ON public.analytics_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_started_at ON public.analytics_sessions(started_at DESC);
CREATE INDEX IF NOT EXISTS idx_analytics_sessions_is_active ON public.analytics_sessions(is_active);

CREATE INDEX IF NOT EXISTS idx_analytics_page_views_session_id ON public.analytics_page_views(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_page_views_user_id ON public.analytics_page_views(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_page_views_page_path ON public.analytics_page_views(page_path);
CREATE INDEX IF NOT EXISTS idx_analytics_page_views_viewed_at ON public.analytics_page_views(viewed_at DESC);

CREATE INDEX IF NOT EXISTS idx_analytics_events_session_id ON public.analytics_events(session_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id ON public.analytics_events(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_event_name ON public.analytics_events(event_name);
CREATE INDEX IF NOT EXISTS idx_analytics_events_created_at ON public.analytics_events(created_at DESC);

-- Enable RLS
ALTER TABLE public.analytics_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_page_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events ENABLE ROW LEVEL SECURITY;

-- RLS Policies para analytics_sessions
CREATE POLICY "Users can insert own sessions"
  ON public.analytics_sessions
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can view own sessions"
  ON public.analytics_sessions
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can update own sessions"
  ON public.analytics_sessions
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Admins can view all sessions"
  ON public.analytics_sessions
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies para analytics_page_views
CREATE POLICY "Users can insert own page views"
  ON public.analytics_page_views
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can view own page views"
  ON public.analytics_page_views
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Admins can view all page views"
  ON public.analytics_page_views
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- RLS Policies para analytics_events
CREATE POLICY "Users can insert own events"
  ON public.analytics_events
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Users can view own events"
  ON public.analytics_events
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id OR user_id IS NULL);

CREATE POLICY "Admins can view all events"
  ON public.analytics_events
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));

-- Función para obtener usuarios activos en tiempo real (últimos 5 minutos)
CREATE OR REPLACE FUNCTION get_active_users_count()
RETURNS INTEGER AS $$
  SELECT COUNT(DISTINCT user_id)
  FROM public.analytics_sessions
  WHERE is_active = true
    AND started_at > NOW() - INTERVAL '5 minutes';
$$ LANGUAGE SQL SECURITY DEFINER;

-- Función para obtener stats de visitas en un rango de fechas
CREATE OR REPLACE FUNCTION get_visits_stats(start_date TIMESTAMP, end_date TIMESTAMP)
RETURNS TABLE (
  total_visits BIGINT,
  unique_visitors BIGINT,
  total_page_views BIGINT,
  avg_session_duration NUMERIC,
  avg_pages_per_session NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT
    COUNT(DISTINCT s.session_id)::BIGINT as total_visits,
    COUNT(DISTINCT s.user_id)::BIGINT as unique_visitors,
    COUNT(pv.id)::BIGINT as total_page_views,
    COALESCE(AVG(s.duration_seconds), 0)::NUMERIC as avg_session_duration,
    COALESCE(AVG(s.page_count), 0)::NUMERIC as avg_pages_per_session
  FROM public.analytics_sessions s
  LEFT JOIN public.analytics_page_views pv ON pv.session_id = s.session_id
  WHERE s.started_at BETWEEN start_date AND end_date;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

