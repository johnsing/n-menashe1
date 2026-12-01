import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  normalizeQaQuestion,
  parseTagInput,
  relTime,
} from "./qa-data";

const NOW = new Date("2026-11-20T12:00:00.000Z");
const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(NOW);
});

afterEach(() => {
  vi.useRealTimers();
});

describe("relTime", () => {
  it("shows just now under a minute", () => {
    expect(relTime(NOW.getTime() - 10_000)).toBe("just now");
  });

  it("shows minutes under an hour", () => {
    expect(relTime(NOW.getTime() - 5 * MINUTE)).toBe("5 minutes ago");
  });

  it("shows hours under a day", () => {
    expect(relTime(NOW.getTime() - 3 * HOUR)).toBe("3 hours ago");
  });

  it("shows days beyond that", () => {
    expect(relTime(NOW.getTime() - 3 * DAY)).toBe("3 days ago");
  });

  it("accepts ISO timestamps from Supabase", () => {
    expect(relTime(new Date(NOW.getTime() - 5 * MINUTE).toISOString())).toBe(
      "5 minutes ago",
    );
  });
});

describe("normalizeQaQuestion", () => {
  it("maps a Supabase row and drops duplicate tags", () => {
    expect(
      normalizeQaQuestion({
        id: "2b8f3a3e-1a5a-4e2b-9f15-3c1c2f4e5a6b",
        title: "  Why the repetition?  ",
        details: "  Two parashiyot describe the same items.  ",
        asker_name: "  David L.  ",
        asker_email: " DAVID@example.com ",
        tags: ["Torah", " torah ", "Parasha"],
        answer: "  A short answer.  ",
        status: "published",
        created_at: "2026-11-20T10:00:00.000Z",
        updated_at: "2026-11-20T11:00:00.000Z",
      }),
    ).toEqual({
      id: "2b8f3a3e-1a5a-4e2b-9f15-3c1c2f4e5a6b",
      title: "Why the repetition?",
      details: "Two parashiyot describe the same items.",
      askerName: "David L.",
      askerEmail: "DAVID@example.com",
      tags: ["Torah", "Parasha"],
      answer: "A short answer.",
      status: "published",
      createdAt: "2026-11-20T10:00:00.000Z",
      updatedAt: "2026-11-20T11:00:00.000Z",
    });
  });

  it("rejects rows without a title or details", () => {
    expect(
      normalizeQaQuestion({
        id: "1",
        title: "",
        details: "Some details",
        created_at: "2026-11-20T10:00:00.000Z",
      }),
    ).toBeNull();
  });
});

describe("parseTagInput", () => {
  it("trims, deduplicates, and caps tags", () => {
    expect(
      parseTagInput("Torah, torah, Parasha, Tanakh, Halakha, Talmud, Midrash, Extra"),
    ).toEqual(["Torah", "Parasha", "Tanakh", "Halakha", "Talmud", "Midrash"]);
  });
});
