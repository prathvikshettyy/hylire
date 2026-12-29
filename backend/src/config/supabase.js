const { createClient } = require('@supabase/supabase-js');
const { SUPABASE_URL, SUPABASE_KEY, USE_FALLBACK_DB } = require('./environment');

let supabase = null;

if (!USE_FALLBACK_DB) {
  try {
    supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
    console.log('Connected to Supabase client successfully.');
  } catch (e) {
    console.warn('Supabase configuration error, using local fallback DB:', e.message);
  }
} else {
  console.log('Using persistent local JSON database (database/hylire_db.json).');
}

module.exports = supabase;
