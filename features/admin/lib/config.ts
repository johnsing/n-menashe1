import "server-only";

import { isSupabaseConfigured } from "@/lib/supabase/config";
import { isServiceRoleConfigured } from "@/lib/supabase/server";

export function isAdminSessionConfigured() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return Boolean(secret && secret.length >= 32);
}

export function isAdminAuthConfigured() {
  return (
    isSupabaseConfigured &&
    isServiceRoleConfigured &&
    isAdminSessionConfigured()
  );
}

export interface AdminConfigStatus {
  supabase: boolean;
  serviceRole: boolean;
  sessionSecret: boolean;
  siteUrl: boolean;
}

export function adminConfigStatus(): AdminConfigStatus {
  return {
    supabase: isSupabaseConfigured,
    serviceRole: isServiceRoleConfigured,
    sessionSecret: isAdminSessionConfigured(),
    siteUrl: Boolean(process.env.NEXT_PUBLIC_SITE_URL),
  };
}

export function missingAdminConfigLabels(): string[] {
  const status = adminConfigStatus();
  const missing: string[] = [];

  if (!status.supabase) {
    missing.push("NEXT_PUBLIC_SUPABASE_URL + public key");
  }
  if (!status.serviceRole) {
    missing.push("SUPABASE_SERVICE_ROLE_KEY");
  }
  if (!status.sessionSecret) {
    missing.push("ADMIN_SESSION_SECRET (32+ characters)");
  }

  return missing;
}
