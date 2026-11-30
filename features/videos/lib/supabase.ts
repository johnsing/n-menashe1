// The anon key is safe to expose because Row Level Security decides what the
// browser may read or write. Never import a service-role key here.

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import {
  isSupabaseConfigured,
  supabasePublicKey,
  supabaseUrl,
} from "@/lib/supabase/config";

// The library shows a setup error when the keys are absent.
export const isCloudLibraryEnabled = isSupabaseConfigured;

let client: SupabaseClient | null = null;

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseConfigured) return null;

  if (!client) {
    client = createClient(supabaseUrl, supabasePublicKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  return client;
}
