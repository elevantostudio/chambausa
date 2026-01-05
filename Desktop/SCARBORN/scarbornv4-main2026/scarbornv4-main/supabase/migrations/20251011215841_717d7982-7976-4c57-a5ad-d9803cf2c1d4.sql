-- Add unlock_condition and ritual_config to rituals table
ALTER TABLE public.rituals 
ADD COLUMN IF NOT EXISTS unlock_condition TEXT DEFAULT 'previous_ritual_completed',
ADD COLUMN IF NOT EXISTS ritual_config JSONB DEFAULT '{}'::jsonb;

-- Add comment to explain ritual_config structure
COMMENT ON COLUMN public.rituals.ritual_config IS 'Configuration for ritual behavior. For confirmation type: {"requires_input": boolean, "input_type": "text"|"textarea"|null, "input_label": string, "button_text": string}';

-- Add index for better performance on ritual_order queries
CREATE INDEX IF NOT EXISTS idx_rituals_phase_order ON public.rituals(phase_id, ritual_order);