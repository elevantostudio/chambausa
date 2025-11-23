-- First, create the place_metadata table (run place_metadata.sql first)

-- Example: Add metadata for Museo del Palacio de Gobierno de Monterrey
-- You'll need to replace the post_slug with actual data from your posts table

-- Get the post ID for the museum post
DO $$
DECLARE
    museo_post_id UUID;
BEGIN
    -- Find the museum post
    SELECT id INTO museo_post_id
    FROM posts
    WHERE slug = 'museo-palacio-gobierno-monterrey'
    LIMIT 1;

    -- Only insert if we found the post
    IF museo_post_id IS NOT NULL THEN
        INSERT INTO place_metadata (
            post_id,
            address,
            phone,
            website,
            hours_tuesday,
            hours_wednesday,
            hours_thursday,
            hours_friday,
            hours_saturday,
            hours_sunday,
            hours_notes,
            price_notes
        ) VALUES (
            museo_post_id,
            'Calle Zaragoza s/n, Centro, Monterrey, Nuevo León',
            '(81) 2020-6600',
            'https://www.nl.gob.mx/museo-del-palacio',
            '10:00 - 18:00',
            '10:00 - 18:00',
            '10:00 - 18:00',
            '10:00 - 18:00',
            '10:00 - 18:00',
            '10:00 - 18:00',
            'Cerrado los lunes',
            'Entrada libre'
        )
        ON CONFLICT DO NOTHING;
        
        RAISE NOTICE 'Added place metadata for Museo del Palacio de Gobierno';
    ELSE
        RAISE NOTICE 'Post not found with slug: museo-palacio-gobierno-monterrey';
    END IF;
END $$;
