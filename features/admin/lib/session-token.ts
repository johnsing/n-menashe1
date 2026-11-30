import { createHmac, timingSafeEqual } from "node:crypto";

import type { AdminIdentity } from "./types";

// Signed, stateless admin session. The token is stored in an HTTP-only cookie;
// the signature prevents a visitor from editing the user id or expiry.
export const ADMIN_SESSION_COOKIE = "n-menashe-admin";
export const ADMIN_SESSION_MAX_AGE = 60 * 60 * 8;

const TOKEN_VERSION = 1;

interface SessionPayload {
  v: 1;
  sub: string;
  email: string;
  exp: number;
}

function encodePayload(payload: SessionPayload) {
  return Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
}

function signValue(value: string, secret: string) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function signAdminSession(
  identity: AdminIdentity,
  secret: string,
  now = Date.now(),
): string {
  const payload: SessionPayload = {
    v: TOKEN_VERSION,
    sub: identity.id,
    email: identity.email.trim().toLowerCase(),
    exp: Math.floor(now / 1000) + ADMIN_SESSION_MAX_AGE,
  };
  const encoded = encodePayload(payload);
  return `${encoded}.${signValue(encoded, secret)}`;
}

export function verifyAdminSession(
  token: string,
  secret: string,
  now = Date.now(),
): AdminIdentity | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  const [encoded, signature] = parts;
  if (!encoded || !signature) return null;

  const expected = signValue(encoded, secret);
  const actualBuffer = Buffer.from(signature, "utf8");
  const expectedBuffer = Buffer.from(expected, "utf8");

  if (
    actualBuffer.length !== expectedBuffer.length ||
    !timingSafeEqual(actualBuffer, expectedBuffer)
  ) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8"),
    ) as Partial<SessionPayload>;

    if (
      payload.v !== TOKEN_VERSION ||
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.exp !== "number"
    ) {
      return null;
    }

    if (payload.exp <= Math.floor(now / 1000)) return null;

    return { id: payload.sub, email: payload.email };
  } catch {
    return null;
  }
}
