const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const categoriesToCreate = [
    { name: 'Museos', slug: 'museos', type: 'topic' },
    { name: 'Parques Naturales', slug: 'parques-naturales', type: 'topic' },
    { name: 'Plazas Públicas', slug: 'plazas-publicas', type: 'topic' },
    { name: 'Iglesias', slug: 'iglesias', type: 'topic' },
    { name: 'Hoteles', slug: 'hoteles', type: 'topic' },
    { name: 'Pueblos Mágicos', slug: 'pueblos-magicos', type: 'topic' },
    { name: 'Parques Temáticos', slug: 'parques-tematicos', type: 'topic' },
    { name: 'Centros de Espectáculos', slug: 'centros-espectaculos', type: 'topic' },
    { name: 'Zoológicos', slug: 'zoologicos', type: 'topic' },
    { name: 'Centros Culturales', slug: 'centros-culturales', type: 'topic' },
    { name: 'Estadios', slug: 'estadios', type: 'topic' },
    { name: 'Monumentos', slug: 'monumentos', type: 'topic' }
];

const postAssignments = {
    'museo-palacio-gobierno-monterrey': ['museos'],
    'macroplaza-monterrey': ['plazas-publicas'],
    'parque-fundidora-monterrey': ['parques-naturales', 'centros-culturales'],
    'paseo-santa-lucia-monterrey': ['parques-naturales', 'plazas-publicas'],
    'grutas-garcia': ['parques-naturales'],
    'cascada-cola-de-caballo': ['parques-naturales'],
    'bioparque-estrella-monterrey': ['parques-tematicos', 'zoologicos'],
    'planetario-alfa-monterrey': ['museos', 'centros-culturales'],
    'museo-historia-mexicana': ['museos'],
    'museo-noreste-mune': ['museos'],
    'museo-marco-monterrey': ['museos'],
    'museo-obispado': ['museos'],
    'museo-metropolitano-monterrey': ['museos'],
    'museo-del-acero-horno-3': ['museos'],
    'museo-cera-monterrey': ['museos'],
    'museo-dulce-monterrey': ['museos'],
    'papalote-museo-nino-monterrey': ['museos', 'parques-tematicos'],
    'catedral-metropolitana-monterrey': ['iglesias'],
    'casa-cultura-monterrey': ['centros-culturales'],
    'parque-ecologico-chipinque': ['parques-naturales'],
    'parque-la-huasteca-monterrey': ['parques-naturales'],
    'parque-la-estanzuela': ['parques-naturales'],
    'parque-tolteca-monterrey': ['parques-naturales'],
    'parque-loroventura': ['parques-tematicos'],
    'villa-de-santiago': ['pueblos-magicos'],
    'arena-monterrey': ['centros-espectaculos'],
    'auditorio-citibanamex': ['centros-espectaculos'],
    'luztopia-monterrey': ['parques-tematicos'],
    'wishland-monterrey': ['parques-tematicos'],
    'kidzania-monterrey-guia-completa': ['parques-tematicos'],
    'camino-real-monterrey': ['hoteles'],
    'hotel-habita-monterrey': ['hoteles'],
    'live-aqua-urban-resort': ['hoteles'],
    'nh-collection-monterrey': ['hoteles'],
    'gran-hotel-ancira': ['hoteles'],
    'rankeo-hotel-fiesta-inn-parque-fundidora': ['hoteles'],
    'rankeo-hotel-antaris-cintermex': ['hoteles'],
    'hoteles-romanticos-monterrey': ['hoteles'],
    'hoteles-cerca-parque-fundidora': ['hoteles']
};

async function assignCategories() {
    console.log('Starting category assignment...');

    // 1. Create Categories
    for (const cat of categoriesToCreate) {
        const { data, error } = await supabase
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

assignCategories();
