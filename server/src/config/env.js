import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../..');

// Load environment variables strictly from the project root .env file on the backend
dotenv.config({ path: path.join(rootDir, '.env') });

export const env = {
  port: Number(process.env.PORT) || 3001,
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-2.5-flash').trim(),
  supabaseUrl: (process.env.SUPABASE_URL || '').trim(),
  supabaseKey: (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    ''
  ).trim(),
  rootDir,
};

export function isSupabaseConfigured() {
  return Boolean(
    env.supabaseUrl &&
      env.supabaseKey &&
      !env.supabaseUrl.includes('your_supabase') &&
      !env.supabaseKey.includes('your_supabase')
  );
}

export function isGeminiConfigured() {
  return Boolean(
    env.geminiApiKey && !env.geminiApiKey.includes('your_gemini_api_key')
  );
}
