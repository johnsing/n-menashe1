import "server-only";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

import { supabaseUrl } from "./config";

// Server-only key. It bypasses Row Level Security, so it must never be
// imported into a Client Component or exposed with a NEXT_PUBLIC_ prefix.
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

export const isServiceRoleConfigured = Boolean(
  supabaseUrl && serviceRoleKey,
);

let client: SupabaseClient | null = null;

export function getServiceSupabase(): SupabaseClient | null {
  if (!supabaseUrl || !serviceRoleKey) return null;

  if (!client) {
    client = createClient(supabaseUrl, serviceRoleKey, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
  }

  return client;
}
