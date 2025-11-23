require('dotenv').config({ path: '.env.local' });
const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');
const { createClient } = require('@supabase/supabase-js');

// Configuration
const CSV_PATH = path.join(__dirname, '../originalposts/Entradas-Export-2025-February-17-1750.csv');
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY; // Must use Service Role for bulk inserts

if (!SUPABASE_URL || !SUPABASE_KEY) {
    console.error('❌ Error: Missing Supabase credentials in .env.local');
    console.error('Required: NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY');
    process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Constants
const STATES = [
    'Aguascalientes', 'Baja California', 'Baja California Sur', 'Campeche', 'Chiapas', 'Chihuahua',
    'Ciudad de México', 'Coahuila', 'Colima', 'Durango', 'Guanajuato', 'Guerrero', 'Hidalgo',
    'Jalisco', 'México', 'Michoacán', 'Morelos', 'Nayarit', 'Nuevo León', 'Oaxaca', 'Puebla',
    'Querétaro', 'Quintana Roo', 'San Luis Potosí', 'Sinaloa', 'Sonora', 'Tabasco', 'Tamaulipas',
    'Tlaxcala', 'Veracruz', 'Yucatán', 'Zacatecas'
];

const TOPIC_MAPPING = {
    'Museos': 'Museos',
    'Pueblos Mágicos': 'Pueblos Mágicos',
    'Mapas': 'Mapas',
    'Parques': 'Parques y Naturaleza',
    'Lugares Turísticos': 'Lugares Turísticos',
    'Historia': 'Historia y Cultura',
    'Tradiciones': 'Historia y Cultura',
    'Fiestas': 'Historia y Cultura',
    'Gastronomía': 'Gastronomía',
    'Comida': 'Gastronomía',
    'Leyendas': 'Mitos y Leyendas'
};

async function migrate() {
    console.log('🚀 Starting migration...');

    // 1. Read CSV
    const content = fs.readFileSync(CSV_PATH);
    const records = parse(content, { columns: true, skip_empty_lines: true });
    console.log(`📊 Found ${records.length} posts in CSV.`);

    // 2. Prepare Categories (States + Topics)
    const categoriesMap = new Map(); // Name -> ID

    // Insert States
    for (const state of STATES) {
        const slug = state.toLowerCase().replace(/ /g, '-').normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const { data, error } = await supabase
            .from('categories')
            .upsert({ name: state, slug, type: 'state' }, { onConflict: 'slug' })
            .select()
            .single();

        if (error) console.error(`Error inserting state ${state}:`, error.message);
        else categoriesMap.set(state, data.id);
    }

    // Insert Topics
    const uniqueTopics = new Set(Object.values(TOPIC_MAPPING));
    for (const topic of uniqueTopics) {
        const slug = topic.toLowerCase().replace(/ /g, '-').normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const { data, error } = await supabase
            .from('categories')
            .upsert({ name: topic, slug, type: 'topic' }, { onConflict: 'slug' })
            .select()
            .single();

        if (error) console.error(`Error inserting topic ${topic}:`, error.message);
        else categoriesMap.set(topic, data.id);
    }

    console.log('✅ Categories synced.');

    // 3. Process Posts
    let successCount = 0;

    for (const record of records) {
        const originalId = parseInt(record.ID);
        const title = record.Title;
        const oldSlug = record.Slug;
        const contentHtml = record.Content; // We might want to clean this later
        const rawCategories = record['Categorías'] ? record['Categorías'].split('|') : [];

        // Determine Categories for this post
        const postCategoryIds = new Set();

        // Check for States
        let assignedState = null;
        for (const cat of rawCategories) {
            const cleanCat = cat.trim();
            // Direct match
            if (STATES.includes(cleanCat)) {
                postCategoryIds.add(categoriesMap.get(cleanCat));
                assignedState = cleanCat;
            }
            // Partial match (e.g. "Museos Nuevo León")
            else {
                for (const state of STATES) {
                    if (cleanCat.includes(state)) {
                        postCategoryIds.add(categoriesMap.get(state));
                        assignedState = state;
                    }
                }
            }
        }

        // Check for Topics
        for (const cat of rawCategories) {
            const cleanCat = cat.trim();
            for (const [keyword, topicName] of Object.entries(TOPIC_MAPPING)) {
                if (cleanCat.includes(keyword)) {
                    postCategoryIds.add(categoriesMap.get(topicName));
                }
            }
        }

        // Insert Post
        const { data: post, error: postError } = await supabase
            .from('posts')
            .upsert({
                original_id: originalId,
                title: title,
                slug: oldSlug, // Keeping old slug as main slug for now to preserve URLs if possible, or we can generate new ones
                old_slug: oldSlug,
                content: contentHtml,
                status: 'published',
                published_at: record.Date
            }, { onConflict: 'slug' })
            .select()
            .single();

        if (postError) {
            console.error(`❌ Error inserting post "${title}":`, postError.message);
            continue;
        }

        // Insert Category Relations
        if (postCategoryIds.size > 0) {
            const relations = Array.from(postCategoryIds).map(catId => ({
                post_id: post.id,
                category_id: catId
            }));

            const { error: relError } = await supabase.from('post_categories').upsert(relations);
            if (relError) console.error(`Error linking categories for "${title}":`, relError.message);
        }

        // Insert Redirect (Example logic: if we changed the slug structure)
        // For now, we are keeping the slug, but if we moved to /estado/slug, we would add a redirect here.
        // Let's assume we want to redirect /old-category/slug to /new-state/slug
        // But we don't know the exact old URL structure without more info. 
        // For now, we just ensure the content is there.

        successCount++;
        if (successCount % 50 === 0) console.log(`...processed ${successCount} posts`);
    }

    console.log(`🎉 Migration complete! Successfully imported ${successCount} posts.`);
}

migrate().catch(console.error);
