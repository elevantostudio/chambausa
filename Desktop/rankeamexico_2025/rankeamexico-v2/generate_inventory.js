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

async function generateInventory() {
    console.log('Fetching all posts...');

    // Fetch all posts with their categories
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
        console.error('Error fetching posts:', error);
        return;
    }

    console.log(`Found ${posts.length} posts. Processing...`);

    // Group by State
    const inventory = {};
    const noStatePosts = [];

    posts.forEach(post => {
        const stateCats = post.categories.filter(c => c.type === 'state');
        const topicCats = post.categories.filter(c => c.type === 'topic');

        const topicNames = topicCats.map(c => c.name).join(', ');

        if (stateCats.length === 0) {
            noStatePosts.push({
                title: post.title,
                slug: post.slug,
                categories: topicNames
            });
        } else {
            stateCats.forEach(state => {
                if (!inventory[state.name]) {
                    inventory[state.name] = [];
                }
                inventory[state.name].push({
                    title: post.title,
                    slug: post.slug,
                    categories: topicNames
                });
            });
        }
    });

    // Generate Markdown
    let markdown = '# Inventario de Contenido por Estado\n\n';
    markdown += `Generado el: ${new Date().toLocaleString('es-MX')}\n\n`;

    // Sort states alphabetically
    const sortedStates = Object.keys(inventory).sort();

    for (const state of sortedStates) {
        markdown += `## ${state}\n\n`;
        markdown += `| Artículo | Categorías | Slug |\n`;
        markdown += `| :--- | :--- | :--- |\n`;

        inventory[state].forEach(item => {
            markdown += `| ${item.title} | ${item.categories || '-'} | \`${item.slug}\` |\n`;
        });

        markdown += `\n`;
    }

    if (noStatePosts.length > 0) {
        markdown += `## Sin Estado Asignado\n\n`;
        markdown += `| Artículo | Categorías | Slug |\n`;
        markdown += `| :--- | :--- | :--- |\n`;
        noStatePosts.forEach(item => {
            markdown += `| ${item.title} | ${item.categories || '-'} | \`${item.slug}\` |\n`;
        });
    }

    fs.writeFileSync('content_inventory.md', markdown);
    console.log('Inventory generated: content_inventory.md');
}

generateInventory();
