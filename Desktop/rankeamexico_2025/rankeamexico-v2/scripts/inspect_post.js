const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectPost() {
    const slug = 'mejores-museos-monterrey';

    const { data: post, error } = await supabase
        .from('posts')
        .select(`
      id,
      title,
      slug,
      categories (
        id,
        name,
        slug,
        type
      ),
      place_metadata (*)
    `)
        .eq('slug', slug)
        .single();

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log('Post:', post.title);
    console.log('Categories:', post.categories.map(c => `${c.name} (${c.type})`));
    console.log('Metadata:', post.place_metadata);
}

inspectPost();
