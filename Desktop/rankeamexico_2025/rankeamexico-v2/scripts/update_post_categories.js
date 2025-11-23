const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function updatePost() {
    const slug = 'mejores-museos-monterrey';

    // 1. Get Post ID
    const { data: post } = await supabase
        .from('posts')
        .select('id')
        .eq('slug', slug)
        .single();

    if (!post) {
        console.error('Post not found');
        return;
    }

    console.log(`Updating post ${post.id}...`);

    // 2. Remove unwanted categories
    const categoriesToRemove = ['Lugares Turísticos', 'Museos', 'MUSEOS LISTADO'];

    // Get IDs of categories to remove
    const { data: catsToRemove } = await supabase
        .from('categories')
        .select('id, name')
        .in('name', categoriesToRemove);

    if (catsToRemove && catsToRemove.length > 0) {
        const ids = catsToRemove.map(c => c.id);
        const { error: removeError } = await supabase
            .from('post_categories')
            .delete()
            .eq('post_id', post.id)
            .in('category_id', ids);

        if (removeError) console.error('Error removing categories:', removeError);
        else console.log('Removed categories:', catsToRemove.map(c => c.name));
    }

    // 3. Add "Blog" category
    // First check if it exists
    let { data: blogCat } = await supabase
        .from('categories')
        .select('id')
        .eq('slug', 'blog')
        .single();

    if (!blogCat) {
        // Create Blog category if not exists
        const { data: newBlog, error: createError } = await supabase
            .from('categories')
            .insert({ name: 'Blog', slug: 'blog', type: 'topic' })
            .select()
            .single();

        if (createError) console.error('Error creating Blog category:', createError);
        else blogCat = newBlog;
    }

    if (blogCat) {
        const { error: addError } = await supabase
            .from('post_categories')
            .upsert({ post_id: post.id, category_id: blogCat.id }, { onConflict: 'post_id, category_id', ignoreDuplicates: true });

        if (addError) console.error('Error adding Blog category:', addError);
        else console.log('Added Blog category');
    }

    // 4. Remove Place Metadata
    const { error: metaError } = await supabase
        .from('place_metadata')
        .delete()
        .eq('post_id', post.id);

    if (metaError) console.error('Error removing metadata:', metaError);
    else console.log('Removed place metadata');
}

updatePost();
