const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function analyzeCounts() {
    console.log('Fetching posts...');

    const { data: posts, error } = await supabase
        .from('posts')
        .select(`
            categories (
                name,
                type
            )
        `);

    if (error) {
        console.error('Error:', error);
        return;
    }

    const stateCounts = {};

    posts.forEach(post => {
        const stateCats = post.categories.filter(c => c.type === 'state');
        stateCats.forEach(state => {
            stateCounts[state.name] = (stateCounts[state.name] || 0) + 1;
        });
    });

    // Convert to array and sort
    const sortedStates = Object.entries(stateCounts)
        .sort(([, a], [, b]) => a - b);

    console.log('\n--- Estados con MENOS artículos ---\n');
    sortedStates.slice(0, 10).forEach(([state, count]) => {
        console.log(`${state}: ${count} artículos`);
    });

    console.log('\n--- Estados con MÁS artículos ---\n');
    sortedStates.slice(-5).reverse().forEach(([state, count]) => {
        console.log(`${state}: ${count} artículos`);
    });

    console.log('\nTotal de estados encontrados:', sortedStates.length);
}

analyzeCounts();
