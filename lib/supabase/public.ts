import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import {
  isSupabaseConfigured,
  supabasePublicKey,
  supabaseUrl,
} from "./config";

let client: SupabaseClient | null = null;

// Public reads only. Row Level Security decides what anonymous visitors see.
export function getPublicSupabase(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;

  if (!client) {
    client = createClient(supabaseUrl, supabasePublicKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  return client;
}
