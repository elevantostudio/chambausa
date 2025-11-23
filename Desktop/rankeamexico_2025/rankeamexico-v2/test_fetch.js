const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function testFetch() {
    console.log('Testing getPostsByState logic (two-step)...');
    const stateSlug = 'nuevo-leon';

    // 1. Get IDs
    const { data: statePosts, error: stateError } = await supabase
        .from('posts')
        .select('id, categories!inner(slug)')
        .eq('categories.slug', stateSlug)
        .limit(3);

    if (stateError) {
        console.error('Error fetching IDs:', stateError);
        return;
    }

    const postIds = statePosts.map(p => p.id);

    // 2. Get Full Data
    const { data, error } = await supabase
        .from('posts')
        .select(`
      title,
      categories (
        name,
        slug,
        type
      )
    `)
        .in('id', postIds);

    if (error) {
        console.error('Error fetching full data:', error);
        return;
    }

    console.log('Returned posts:', data.length);
    data.forEach(post => {
        console.log(`Post: ${post.title}`);
        console.log(`Categories found: ${post.categories.map(c => c.name).join(', ')}`);
    });
}

testFetch();
