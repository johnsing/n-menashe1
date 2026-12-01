// A small in-memory fixed-window limiter for Server Actions.
//
// This is a defense-in-depth layer, not a replacement for edge/WAF rules: each
// server instance keeps its own store and a restart clears it. The key is
// normally the caller's IP address, so rotating IPs can still get around it.

export interface RateLimitPolicy {
  /** Maximum accepted requests inside the window. */
  limit: number;
  /** Window length in milliseconds. */
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

interface Bucket {
  count: number;
  resetAt: number;
}

// Policies for the public forms and the admin login. Keep the numbers low
// enough to stop scripted abuse without getting in the way of real visitors.
export const RATE_LIMITS = {
  qaQuestion: { limit: 5, windowMs: 10 * 60_000 },
  contactMessage: { limit: 5, windowMs: 10 * 60_000 },
  adminLogin: { limit: 10, windowMs: 15 * 60_000 },
} as const satisfies Record<string, RateLimitPolicy>;

const MAX_BUCKETS = 10_000;

const buckets = new Map<string, Bucket>();

function prune(now: number) {
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }

  // Map preserves insertion order, so the oldest keys are evicted first.
  while (buckets.size > MAX_BUCKETS) {
    const oldest = buckets.keys().next().value;
    if (oldest === undefined) break;
    buckets.delete(oldest);
  }
}

export function consumeRateLimit(
  key: string,
  policy: RateLimitPolicy,
  now = Date.now(),
): RateLimitResult {
  const limit = Math.floor(policy.limit);
  const windowMs = Math.floor(policy.windowMs);

  // Fail closed if a caller passes a broken policy.
  if (!key || limit < 1 || windowMs < 1) {
    return { allowed: false, retryAfterSeconds: 60 };
  }

  if (buckets.size >= MAX_BUCKETS) prune(now);

  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (existing.count >= limit) {
    return {
      allowed: false,
      retryAfterSeconds: Math.max(
        1,
        Math.ceil((existing.resetAt - now) / 1000),
      ),
    };
  }

  existing.count += 1;
  return { allowed: true, retryAfterSeconds: 0 };
}

// Test helper. Keeping it exported avoids relying on module internals.
export function resetRateLimits() {
  buckets.clear();
}
