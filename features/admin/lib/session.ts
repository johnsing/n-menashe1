import "server-only";

import { cookies } from "next/headers";

import type { AdminIdentity } from "./types";
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE,
  signAdminSession,
  verifyAdminSession,
} from "./session-token";

export function getSessionSecret(): string | null {
  const secret = process.env.ADMIN_SESSION_SECRET;
  return secret && secret.length >= 32 ? secret : null;
}

export async function setAdminSession(identity: AdminIdentity) {
  const secret = getSessionSecret();
  if (!secret) throw new Error("ADMIN_SESSION_SECRET is not configured.");

  const store = await cookies();
  store.set(ADMIN_SESSION_COOKIE, signAdminSession(identity, secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ADMIN_SESSION_MAX_AGE,
  });
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(ADMIN_SESSION_COOKIE);
}

export async function readAdminSession(): Promise<AdminIdentity | null> {
  // Read the cookie before checking configuration. cookies() marks the route
  // as request-time, so admin pages are never prerendered as a static
  // redirect when the secret is absent during a build.
  const token = (await cookies()).get(ADMIN_SESSION_COOKIE)?.value;

  const secret = getSessionSecret();
  if (!secret || !token) return null;

  return verifyAdminSession(token, secret);
}
