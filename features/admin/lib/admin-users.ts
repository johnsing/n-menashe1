import "server-only";

import { getServiceSupabase } from "@/lib/supabase/server";

export async function isAdminEmail(email: string): Promise<boolean> {
  const supabase = getServiceSupabase();
  if (!supabase) return false;

  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;

  const { data, error } = await supabase
    .from("admin_users")
    .select("email")
    .eq("email", normalized)
    .maybeSingle();

  if (error) {
    console.error("Admin lookup failed:", error.message);
    return false;
  }

  return Boolean(data);
}
