-- Create storage buckets for ritual files
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES 
  ('ritual-audio', 'ritual-audio', false, 10485760, ARRAY['audio/webm', 'audio/mpeg', 'audio/mp3', 'audio/wav']),
  ('ritual-photos', 'ritual-photos', false, 5242880, ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp']);

-- Storage RLS policies for ritual-audio bucket
CREATE POLICY "Users can upload their own audio files"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'ritual-audio' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own audio files"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'ritual-audio' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins can view all audio files"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'ritual-audio' AND
  has_role(auth.uid(), 'admin'::app_role)
);

-- Storage RLS policies for ritual-photos bucket
CREATE POLICY "Users can upload their own photos"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'ritual-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view their own photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'ritual-photos' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Admins can view all photos"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'ritual-photos' AND
  has_role(auth.uid(), 'admin'::app_role)
);

-- Create ritual_overrides table for manual control by the AMO
CREATE TABLE public.ritual_overrides (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  ritual_id UUID REFERENCES public.rituals(id) ON DELETE CASCADE NOT NULL,
  is_locked BOOLEAN DEFAULT false,
  is_unlocked BOOLEAN DEFAULT false,
  override_reason TEXT,
  created_by UUID NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, ritual_id)
);

ALTER TABLE public.ritual_overrides ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins can manage ritual overrides"
ON public.ritual_overrides
FOR ALL
TO authenticated
USING (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Users can view their own overrides"
ON public.ritual_overrides
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

-- Update achievements table to include description and prepare for icon
ALTER TABLE public.achievements 
ADD COLUMN IF NOT EXISTS achievement_description TEXT,
ADD COLUMN IF NOT EXISTS icon_url TEXT;

COMMENT ON COLUMN public.achievements.achievement_description IS 'Description of how this achievement is obtained';
COMMENT ON COLUMN public.achievements.icon_url IS 'URL to achievement icon/sigil image (for future use)';

-- Create index for better performance on ritual logs
CREATE INDEX IF NOT EXISTS idx_user_ritual_logs_user_ritual 
ON public.user_ritual_logs(user_id, ritual_id);

CREATE INDEX IF NOT EXISTS idx_ritual_overrides_user_ritual 
ON public.ritual_overrides(user_id, ritual_id);