-- Add pillars column to rituals table
ALTER TABLE public.rituals 
ADD COLUMN pillars TEXT[] DEFAULT '{}';

-- Add GIN index for efficient array searches
CREATE INDEX idx_rituals_pillars ON public.rituals USING GIN (pillars);

COMMENT ON COLUMN public.rituals.pillars IS 'Array of Scarborn pillar identifiers that this ritual belongs to';