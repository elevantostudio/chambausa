const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
    console.error('Error: Supabase environment variables not found.');
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

const inputFile = path.join(__dirname, '../originalposts/museoscategorias - Sheet1.csv');
const results = [];

// Mapping for specific categories
const categoryMapping = {
    'Museos infantil': 'MUSEOS PARA NIÑOS',
    'Museos para niños': 'MUSEOS PARA NIÑOS',
    // Add others if needed, otherwise default to uppercase
};

function escapeCsv(value) {
    if (value === null || value === undefined) return '';
    const stringValue = String(value);
    if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
    }
    return stringValue;
}

fs.createReadStream(inputFile)
    .pipe(csv())
    .on('data', (data) => results.push(data))
    .on('end', async () => {
        console.log(`Processing ${results.length} rows...`);

        const enrichedData = [];

        for (const row of results) {
            const slug = row.Slug;
            let uuid = '';

            if (slug) {
                const { data, error } = await supabase
                    .from('posts')
                    .select('id')
                    .eq('slug', slug)
                    .single();

                if (data) {
                    uuid = data.id;
                } else {
                    // Try old_slug if needed, or just log warning
                    const { data: dataOld, error: errorOld } = await supabase
                        .from('posts')
                        .select('id')
                        .eq('old_slug', slug)
                        .single();
                    if (dataOld) {
                        uuid = dataOld.id;
                    } else {
                        console.warn(`UUID not found for slug: ${slug}`);
                    }
                }
            }

            // Standardize Category
            let tipo = row.TIPO || row.Tipo || ''; // Handle potential column name mismatch
            if (categoryMapping[tipo]) {
                tipo = categoryMapping[tipo];
            } else {
                tipo = tipo.toUpperCase();
            }

            // Specific fix for "MUSEOS DE ARTE" if it was "Museos de arte" (handled by toUpperCase)
            // Specific fix for "MUSEOS PARA NIÑOS" (handled by mapping)

            enrichedData.push({
                Museo: row.Museo,
                Estado: row.Estado,
                Slug: row.Slug,
                TIPO: tipo,
                UUID: uuid
            });
        }

        // Write back to CSV
        const header = ['Museo', 'Estado', 'Slug', 'TIPO', 'UUID'];
        const csvContent = [
            header.join(','),
            ...enrichedData.map(row => header.map(fieldName => escapeCsv(row[fieldName])).join(','))
        ].join('\n');

        fs.writeFileSync(inputFile, csvContent);
        console.log('CSV updated successfully.');
    });
