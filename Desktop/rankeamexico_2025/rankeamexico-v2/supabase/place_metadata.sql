-- Place Metadata Table
-- Stores structured information for physical locations (museums, restaurants, etc.)

CREATE TABLE IF NOT EXISTS place_metadata (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  
  -- Location
  address TEXT,
  latitude DECIMAL(10, 8),
  longitude DECIMAL(11, 8),
  
  -- Contact
  phone TEXT,
  email TEXT,
  website TEXT,
  
  -- Schedule
  hours_monday TEXT,
  hours_tuesday TEXT,
  hours_wednesday TEXT,
  hours_thursday TEXT,
  hours_friday TEXT,
  hours_saturday TEXT,
  hours_sunday TEXT,
  hours_notes TEXT, -- e.g., "Cerrado en días festivos"
  
  -- Pricing
  price_adult DECIMAL(10, 2),
  price_child DECIMAL(10, 2),
  price_student DECIMAL(10, 2),
  price_senior DECIMAL(10, 2),
  price_notes TEXT, -- e.g., "Entrada libre los domingos"
  
  -- Metadata
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for faster lookups
CREATE INDEX idx_place_metadata_post_id ON place_metadata(post_id);

-- RLS Policies
ALTER TABLE place_metadata ENABLE ROW LEVEL SECURITY;

-- Allow public read access
CREATE POLICY "Allow public read access to place metadata"
  ON place_metadata
  FOR SELECT
  TO public
  USING (true);
