const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const fs = require('fs');

async function inspectPosts() {
    console.log('Fetching posts for Nuevo León...');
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
        .eq('categories.slug', 'nuevo-leon');

    if (error) {
        console.error('Error fetching posts:', error);
        return;
    }

    console.log(`Found ${posts.length} posts for Nuevo León. Writing to posts_list.txt...`);

    const output = posts.map(post => `- [${post.title}] (${post.slug})`).join('\n');
    fs.writeFileSync('posts_list.txt', output);
    console.log('Done.');
}

inspectPosts();
