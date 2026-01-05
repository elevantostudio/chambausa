-- Create trigger_postcards table for storing postcard phrases
CREATE TABLE public.trigger_postcards (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  main_phrase TEXT NOT NULL,
  sub_phrase TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  created_by UUID REFERENCES auth.users(id),
  display_count INTEGER DEFAULT 0,
  last_displayed_at TIMESTAMP WITH TIME ZONE
);

-- Enable RLS
ALTER TABLE public.trigger_postcards ENABLE ROW LEVEL SECURITY;

-- Admins can manage all postcards
CREATE POLICY "Admins can manage trigger postcards"
ON public.trigger_postcards
FOR ALL
USING (has_role(auth.uid(), 'admin'::app_role));

-- Users can view active postcards
CREATE POLICY "Users can view active trigger postcards"
ON public.trigger_postcards
FOR SELECT
USING (is_active = true);

-- Create index for better performance
CREATE INDEX idx_trigger_postcards_active ON public.trigger_postcards(is_active, last_displayed_at);

-- Insert some example postcards
INSERT INTO public.trigger_postcards (main_phrase, sub_phrase) VALUES
('Resistir es inútil', 'Tu cuerpo ya decidió por ti.'),
('Solo obedeces cuando nadie te ve', 'Es ahí donde tu entrega se vuelve verdad.');