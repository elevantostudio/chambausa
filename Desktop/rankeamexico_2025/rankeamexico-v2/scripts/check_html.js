require('dotenv').config({ path: '.env.local' });
const { createClient } = require('@supabase/supabase-js');

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
);

async function checkHTML() {
    const { data, error } = await supabase
        .from('posts')
        .select('title, content')
        .eq('slug', 'museo-palacio-gobierno-monterrey')
        .single();

    if (error) {
        console.error('Error:', error);
        return;
    }

    console.log('Title:', data.title);
    console.log('\n--- First 1000 chars of HTML ---');
    console.log(data.content.substring(0, 1000));
}

checkHTML();
