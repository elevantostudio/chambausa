const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');

const inputFile = path.join(__dirname, '../originalposts/museos_mexico_informacion_completa.csv');
const outputFile = 'museum_urls.md';

function slugify(text) {
    return text
        .toString()
        .toLowerCase()
        .normalize('NFD') // Split accents
        .replace(/[\u0300-\u036f]/g, '') // Remove accents
        .trim()
        .replace(/\s+/g, '-')     // Replace spaces with -
        .replace(/[^\w\-]+/g, '') // Remove all non-word chars
        .replace(/\-\-+/g, '-');  // Replace multiple - with single -
}

console.log('Generando URLs...\n');

// Clear output file
if (fs.existsSync(outputFile)) {
    fs.unlinkSync(outputFile);
}

const results = [];

fs.createReadStream(inputFile)
    .pipe(csv())
    .on('headers', (headers) => {
        // console.log('Headers:', headers);
    })
    .on('data', (data) => results.push(data))
    .on('end', () => {
        results.forEach(row => {
            if (!row.Slug || row.Tipo1 === 'artículo') return;

            // Handle potential BOM in key names if 'Museo' is undefined
            const museoName = row.Museo || row['\uFEFFMuseo'];

            const stateSlug = slugify(row.Estado);
            const url = `http://localhost:3000/${stateSlug}/${row.Slug}`;
            fs.appendFileSync(outputFile, `- [${museoName}](${url})\n`);
        });
        console.log(`URLs written to ${outputFile}`);
    });
