const fs = require('fs');
const csv = require('csv-parser');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function analyzeMissingContent() {
    console.log('Fetching existing slugs from Supabase...');

    // 1. Get all existing slugs
    const { data: existingPosts, error } = await supabase
        .from('posts')
        .select('slug');

    if (error) {
        console.error('Error fetching existing posts:', error);
        return;
    }

    const existingSlugs = new Set(existingPosts.map(p => p.slug));
    console.log(`Found ${existingSlugs.size} existing posts in DB.`);

    // 2. Read CSV
    const csvFilePath = 'originalposts/Entradas-Export-2025-February-17-1750.csv';
    const missingPosts = [];
    let totalCsvRows = 0;

    console.log(`Reading CSV: ${csvFilePath}...`);

    fs.createReadStream(csvFilePath)
        .pipe(csv())
        .on('data', (row) => {
            totalCsvRows++;
            // Assuming the CSV has a 'Slug' or similar column. 
            // We need to normalize it to check against our DB.
            // Adjust column name based on actual CSV structure if needed.
            // For now, I'll log the first row keys to be sure.
            if (totalCsvRows === 1) {
                console.log('CSV Columns:', Object.keys(row));
            }

            const slug = row['Slug'] || row['slug']; // Try common names

            if (slug && !existingSlugs.has(slug)) {
                missingPosts.push({
                    title: row['Title'] || row['title'] || 'No Title',
                    slug: slug
                });
            }
        })
        .on('end', () => {
            console.log(`Total CSV Rows: ${totalCsvRows}`);
            console.log(`Missing Posts: ${missingPosts.length}`);

            if (missingPosts.length > 0) {
                console.log('\n--- Sample Missing Posts ---');
                missingPosts.slice(0, 5).forEach(p => console.log(`- ${p.title} (${p.slug})`));
            } else {
                console.log('All posts from CSV seem to be in the database!');
            }
        });
}

analyzeMissingContent();
