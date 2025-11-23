const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Missing Supabase credentials');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const targetStates = [
    'zacatecas', 'campeche', 'chiapas', 'durango', 'tlaxcala',
    'tamaulipas', 'morelos', 'michoacan', 'aguascalientes', 'yucatan'
];

async function inspectTargetStates() {
    console.log('Inspecting target states...');

    const { data: posts, error } = await supabase
        .from('posts')
        .select(`
            title,
            slug,
            categories (
                name,
                slug,
                type
            )
        `);

    if (error) {
        console.error('Error:', error);
        return;
    }

    const statePosts = {};

    posts.forEach(post => {
        const stateCat = post.categories.find(c => c.type === 'state' && targetStates.includes(c.slug));
        if (stateCat) {
            if (!statePosts[stateCat.name]) {
                statePosts[stateCat.name] = [];
            }

            const topicCats = post.categories.filter(c => c.type === 'topic');
            statePosts[stateCat.name].push({
                title: post.title,
                slug: post.slug,
                topics: topicCats.map(c => c.name).join(', ')
            });
        }
    });

    let output = '';
    for (const [state, items] of Object.entries(statePosts)) {
        output += `\n--- ${state} (${items.length}) ---\n`;
        items.forEach(item => {
            output += `- [${item.title}] (${item.slug})\n`;
            output += `  Topics: ${item.topics || 'NONE'}\n`;
        });
    }

    const fs = require('fs');
    fs.writeFileSync('target_states_posts.txt', output);
    console.log('Output written to target_states_posts.txt');
}

inspectTargetStates();
