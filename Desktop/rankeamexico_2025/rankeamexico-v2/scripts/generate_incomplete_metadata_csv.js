const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const csv = require('csv-parser');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function generateIncompleteMetadataCSV() {
    console.log('📊 Generating CSV for museums with incomplete metadata...\n');

    // Read CSV
    const csvMuseums = [];
    await new Promise((resolve) => {
        fs.createReadStream('originalposts/museos_busqueda_adicional.csv')
            .pipe(csv())
            .on('data', (row) => {
                const normalizedRow = {};
                for (const [key, value] of Object.entries(row)) {
                    const cleanKey = key.replace(/^\uFEFF/, '');
                    normalizedRow[cleanKey] = value;
                }
                if (normalizedRow.Museo && normalizedRow.Estado) {
                    csvMuseums.push(normalizedRow);
                }
            })
            .on('end', resolve);
    });

    // Get all museum posts
    const { data: posts } = await supabase
        .from('posts')
        .select('id, title, slug, categories!inner(type)')
        .eq('categories.type', 'museum_type');

    const incompleteMuseums = [];

    for (const csvRow of csvMuseums) {
        const museumName = csvRow.Museo.trim();

        const matchedPost = posts?.find(p =>
            p.title.toLowerCase().includes(museumName.toLowerCase()) ||
            museumName.toLowerCase().includes(p.title.toLowerCase().slice(0, 20))
        );

        if (!matchedPost) continue;

        const hasGenericWebsite = csvRow.Sitio_Web === 'Información limitada';
        const hasGenericPhone = csvRow.Telefono === 'Información limitada';
        const hasGenericCost = csvRow.Costo_Entrada === 'Información limitada';
        const hasGenericHours = csvRow.Horarios === 'Información limitada';

        const genericCount = [hasGenericWebsite, hasGenericPhone, hasGenericCost, hasGenericHours].filter(v => v).length;

        // Only include if has at least one generic field
        if (genericCount > 0) {
            incompleteMuseums.push({
                UUID: matchedPost.id,
                Nombre: museumName,
                Slug: matchedPost.slug,
                Estado: csvRow.Estado,
                Ubicacion: csvRow.Ubicacion,
                Sitio_Web: csvRow.Sitio_Web,
                Telefono: csvRow.Telefono,
                Costo_Entrada: csvRow.Costo_Entrada,
                Horarios: csvRow.Horarios,
                Campos_Genericos: genericCount,
                Faltante_Website: hasGenericWebsite ? 'SI' : 'NO',
                Faltante_Telefono: hasGenericPhone ? 'SI' : 'NO',
                Faltante_Costo: hasGenericCost ? 'SI' : 'NO',
                Faltante_Horarios: hasGenericHours ? 'SI' : 'NO'
            });
        }
    }

    // Sort by generic count (descending) to put worst ones first
    incompleteMuseums.sort((a, b) => b.Campos_Genericos - a.Campos_Genericos);

    // Generate CSV
    const headers = [
        'UUID',
        'Nombre',
        'Slug',
        'Estado',
        'Ubicacion',
        'Sitio_Web',
        'Telefono',
        'Costo_Entrada',
        'Horarios',
        'Campos_Genericos',
        'Faltante_Website',
        'Faltante_Telefono',
        'Faltante_Costo',
        'Faltante_Horarios'
    ];

    let csvContent = headers.join(',') + '\n';

    incompleteMuseums.forEach(museum => {
        const row = headers.map(header => {
            let value = museum[header] || '';
            // Escape commas and quotes in CSV
            if (value.toString().includes(',') || value.toString().includes('"') || value.toString().includes('\n')) {
                value = `"${value.toString().replace(/"/g, '""')}"`;
            }
            return value;
        });
        csvContent += row.join(',') + '\n';
    });

    fs.writeFileSync('museos_informacion_incompleta.csv', csvContent, 'utf8');

    console.log(`✅ Generated CSV with ${incompleteMuseums.length} museums`);
    console.log(`📁 File saved as: museos_informacion_incompleta.csv\n`);

    console.log('📋 BREAKDOWN:');
    console.log(`  - Museums with 3/4 generic fields: ${incompleteMuseums.filter(m => m.Campos_Genericos === 3).length}`);
    console.log(`  - Museums with 2/4 generic fields: ${incompleteMuseums.filter(m => m.Campos_Genericos === 2).length}`);
    console.log(`  - Museums with 1/4 generic fields: ${incompleteMuseums.filter(m => m.Campos_Genericos === 1).length}`);
}

generateIncompleteMetadataCSV().catch(console.error);
