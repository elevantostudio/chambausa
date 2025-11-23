const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkUncategorized() {
    console.log('Checking for uncategorized posts...');

    const { data: posts, error } = await supabase
        .from('posts')
        .select(`
            title,
            slug,
            categories (
                name,
                type
            )
        `);

    if (error) {
        console.error('Error:', error);
        return;
    }

    let uncategorizedCount = 0;
    const uncategorizedList = [];

    posts.forEach(post => {
        // Check if post has any 'topic' category
        const hasTopic = post.categories.some(c => c.type === 'topic');
        if (!hasTopic) {
            uncategorizedCount++;
            uncategorizedList.push({
                title: post.title,
                slug: post.slug,
                state: post.categories.find(c => c.type === 'state')?.name || 'No State'
            });
        }
    });

    console.log(`\nTotal Posts: ${posts.length}`);
    console.log(`Uncategorized (No Topic): ${uncategorizedCount}`);

    if (uncategorizedCount > 0) {
        console.log('\n--- Sample Uncategorized Posts ---');
        uncategorizedList.slice(0, 10).forEach(p => {
            console.log(`- [${p.state}] ${p.title} (${p.slug})`);
        });
    } else {
        console.log('All posts have at least one topic category!');
    }
}

checkUncategorized();
