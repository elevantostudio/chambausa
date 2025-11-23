const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const csv = require('csv-parser');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function analyzeMuseumMetadata() {
    console.log('📊 Analyzing museum metadata from CSV...\n');

    // Read CSV
    const csvMuseums = [];
    await new Promise((resolve) => {
        fs.createReadStream('originalposts/museos_busqueda_adicional.csv')
            .pipe(csv())
            .on('data', (row) => {
                // Handle BOM in headers by normalizing keys
                const normalizedRow = {};
                for (const [key, value] of Object.entries(row)) {
                    const cleanKey = key.replace(/^\uFEFF/, ''); // Remove BOM
                    normalizedRow[cleanKey] = value;
                }

                if (normalizedRow.Museo && normalizedRow.Estado) {
                    csvMuseums.push(normalizedRow);
                }
            })
            .on('end', resolve);
    });

    console.log(`Found ${csvMuseums.length} museums in CSV\n`);

    // Get existing metadata from DB
    const { data: existingMetadata } = await supabase
        .from('place_metadata')
        .select('post_id, address, website, phone, hours_notes, price_notes');

    const metadataMap = new Map(existingMetadata?.map(m => [m.post_id, m]) || []);

    // Get all museum posts
    const { data: posts } = await supabase
        .from('posts')
        .select('id, title, slug, categories!inner(type)')
        .eq('categories.type', 'museum_type');

    const issuesFound = [];
    const matchedMuseums = [];
    const unmatchedCSV = [];

    for (const csvRow of csvMuseums) {
        const museumName = csvRow.Museo.trim();

        // Try to find matching post
        const matchedPost = posts?.find(p =>
            p.title.toLowerCase().includes(museumName.toLowerCase()) ||
            museumName.toLowerCase().includes(p.title.toLowerCase().slice(0, 20))
        );

        if (!matchedPost) {
            unmatchedCSV.push({
                name: museumName,
                state: csvRow.Estado,
                reason: 'No matching post found in database'
            });
            continue;
        }

        const existingMeta = metadataMap.get(matchedPost.id);

        // Check for data quality issues
        const hasGenericWebsite = csvRow.Sitio_Web === 'Información limitada';
        const hasGenericPhone = csvRow.Telefono === 'Información limitada';
        const hasGenericCost = csvRow.Costo_Entrada === 'Información limitada';
        const hasGenericHours = csvRow.Horarios === 'Información limitada';

        const csvHasData = !hasGenericWebsite || !hasGenericPhone || !hasGenericCost || !hasGenericHours;

        matchedMuseums.push({
            name: museumName,
            slug: matchedPost.slug,
            hasExistingMeta: !!existingMeta,
            csvHasData,
            genericFields: {
                website: hasGenericWebsite,
                phone: hasGenericPhone,
                cost: hasGenericCost,
                hours: hasGenericHours
            }
        });

        // Flag unusual patterns
        if (csvRow.Sitio_Web && csvRow.Sitio_Web.includes('www.') && !csvRow.Sitio_Web.startsWith('http')) {
            issuesFound.push(`⚠️  ${museumName}: Website missing http:// prefix`);
        }
    }

    // Print results
    console.log('═══════════════════════════════════════════════════════');
    console.log('📋 SUMMARY\n');
    console.log(`Total CSV museums: ${csvMuseums.length}`);
    console.log(`Matched to database: ${matchedMuseums.length}`);
    console.log(`Unmatched CSV entries: ${unmatchedCSV.length}`);
    console.log(`Museums with some generic data: ${matchedMuseums.filter(m => Object.values(m.genericFields).some(v => v)).length}`);
    console.log(`===============================================\n`);

    if (unmatchedCSV.length > 0) {
        console.log('🔍 UNMATCHED CSV ENTRIES:\n');
        unmatchedCSV.forEach(m => {
            console.log(`  ❌ ${m.name} (${m.state})`);
            console.log(`     Reason: ${m.reason}\n`);
        });
    }

    if (issuesFound.length > 0) {
        console.log('\n⚠️  POTENTIAL ISSUES:\n');
        issuesFound.forEach(issue => console.log(`  ${issue}`));
    }

    console.log('\n\n📊 MATCHED MUSEUMS BREAKDOWN:\n');
    matchedMuseums.forEach(m => {
        const genericCount = Object.values(m.genericFields).filter(v => v).length;
        const status = m.hasExistingMeta ? '✅ Has DB metadata' : '⚪ No DB metadata';
        const dataQuality = genericCount === 4 ? '🔴 All generic' :
            genericCount > 0 ? `🟡 ${genericCount}/4 generic` :
                '🟢 All specific';

        console.log(`  ${m.name}`);
        console.log(`    ${status} | ${dataQuality}`);
        if (genericCount > 0) {
            const genericList = Object.entries(m.genericFields)
                .filter(([_, v]) => v)
                .map(([k, _]) => k)
                .join(', ');
            console.log(`    Generic fields: ${genericList}`);
        }
        console.log('');
    });

    console.log('\n✨ Analysis complete!');
}

analyzeMuseumMetadata().catch(console.error);
