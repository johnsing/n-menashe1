import "server-only";

import { createClient } from "@supabase/supabase-js";

import {
  isSupabaseConfigured,
  supabasePublicKey,
  supabaseUrl,
} from "@/lib/supabase/config";

import type { AdminIdentity } from "./types";

export type SignInResult =
  | { ok: true; user: AdminIdentity }
  | { ok: false; reason: "not-configured" | "invalid-credentials" };

export async function signInWithEmail(
  email: string,
  password: string,
): Promise<SignInResult> {
  if (!isSupabaseConfigured) {
    return { ok: false, reason: "not-configured" };
  }

  const supabase = createClient(supabaseUrl, supabasePublicKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error || !data.user?.email) {
    return { ok: false, reason: "invalid-credentials" };
  }

  return {
    ok: true,
    user: { id: data.user.id, email: data.user.email },
  };
}
