import { beforeEach, describe, expect, it } from "vitest";

import { consumeRateLimit, resetRateLimits } from "./rate-limit";

const POLICY = { limit: 2, windowMs: 60_000 };

describe("consumeRateLimit", () => {
  beforeEach(() => {
    resetRateLimits();
  });

  it("allows requests up to the limit and blocks the next one", () => {
    expect(consumeRateLimit("visitor-a", POLICY, 1_000).allowed).toBe(true);
    expect(consumeRateLimit("visitor-a", POLICY, 1_001).allowed).toBe(true);

    const blocked = consumeRateLimit("visitor-a", POLICY, 2_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSeconds).toBe(59);
  });

  it("resets after the window passes", () => {
    consumeRateLimit("visitor-b", POLICY, 1_000);
    consumeRateLimit("visitor-b", POLICY, 1_001);

    expect(
      consumeRateLimit("visitor-b", POLICY, 61_000).allowed,
    ).toBe(true);
  });

  it("tracks different keys independently", () => {
    consumeRateLimit("visitor-c", POLICY, 1_000);
    consumeRateLimit("visitor-c", POLICY, 1_001);

    expect(consumeRateLimit("visitor-d", POLICY, 1_002).allowed).toBe(
      true,
    );
  });

  it("fails closed for a broken policy", () => {
    expect(
      consumeRateLimit("visitor-e", { limit: 0, windowMs: 1_000 }).allowed,
    ).toBe(false);
    expect(
      consumeRateLimit("visitor-e", { limit: 1, windowMs: 0 }).allowed,
    ).toBe(false);
  });
});
