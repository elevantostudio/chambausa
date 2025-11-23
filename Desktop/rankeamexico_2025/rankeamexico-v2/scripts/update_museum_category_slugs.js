const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function updateMuseumCategorySlugs() {
    console.log('Fetching museum categories...');

    const { data: categories, error } = await supabase
        .from('categories')
        .select('id, name, slug')
        .eq('type', 'museum_type');

    if (error) {
        console.error('Error fetching categories:', error);
        return;
    }

    console.log(`Found ${categories.length} museum categories to update.`);

    for (const category of categories) {
        // Remove connectors like "de", "para" from slugs
        let newSlug = category.slug
            .replace(/-de-/g, '-')     // Remove "de"
            .replace(/-para-/g, '-')   // Remove "para"
            .replace(/-y-/g, '-')      // Remove "y"
            .replace(/--+/g, '-');     // Replace multiple dashes with single dash

        // If slug changed, update it
        if (newSlug !== category.slug) {
            console.log(`Updating: "${category.name}"`);
            console.log(`  Old slug: ${category.slug}`);
            console.log(`  New slug: ${newSlug}`);

            const { error: updateError } = await supabase
                .from('categories')
                .update({ slug: newSlug })
                .eq('id', category.id);

            if (updateError) {
                console.error(`  Error updating: ${updateError.message}`);
            } else {
                console.log(`  ✓ Updated successfully`);
            }
        } else {
            console.log(`Skipping: "${category.name}" (no change needed)`);
        }
    }

    console.log('\nUpdate complete!');
}

updateMuseumCategorySlugs();
