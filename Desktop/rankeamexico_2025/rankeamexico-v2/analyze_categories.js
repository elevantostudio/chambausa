const fs = require('fs');
const path = require('path');
const { parse } = require('csv-parse/sync');

const csvPath = 'c:\\Users\\jonal\\Desktop\\rankeamexico_2025\\rankeamexico-v2\\originalposts\\Entradas-Export-2025-February-17-1750.csv';
const content = fs.readFileSync(csvPath);

const records = parse(content, {
    columns: true,
    skip_empty_lines: true
});

const categories = {};
const rawCategories = new Set();

records.forEach(record => {
    const cats = record['Categorías'] || '';
    if (cats) {
        // Split by pipe if multiple categories exist
        const splitCats = cats.split('|');
        splitCats.forEach(cat => {
            const trimmed = cat.trim();
            categories[trimmed] = (categories[trimmed] || 0) + 1;
            rawCategories.add(trimmed);
        });
    }
});

console.log('Total Posts:', records.length);
console.log('Unique Categories:', Object.keys(categories).length);
console.log('\nTop 20 Categories:');
Object.entries(categories)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .forEach(([cat, count]) => {
        console.log(`${count}: ${cat}`);
    });
