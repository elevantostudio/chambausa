const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const categoriesToCreate = [
    { name: 'Gastronomía', slug: 'gastronomia', type: 'topic' },
    { name: 'Guías de Viaje', slug: 'guias-de-viaje', type: 'topic' }
];

const postAssignments = {
    'platillos-tipicos-aguascalientes': ['gastronomia'],
    'platillos-tipicos-yucatan': ['gastronomia'],
    'palabras-nahuatl-espanol': ['historia-y-cultura'],
    'hotel-blanquita-tamaulipas': ['hoteles'],
    '15-cosas-ver-hacer-merida': ['guias-de-viaje'],
    'que-hacer-tepoztlan': ['pueblos-magicos', 'guias-de-viaje']
};

async function assignMissingTopics() {
    console.log('Starting missing topic assignment...');

    // 1. Create Categories
    for (const cat of categoriesToCreate) {
        const { error } = await supabase
            .from('categories')
            .upsert(cat, { onConflict: 'slug' })
            .select()
            .single();

        if (error) {
            console.error(`Error creating category ${cat.name}:`, error.message);
        } else {
            console.log(`Category ensured: ${cat.name}`);
        }
    }

    // 2. Assign to Posts
    for (const [slug, categorySlugs] of Object.entries(postAssignments)) {
        // Get Post ID
        const { data: post, error: postError } = await supabase
            .from('posts')
            .select('id')
            .eq('slug', slug)
            .single();

        if (postError || !post) {
            console.log(`Post not found: ${slug}`);
            continue;
        }

        // Get Category IDs
        const { data: categories, error: catError } = await supabase
            .from('categories')
            .select('id, name')
            .in('slug', categorySlugs);

        if (catError || !categories) {
            console.error(`Error fetching categories for ${slug}:`, catError);
            continue;
        }

        // Create links
        for (const cat of categories) {
            const { error: linkError } = await supabase
                .from('post_categories')
                .upsert({
                    post_id: post.id,
                    category_id: cat.id
                }, { onConflict: 'post_id,category_id' });

            if (linkError) {
                console.error(`Error linking ${slug} to ${cat.name}:`, linkError.message);
            } else {
                console.log(`Linked ${slug} -> ${cat.name}`);
            }
        }
    }
    console.log('Done!');
}

assignMissingTopics();
