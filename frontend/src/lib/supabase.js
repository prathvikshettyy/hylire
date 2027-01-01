import { createClient } from '@supabase/supabase-js';

// Public client configuration only (safe for browser bundles).
// Never put service_role or sb_secret_ keys in frontend code or env vars.
const DEFAULT_SUPABASE_URL = 'https://caximwkgqcmfvonmutek.supabase.co';
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_69suYcSj6Bsf5eIR_aAEgQ_40CamCPc';

const envUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');
const envKey = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '').trim();

const supabaseUrl =
  envUrl && !envUrl.includes('your-project-ref') ? envUrl : DEFAULT_SUPABASE_URL;
const supabaseKey =
  envKey && !envKey.includes('your_key_here') ? envKey : DEFAULT_SUPABASE_PUBLISHABLE_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true
      }
    })
  : null;

export const USER_PUBLIC_COLUMNS = 'id, email, full_name, role, created_at';
export const DOCUMENTS_BUCKET = 'project-documents';
