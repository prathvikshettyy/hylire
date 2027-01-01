const path = require('path');
require('dotenv').config();

const BACKEND_ROOT = path.resolve(__dirname, '../..');
const REPO_ROOT = path.resolve(BACKEND_ROOT, '..');

const PORT = process.env.PORT || 5000;
const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_KEY;
const HAS_PLACEHOLDER_URL = !SUPABASE_URL || SUPABASE_URL.includes('your-supabase');
const HAS_PLACEHOLDER_KEY = !SUPABASE_KEY || SUPABASE_KEY.includes('your-supabase');
const USE_FALLBACK_DB =
  process.env.USE_FALLBACK_DB === 'true' ||
  HAS_PLACEHOLDER_URL ||
  HAS_PLACEHOLDER_KEY;

const DB_FILE_PATH = path.join(BACKEND_ROOT, 'database', 'hylire_db.json');
const UPLOADS_DOCUMENTS_DIR = path.join(BACKEND_ROOT, 'uploads', 'documents');
const AI_PREDICT_SCRIPT_PATH = path.join(REPO_ROOT, 'calculation', 'predict.py');

module.exports = {
  BACKEND_ROOT,
  REPO_ROOT,
  PORT,
  SUPABASE_URL,
  SUPABASE_KEY,
  USE_FALLBACK_DB,
  DB_FILE_PATH,
  UPLOADS_DOCUMENTS_DIR,
  AI_PREDICT_SCRIPT_PATH
};
