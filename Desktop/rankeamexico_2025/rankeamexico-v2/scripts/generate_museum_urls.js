const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const csv = require('csv-parser');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function generateMuseumURLs() {
    console.log('🔗 Generating URLs for updated museums...\n');

    // Read CSV
    const csvMuseums = [];
    await new Promise((resolve) => {
        fs.createReadStream('originalposts/museosfaltantes.csv')
            .pipe(csv())
            .on('data', (row) => {
                const normalizedRow = {};
                for (const [key, value] of Object.entries(row)) {
                    const cleanKey = key.replace(/^\uFEFF/, '');
                    normalizedRow[cleanKey] = value;
                }
                if (normalizedRow.UUID && normalizedRow.Nombre) {
                    csvMuseums.push(normalizedRow);
                }
            })
            .on('end', resolve);
    });

    // Get post data with state info
    const urls = [];

    for (const museum of csvMuseums) {
        const { data: post } = await supabase
            .from('posts')
            .select('id, title, slug, categories(slug, type)')
            .eq('id', museum.UUID)
            .single();

        if (post) {
            const stateCat = post.categories.find(c => c.type === 'state');
            const stateSlug = stateCat ? stateCat.slug : 'sin-estado';
            const url = `http://localhost:3000/${stateSlug}/${post.slug}`;

            urls.push({
                nombre: museum.Nombre,
                estado: museum.Estado,
                url: url
            });
        }
    }

    console.log('📋 URLs DE LOS MUSEOS ACTUALIZADOS:\n');
    console.log('═══════════════════════════════════════════════════════\n');

    urls.forEach(u => {
        console.log(`${u.nombre} (${u.estado})`);
        console.log(`  → ${u.url}\n`);
    });

    console.log('═══════════════════════════════════════════════════════');
    console.log(`\nTotal: ${urls.length} museos`);
}

generateMuseumURLs().catch(console.error);
