const fs = require('fs');
const { parse } = require('csv-parse/sync');

const csvPath = 'c:\\Users\\jonal\\Desktop\\rankeamexico_2025\\rankeamexico-v2\\originalposts\\Entradas-Export-2025-February-17-1750.csv';
const content = fs.readFileSync(csvPath);

const records = parse(content, {
    columns: true,
    skip_empty_lines: true
});

const examples = [];
const keywords = ['Pueblo Mágico', 'Parque', 'Tradición', 'Guanajuato'];

keywords.forEach(keyword => {
    const found = records.find(r => r.Title.includes(keyword) || r['Categorías'].includes(keyword));
    if (found) {
        examples.push({
            title: found.Title,
            categories: found['Categorías'],
            slug: found.Slug
        });
    }
});

console.log(JSON.stringify(examples, null, 2));
