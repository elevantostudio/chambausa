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

const inputFile = path.join(__dirname, '../originalposts/museoscategoriastipo - Sheet1.csv');
const results = [];

function slugify(text) {
    return text
        .toString()
        .toLowerCase()
        .trim()
        .replace(/\s+/g, '-')     // Replace spaces with -
        .replace(/[^\w\-]+/g, '') // Remove all non-word chars
        .replace(/\-\-+/g, '-');  // Replace multiple - with single -
}

fs.createReadStream(inputFile)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
        console.log(`Processing ${results.length} rows...`);

        // 1. Collect unique categories
        const categoriesSet = new Set();

        for (const row of results) {
            if (row.Tipo1) categoriesSet.add(row.Tipo1.trim());
            if (row.Tipo2) categoriesSet.add(row.Tipo2.trim());
        }

        // 2. Insert Categories
        console.log('Inserting categories...');
        const categoryMap = new Map(); // Name -> ID

        for (const catName of categoriesSet) {
            if (!catName || catName.toLowerCase() === 'artículo') continue; // Skip 'artículo' or empty

            const slug = slugify(catName);

            // Check if exists
            let { data: existing } = await supabase
                .from('categories')
                .select('id')
                .eq('slug', slug)
                .single();

            if (existing) {
                categoryMap.set(catName, existing.id);
            } else {
                // Insert
                const { data: newCat, error } = await supabase
                    .from('categories')
                    .insert({
                        name: catName.toUpperCase(), // Store as uppercase for display
                        slug: slug,
                        type: 'museum_type'
                    })
                    .select()
                    .single();

                if (error) {
                    console.error(`Error inserting category ${catName}:`, error.message);
                } else if (newCat) {
                    console.log(`Created category: ${catName}`);
                    categoryMap.set(catName, newCat.id);
                }
            }
        }

        // 3. Link Posts to Categories
        console.log('Linking posts...');

        for (const row of results) {
            const slug = row.Slug;
            if (!slug) continue;

            // Get Post ID
            const { data: post } = await supabase
                .from('posts')
                .select('id')
                .eq('slug', slug)
                .single();

            if (!post) {
                console.warn(`Post not found: ${slug}`);
                continue;
            }

            const categoriesToLink = [];
            if (row.Tipo1 && categoryMap.has(row.Tipo1.trim())) categoriesToLink.push(categoryMap.get(row.Tipo1.trim()));
            if (row.Tipo2 && categoryMap.has(row.Tipo2.trim())) categoriesToLink.push(categoryMap.get(row.Tipo2.trim()));

            for (const catId of categoriesToLink) {
                const { error } = await supabase
                    .from('post_categories')
                    .upsert({
                        post_id: post.id,
                        category_id: catId
                    }, { onConflict: 'post_id, category_id', ignoreDuplicates: true });

                if (error) {
                    console.error(`Error linking ${slug} to category ${catId}:`, error.message);
                }
            }
        }

        console.log('Import completed.');
    });
