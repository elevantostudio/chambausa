const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Error: Supabase environment variables not found.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const inputFile = path.join(__dirname, '../originalposts/museos_mexico_informacion_completa.csv');
const results = [];

fs.createReadStream(inputFile)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
        console.log(`Processing ${results.length} rows...`);

        for (const row of results) {
            const slug = row.Slug;
            if (!slug || row.Tipo1 === 'artículo') continue; // Skip articles or empty slugs

            // 1. Get Post ID
            const { data: post } = await supabase
                .from('posts')
                .select('id')
                .eq('slug', slug)
                .single();

            if (!post) {
                console.warn(`Post not found: ${slug}`);
                continue;
            }

            // 2. Prepare Metadata
            const metadata = {
                post_id: post.id,
                address: row.Ubicacion || null,
                phone: row.Telefono || null,
                website: row.Sitio_Web === 'Buscar en línea' ? null : row.Sitio_Web,
                price_notes: row.Costo_Entrada === 'Consultar con el museo' ? null : row.Costo_Entrada,
                hours_notes: row.Horarios === 'Consultar con el museo' ? null : row.Horarios,
                updated_at: new Date().toISOString()
            };

            // Remove null keys if you want, but Supabase handles nulls fine.
            // We use upsert based on post_id if we had a unique constraint on post_id in place_metadata,
            // but the schema shows a PK on 'id'. 
            // However, we want one metadata entry per post.
            // The schema has: CREATE INDEX idx_place_metadata_post_id ON place_metadata(post_id);
            // It DOES NOT have a unique constraint on post_id, which is a bit risky for upsert.
            // But let's check if we can find existing metadata for this post first.

            const { data: existing } = await supabase
                .from('place_metadata')
                .select('id')
                .eq('post_id', post.id)
                .single();

            if (existing) {
                // Update
                const { error } = await supabase
                    .from('place_metadata')
                    .update(metadata)
                    .eq('id', existing.id);

                if (error) console.error(`Error updating metadata for ${slug}:`, error.message);
                else console.log(`Updated metadata for ${slug}`);
            } else {
                // Insert
                const { error } = await supabase
                    .from('place_metadata')
                    .insert(metadata);

                if (error) console.error(`Error inserting metadata for ${slug}:`, error.message);
                else console.log(`Inserted metadata for ${slug}`);
            }
        }

        console.log('Import completed.');
    });
