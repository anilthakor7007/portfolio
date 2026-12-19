import { createClient, type SupabaseClient } from '@supabase/supabase-js';

// Server-only Supabase client. It uses the service role key, so it must never
// be imported into a client component. Row Level Security stays on for every
// table, with no public policies: only this server code can read or write.
const g = globalThis as unknown as { _supabase?: SupabaseClient };

export const STORAGE_BUCKET = process.env.SUPABASE_BUCKET || 'portfolio';

export function hasDb(): boolean {
  return !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export function getDb(): SupabaseClient {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error('SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set');
  if (!g._supabase) {
    g._supabase = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
  }
  return g._supabase;
}
