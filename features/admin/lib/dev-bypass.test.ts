import { describe, expect, it } from "vitest";

import { shouldBypassAdminAuth } from "./dev-bypass";

describe("admin dev bypass", () => {
  it("allows the bypass only in development with an explicit flag", () => {
    expect(shouldBypassAdminAuth("development", "true")).toBe(true);
    expect(shouldBypassAdminAuth("development", "1")).toBe(true);
  });

  it("ignores the flag in production", () => {
    expect(shouldBypassAdminAuth("production", "true")).toBe(false);
    expect(shouldBypassAdminAuth("production", "1")).toBe(false);
  });

  it("ignores missing or false flags", () => {
    expect(shouldBypassAdminAuth("development", undefined)).toBe(false);
    expect(shouldBypassAdminAuth("development", "false")).toBe(false);
    expect(shouldBypassAdminAuth("test", "true")).toBe(false);
  });
});
