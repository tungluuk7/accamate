import { createBrowserClient } from '@supabase/ssr';
import type { Database } from '@/lib/supabase/database.types';

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const client = url && key ? createBrowserClient<Database>(url, key) : null;

export const signInConfigured = client !== null;

export function getSupabase() {
  if (!client) throw new Error('Supabase is not configured.');
  return client;
}

export async function requireUser() {
  const { data, error } = await getSupabase().auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('Sign in to continue.');
  return data.user;
}
