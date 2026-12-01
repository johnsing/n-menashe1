import "server-only";

import { headers } from "next/headers";

// The hosting proxy (Vercel, Cloudflare, etc.) must overwrite or append these
// headers. If it forwards client-supplied values unchanged, a caller can rotate
// the header to dodge the limiter.
const IP_PATTERN = /^[0-9a-fA-F:.]{3,64}$/;

export async function getClientIp(): Promise<string> {
  const store = await headers();
  const forwarded = store
    .get("x-forwarded-for")
    ?.split(",")[0]
    ?.trim();
  const realIp = store.get("x-real-ip")?.trim();
  const candidate = forwarded || realIp || "";

  return IP_PATTERN.test(candidate) ? candidate : "unknown";
}
