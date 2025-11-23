require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkStates() {
    // Fetch all posts with their categories
    const { data: posts, error } = await supabase
        .from('posts')
        .select(`
      id,
      title,
      categories (
        name,
        type
      )
    `);

    if (error) {
        console.error(error);
        return;
    }

    let noStateCount = 0;
    const noStateExamples = [];

    posts.forEach(post => {
        const hasState = post.categories.some(c => c.type === 'state');
        if (!hasState) {
            noStateCount++;
            if (noStateExamples.length < 5) noStateExamples.push(post.title);
        }
    });

    console.log(`Total Posts: ${posts.length}`);
    console.log(`Posts WITHOUT State: ${noStateCount}`);
    if (noStateCount > 0) {
        console.log('Examples:', noStateExamples);
    }
}

checkStates();
