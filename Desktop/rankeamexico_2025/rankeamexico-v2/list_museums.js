const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function listMuseums() {
    console.log('Fetching museums...');

    // Fetch posts with 'Museos' category
    // We need to use !inner to filter by category, but we also want the state info
    const { data: posts, error } = await supabase
        .from('posts')
        .select(`
            title,
            slug,
            categories!inner (
                name,
                slug,
                type
            )
        `)
        .eq('categories.slug', 'museos');

    if (error) {
        console.error('Error fetching museums:', error);
        return;
    }

    // Now fetch full details for these posts to get their State
    const postIds = posts.map(p => p.slug);

    const { data: fullPosts, error: fullError } = await supabase
        .from('posts')
        .select(`
            title,
            slug,
            categories (
                name,
                slug,
                type
            )
        `)
        .in('slug', postIds);

    if (fullError) {
        console.error('Error fetching full details:', fullError);
        return;
    }

    console.log(`Found ${fullPosts.length} museums. Generating report...`);

    let markdown = '# Lista de Museos en RankeaMéxico\n\n';
    markdown += `Total encontrados: ${fullPosts.length}\n\n`;
    markdown += `| Museo | Estado | Slug |\n`;
    markdown += `| :--- | :--- | :--- |\n`;

    // Sort by State then Title
    fullPosts.sort((a, b) => {
        const stateA = a.categories.find(c => c.type === 'state')?.name || 'ZZZ';
        const stateB = b.categories.find(c => c.type === 'state')?.name || 'ZZZ';
        if (stateA !== stateB) return stateA.localeCompare(stateB);
        return a.title.localeCompare(b.title);
    });

    fullPosts.forEach(post => {
        const state = post.categories.find(c => c.type === 'state')?.name || 'Sin Estado';
        markdown += `| ${post.title} | ${state} | \`${post.slug}\` |\n`;
    });

    fs.writeFileSync('museums_list.md', markdown);
    console.log('Report generated: museums_list.md');
}

listMuseums();
