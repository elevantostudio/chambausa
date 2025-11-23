const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');
const csv = require('csv-parser');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function importMuseumMetadata() {
    console.log('📊 Importing museum metadata from museosfaltantes.csv...\n');

    // Read CSV
    const csvMuseums = [];
    await new Promise((resolve) => {
        fs.createReadStream('originalposts/museosfaltantes.csv')
            .pipe(csv())
            .on('data', (row) => {
                const normalizedRow = {};
                for (const [key, value] of Object.entries(row)) {
                    const cleanKey = key.replace(/^\uFEFF/, '');
                    normalizedRow[cleanKey] = value;
                }
                if (normalizedRow.UUID && normalizedRow.Nombre) {
                    csvMuseums.push(normalizedRow);
                }
            })
            .on('end', resolve);
    });

    console.log(`Found ${csvMuseums.length} museums in CSV\n`);

    const updates = [];
    const skipped = [];

    for (const museum of csvMuseums) {
        const uuid = museum.UUID;
        const sitioWeb = museum.Sitio_Web;
        const telefono = museum.Telefono;
        const costoEntrada = museum.Costo_Entrada;
        const horarios = museum.Horarios;
        const ubicacion = museum.Ubicacion;

        // Skip if website is still "No disponible" or "Información limitada"
        const hasValidWebsite = sitioWeb &&
            sitioWeb !== 'No disponible' &&
            sitioWeb !== 'Información limitada' &&
            (sitioWeb.startsWith('http://') || sitioWeb.startsWith('https://'));

        const hasValidPhone = telefono && telefono !== 'Información limitada';
        const hasValidCost = costoEntrada && costoEntrada !== 'Información limitada';
        const hasValidHours = horarios && horarios !== 'Información limitada';
        const hasValidLocation = ubicacion && ubicacion !== 'Información limitada';

        // Check if metadata already exists
        const { data: existingMeta } = await supabase
            .from('place_metadata')
            .select('*')
            .eq('post_id', uuid)
            .single();

        const metadataToUpdate = {};

        if (hasValidWebsite) metadataToUpdate.website = sitioWeb;
        if (hasValidPhone) metadataToUpdate.phone = telefono;
        if (hasValidCost) metadataToUpdate.price_notes = costoEntrada;
        if (hasValidHours) metadataToUpdate.hours_notes = horarios;
        if (hasValidLocation) metadataToUpdate.address = ubicacion;

        if (Object.keys(metadataToUpdate).length === 0) {
            skipped.push({
                name: museum.Nombre,
                reason: 'No valid data to update'
            });
            continue;
        }

        let result;
        if (existingMeta) {
            // Update existing metadata
            result = await supabase
                .from('place_metadata')
                .update(metadataToUpdate)
                .eq('post_id', uuid);
        } else {
            // Insert new metadata
            metadataToUpdate.post_id = uuid;
            result = await supabase
                .from('place_metadata')
                .insert(metadataToUpdate);
        }

        if (result.error) {
            console.error(`❌ Error updating ${museum.Nombre}:`, result.error.message);
            skipped.push({
                name: museum.Nombre,
                reason: result.error.message
            });
        } else {
            updates.push({
                name: museum.Nombre,
                action: existingMeta ? 'Updated' : 'Inserted',
                fields: Object.keys(metadataToUpdate).filter(k => k !== 'post_id')
            });
            console.log(`✅ ${existingMeta ? 'Updated' : 'Inserted'} metadata for: ${museum.Nombre}`);
            console.log(`   Fields: ${Object.keys(metadataToUpdate).filter(k => k !== 'post_id').join(', ')}`);
        }
    }

    // Print summary
    console.log('\n═══════════════════════════════════════════════════════');
    console.log('📋 IMPORT SUMMARY\n');
    console.log(`Total museums processed: ${csvMuseums.length}`);
    console.log(`Successfully updated: ${updates.length}`);
    console.log(`Skipped: ${skipped.length}`);
    console.log('═══════════════════════════════════════════════════════\n');

    if (updates.length > 0) {
        console.log('✅ UPDATED MUSEUMS:\n');
        updates.forEach(u => {
            console.log(`  ${u.name} (${u.action})`);
            console.log(`    → ${u.fields.join(', ')}\n`);
        });
    }

    if (skipped.length > 0) {
        console.log('\n⚠️  SKIPPED MUSEUMS:\n');
        skipped.forEach(s => {
            console.log(`  ${s.name}`);
            console.log(`    Reason: ${s.reason}\n`);
        });
    }

    console.log('\n✨ Import complete!');
}

importMuseumMetadata().catch(console.error);
