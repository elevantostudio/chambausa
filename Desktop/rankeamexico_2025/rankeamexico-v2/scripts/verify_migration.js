require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function verify() {
    console.log('🔍 Verifying migration...');

    // 1. Check Categories
    const { count: catCount, error: catError } = await supabase
        .from('categories')
        .select('*', { count: 'exact', head: true });

    if (catError) console.error('Error checking categories:', catError);
    else console.log(`✅ Categories count: ${catCount}`);

    // 2. Check Posts
    const { count: postCount, error: postError } = await supabase
        .from('posts')
        .select('*', { count: 'exact', head: true });

    if (postError) console.error('Error checking posts:', postError);
    else console.log(`✅ Posts count: ${postCount}`);

    // 3. Check a specific post with categories
    const { data: posts, error: queryError } = await supabase
        .from('posts')
        .select(`
      title,
      slug,
      categories (
        name,
        type
      )
    `)
        .limit(1);

    if (queryError) console.error('Error fetching sample post:', queryError);
    else {
        console.log('\n📝 Sample Post:');
        console.log(JSON.stringify(posts[0], null, 2));
    }
}

verify();
