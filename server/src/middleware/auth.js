import { createClient } from '@supabase/supabase-js';
import { env, isSupabaseConfigured } from '../config/env.js';

/**
 * Creates a user-scoped Supabase client that enforces RLS via the caller's JWT.
 * Never uses the service-role key for user operations.
 */
export function createUserSupabaseClient(accessToken) {
  if (!isSupabaseConfigured()) return null;
  return createClient(env.supabaseUrl, env.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: accessToken
      ? { headers: { Authorization: `Bearer ${accessToken}` } }
      : undefined,
  });
}

/**
 * Reads the random per-browser ID that keeps each demo visitor's data separate.
 */
function getDemoSessionId(req) {
  const id = String(req.headers['x-demo-session'] || '');
  return /^[A-Za-z0-9-]{16,64}$/.test(id) ? id : null;
}

/**
 * Extracts and verifies the Supabase JWT when Supabase is configured.
 * In Demo Mode (no Supabase credentials), attaches demo user context cleanly.
 */
export async function requireAuthIfConfigured(req, res, next) {
  if (!isSupabaseConfigured()) {
    req.auth = {
      isDemo: true,
      demoSessionId: getDemoSessionId(req),
      user: null,
      supabase: null,
    };
    return next();
  }

  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    return res.status(401).json({
      error: 'Authentication required. Please sign in to access your household data.',
    });
  }

  try {
    const supabase = createUserSupabaseClient(token);
    const { data, error } = await supabase.auth.getUser(token);
    if (error || !data?.user) {
      return res.status(401).json({
        error: 'Invalid or expired session. Please sign in again.',
      });
    }

    req.auth = {
      isDemo: false,
      user: data.user,
      accessToken: token,
      supabase,
    };
    return next();
  } catch {
    return res.status(401).json({
      error: 'Unable to verify session. Please sign in again.',
    });
  }
}
