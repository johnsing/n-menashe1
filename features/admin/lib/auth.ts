import "server-only";

import { redirect } from "next/navigation";

import { isAdminEmail } from "./admin-users";
import { isAdminDevBypassEnabled } from "./dev-bypass";
import { readAdminSession } from "./session";
import type { AdminIdentity } from "./types";

const DEV_ADMIN_IDENTITY: AdminIdentity = {
  id: "local-dev-bypass",
  email: "dev@localhost",
};

// Check the signed cookie and the database allowlist on every protected page
// and every Server Action. Layouts alone are not a security boundary.
export async function requireAdmin(): Promise<AdminIdentity> {
  // Local development only: next dev plus ADMIN_DEV_BYPASS=true. The helper
  // returns false in production and test builds, so deployed sites always use
  // the Supabase Auth and admin_users flow below.
  if (isAdminDevBypassEnabled()) {
    return DEV_ADMIN_IDENTITY;
  }

  const session = await readAdminSession();
  if (!session) redirect("/admin/login");

  if (!(await isAdminEmail(session.email))) {
    redirect("/admin/login?error=forbidden");
  }

  return session;
}
