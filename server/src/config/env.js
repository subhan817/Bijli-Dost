import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '../../..');

// Load environment variables strictly from the project root .env file on the backend
dotenv.config({ path: path.join(rootDir, '.env') });

const normalizeOrigin = (value) => value.trim().replace(/\/+$/, '');

const defaultOrigins = [
  'https://bijli-dost-c7mx.vercel.app',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4173',
  'http://127.0.0.1:4173',
];

const envOrigins = (process.env.ALLOWED_ORIGINS || '')
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

for (const host of [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]) {
  if (host) {
    envOrigins.push(normalizeOrigin(`https://${host}`));
  }
}

const allowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins]));

export const env = {
  port: Number(process.env.PORT) || 3001,
  geminiApiKey: (process.env.GEMINI_API_KEY || '').trim(),
  geminiModel: (process.env.GEMINI_MODEL || 'gemini-3-flash-preview').trim(),
  supabaseUrl: (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim(),
  supabaseAnonKey: (
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    ''
  ).trim(),
  allowedOrigins,
  rootDir,
};

export function isSupabaseConfigured() {
  return Boolean(
    env.supabaseUrl &&
      env.supabaseAnonKey &&
      !env.supabaseUrl.includes('your_supabase') &&
      !env.supabaseAnonKey.includes('your_supabase')
  );
}

export function isGeminiConfigured() {
  return Boolean(
    env.geminiApiKey && !env.geminiApiKey.includes('your_gemini_api_key')
  );
}
