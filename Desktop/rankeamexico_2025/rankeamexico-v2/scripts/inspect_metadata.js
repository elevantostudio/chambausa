const { createClient } = require('@supabase/supabase-js');
require('dotenv').config({ path: '.env.local' });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

async function inspectMetadata() {
    const { count, error: countError } = await supabase
        .from('place_metadata')
        .select('*', { count: 'exact', head: true });

    console.log(`Total metadata rows: ${count}`);

    const { data: metadata, error } = await supabase
        .from('place_metadata')
        .select('post_id, address, website');

    if (metadata) {
        const emptyAddress = metadata.filter(m => !m.address).length;
        const emptyWebsite = metadata.filter(m => !m.website).length;
        console.log(`Rows with empty address: ${emptyAddress}`);
        console.log(`Rows with empty website: ${emptyWebsite}`);
    }
}

inspectMetadata();
