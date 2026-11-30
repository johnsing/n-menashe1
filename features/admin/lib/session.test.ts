import { describe, expect, it } from "vitest";

import {
  ADMIN_SESSION_MAX_AGE,
  signAdminSession,
  verifyAdminSession,
} from "./session-token";

const SECRET = "test-secret-that-is-long-enough-for-hmac-123";
const IDENTITY = { id: "user-1", email: "Admin@Example.com" };
const NOW = Date.UTC(2026, 10, 30, 12, 0, 0);

describe("admin session token", () => {
  it("round-trips and normalizes the email", () => {
    const token = signAdminSession(IDENTITY, SECRET, NOW);

    expect(verifyAdminSession(token, SECRET, NOW + 1_000)).toEqual({
      id: "user-1",
      email: "admin@example.com",
    });
  });

  it("rejects an expired token", () => {
    const token = signAdminSession(IDENTITY, SECRET, NOW);
    const expiredAt = NOW + (ADMIN_SESSION_MAX_AGE + 1) * 1_000;

    expect(verifyAdminSession(token, SECRET, expiredAt)).toBeNull();
  });

  it("rejects a tampered payload", () => {
    const token = signAdminSession(IDENTITY, SECRET, NOW);
    const [payload, signature] = token.split(".");
    const tampered = `${payload.slice(0, -1)}x.${signature}`;

    expect(verifyAdminSession(tampered, SECRET, NOW)).toBeNull();
  });

  it("rejects a token signed with another secret", () => {
    const token = signAdminSession(IDENTITY, SECRET, NOW);

    expect(
      verifyAdminSession(
        token,
        "another-secret-that-is-long-enough-for-hmac-456",
        NOW,
      ),
    ).toBeNull();
  });

  it("rejects malformed tokens", () => {
    expect(verifyAdminSession("not-a-token", SECRET, NOW)).toBeNull();
    expect(verifyAdminSession("", SECRET, NOW)).toBeNull();
    expect(verifyAdminSession("a.b.c", SECRET, NOW)).toBeNull();
  });
});
