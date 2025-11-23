const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function findMissingMetadata() {
    console.log('Fetching museums...');

    // 1. Get IDs of posts with museum_type category
    const { data: museumPosts, error: museumError } = await supabase
        .from('posts')
        .select('id, categories!inner(type)')
        .eq('categories.type', 'museum_type');

    if (museumError) {
        console.error('Error fetching museums:', museumError);
        return;
    }

    const postIds = museumPosts.map(p => p.id);
    console.log(`Total museums found: ${postIds.length}`);

    // 2. Get full post data for these IDs
    const { data: museums, error: fullError } = await supabase
        .from('posts')
        .select(`
      id,
      title,
      slug,
      categories (
        slug,
        type
      )
    `)
        .in('id', postIds);

    if (fullError) {
        console.error('Error fetching full museum data:', fullError);
        return;
    }

    // 3. Get all metadata
    const { data: metadata, error: metaError } = await supabase
        .from('place_metadata')
        .select('post_id, address, website');

    if (metaError) {
        console.error('Error fetching metadata:', metaError);
        return;
    }

    const metadataMap = new Map(metadata.map(m => [m.post_id, m]));

    // 4. Filter missing or incomplete
    const missing = museums.filter(m => {
        const meta = metadataMap.get(m.id);
        if (!meta) return true; // No metadata row
        if (!meta.address) return true; // Missing address
        if (!meta.website) return true; // Missing website
        return false;
    });

    console.log(`Found ${missing.length} museums missing data (address or website).`);

    // 5. Generate Output
    let output = '# Museos con Datos Faltantes (Ubicación o Sitio Web)\n\n';
    output += '| UUID | Título | Slug | URL | Faltante |\n';
    output += '|---|---|---|---|---|\n';

    missing.forEach(m => {
        const meta = metadataMap.get(m.id);
        let missingFields = [];
        if (!meta) missingFields.push('Todo');
        else {
            if (!meta.address) missingFields.push('Ubicación');
            if (!meta.website) missingFields.push('Web');
        }

        // Find state slug
        const stateCat = m.categories.find(c => c.type === 'state');
        const stateSlug = stateCat ? stateCat.slug : 'sin-estado';

        // Check if it's a blog post
        const isBlog = m.categories.some(c => c.slug === 'blog');
        const url = isBlog ? `http://localhost:3000/blog/${m.slug}` : `http://localhost:3000/${stateSlug}/${m.slug}`;

        output += `| \`${m.id}\` | ${m.title} | ${m.slug} | ${url} | ${missingFields.join(', ')} |\n`;
    });

    fs.writeFileSync('missing_museum_metadata.md', output);
    console.log('List saved to missing_museum_metadata.md');
}

findMissingMetadata();
