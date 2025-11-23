const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const csv = require('csv-parser');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function updateMuseumData() {
    console.log('📊 Procesando actualizaciones de museos...\n');

    // Read CSV
    const csvMuseums = [];
    await new Promise((resolve) => {
        fs.createReadStream('originalposts/museos_informacionmascompletav2.csv')
            .pipe(csv())
            .on('data', (row) => {
                const normalizedRow = {};
                for (const [key, value] of Object.entries(row)) {
                    const cleanKey = key.replace(/^\uFEFF/, '');
                    normalizedRow[cleanKey] = value;
                }
                if (normalizedRow.Museo) {
                    csvMuseums.push(normalizedRow);
                }
            })
            .on('end', resolve);
    });

    console.log(`✅ CSV cargado: ${csvMuseums.length} museos\n`);

    const updates = [];
    const errors = [];
    const skipped = [];

    for (const museum of csvMuseums) {
        const museumName = museum.Museo.trim();

        // Find museum by name
        const { data: posts } = await supabase
            .from('posts')
            .select('id, title')
            .ilike('title', `%${museumName}%`)
            .limit(1);

        if (!posts || posts.length === 0) {
            errors.push(`❌ No se encontró: ${museumName}`);
            continue;
        }

        const fullUuid = posts[0].id;

        // Prepare metadata to update
        const metadataUpdate = {};

        if (museum.Ubicación && museum.Ubicación !== 'Sin datos' && museum.Ubicación !== 'Información pendiente de verificación') {
            metadataUpdate.address = museum.Ubicación;
        }

        if (museum['Sitio Web'] && museum['Sitio Web'] !== 'Sin datos' && museum['Sitio Web'] !== '🔗 Visitar') {
            metadataUpdate.website = museum['Sitio Web'];
        }

        if (museum.Teléfono && museum.Teléfono !== 'Sin datos' && museum.Teléfono !== 'Buscar en línea') {
            metadataUpdate.phone = museum.Teléfono;
        }

        if (museum.Costo && museum.Costo !== 'Sin datos') {
            metadataUpdate.price_notes = museum.Costo;
        }

        if (museum.Horarios && museum.Horarios !== 'Sin datos') {
            metadataUpdate.hours_notes = museum.Horarios;
        }

        if (Object.keys(metadataUpdate).length === 0) {
            skipped.push(`⚪ ${museumName}: Sin datos para actualizar`);
            continue;
        }

        // Check if metadata exists
        const { data: existingMeta } = await supabase
            .from('place_metadata')
            .select('*')
            .eq('post_id', fullUuid)
            .single();

        let result;
        if (existingMeta) {
            // Update existing
            result = await supabase
                .from('place_metadata')
                .update(metadataUpdate)
                .eq('post_id', fullUuid);
        } else {
            // Insert new
            metadataUpdate.post_id = fullUuid;
            result = await supabase
                .from('place_metadata')
                .insert(metadataUpdate);
        }

        if (result.error) {
            errors.push(`❌ Error al actualizar ${museumName}: ${result.error.message}`);
        } else {
            const fieldsUpdated = Object.keys(metadataUpdate).filter(k => k !== 'post_id');
            updates.push({
                name: museumName,
                fields: fieldsUpdated
            });
            console.log(`✅ ${museumName}`);
            console.log(`   → ${fieldsUpdated.join(', ')}`);
        }
    }

    // Summary
    console.log('\n═══════════════════════════════════════════════════════');
    console.log('📋 RESUMEN DE ACTUALIZACIÓN\n');
    console.log(`Total procesados: ${csvMuseums.length}`);
    console.log(`Actualizados exitosamente: ${updates.length}`);
    console.log(`Sin datos para actualizar: ${skipped.length}`);
    console.log(`Errores: ${errors.length}`);
    console.log('═══════════════════════════════════════════════════════\n');

    if (skipped.length > 0) {
        console.log('⚪ SIN ACTUALIZACIONES:\n');
        skipped.forEach(msg => console.log(`  ${msg}`));
        console.log('');
    }

    if (errors.length > 0) {
        console.log('❌ ERRORES:\n');
        errors.forEach(err => console.log(`  ${err}`));
    }

    console.log('\n✨ Proceso completado!');
}

updateMuseumData().catch(console.error);
