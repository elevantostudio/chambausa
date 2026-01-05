-- Create user_postcard_views table for tracking individual postcard views
CREATE TABLE public.user_postcard_views (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  postcard_id UUID NOT NULL REFERENCES trigger_postcards(id) ON DELETE CASCADE,
  viewed_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  dismissed_at TIMESTAMP WITH TIME ZONE,
  viewing_duration INTEGER
);

-- Create indices for fast queries
CREATE INDEX idx_user_postcard_views_user_id ON public.user_postcard_views(user_id);
CREATE INDEX idx_user_postcard_views_postcard_id ON public.user_postcard_views(postcard_id);
CREATE INDEX idx_user_postcard_views_viewed_at ON public.user_postcard_views(viewed_at DESC);

-- Enable RLS
ALTER TABLE public.user_postcard_views ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own postcard views"
  ON public.user_postcard_views
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own postcard views"
  ON public.user_postcard_views
  FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own postcard views"
  ON public.user_postcard_views
  FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can view all postcard views"
  ON public.user_postcard_views
  FOR SELECT
  TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role));