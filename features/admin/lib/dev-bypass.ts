// Local-only escape hatch for admin UI work. Production builds always require
// the normal Supabase Auth + admin_users flow.
export function shouldBypassAdminAuth(
  nodeEnv: string | undefined,
  flag: string | undefined,
) {
  return nodeEnv === "development" && (flag === "true" || flag === "1");
}

export function isAdminDevBypassEnabled() {
  return shouldBypassAdminAuth(
    process.env.NODE_ENV,
    process.env.ADMIN_DEV_BYPASS,
  );
}
