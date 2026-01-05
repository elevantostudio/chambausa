-- Add terms acceptance tracking to profiles
ALTER TABLE public.profiles 
ADD COLUMN terms_accepted_at TIMESTAMP WITH TIME ZONE DEFAULT NULL;

-- Create index for quick queries
CREATE INDEX idx_profiles_terms_accepted ON public.profiles(terms_accepted_at);

COMMENT ON COLUMN public.profiles.terms_accepted_at IS 'Timestamp when user accepted Scarborn warning terms';