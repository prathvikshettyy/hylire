const { createClient } = require('@supabase/supabase-js');
const { SUPABASE_URL, SUPABASE_KEY, USE_FALLBACK_DB } = require('./environment');

let supabase = null;

if (!USE_FALLBACK_DB) {
  try {
    if (String(SUPABASE_KEY).startsWith('sb_publishable_')) {
      console.warn(
        'WARNING: SUPABASE_KEY looks like a publishable key. Because RLS is enabled with no public policies, the backend requires a server-only secret key (sb_secret_... or service_role).'
      );
    }
    supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
    console.log('Connected to Supabase client successfully.');
  } catch (e) {
    console.warn('Supabase configuration error, using local fallback DB:', e.message);
  }
} else {
  const reason =
    process.env.USE_FALLBACK_DB === 'true'
      ? 'USE_FALLBACK_DB=true'
      : 'SUPABASE_URL or SUPABASE_KEY is missing/placeholder';
  console.log(`Using persistent local JSON database (database/hylire_db.json) [${reason}].`);
}

module.exports = supabase;
