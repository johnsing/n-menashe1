import { afterEach, describe, expect, it, vi } from "vitest";

import type { Nusach } from "./data/nuschaot";
import { fetchSiddurText, fetchSiddurTree } from "./sefaria";

const jsonResponse = (
  body: unknown,
  status = 200,
  headers?: Record<string, string>,
) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json", ...headers },
  });

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("fetchSiddurText", () => {
  it("retries a rate-limited request", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(
        jsonResponse({}, 429, { "retry-after": "0" }),
      )
      .mockResolvedValueOnce(
        jsonResponse({ he: ["<b>שלום</b>", " "] }),
      );

    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchSiddurText("Siddur Test, Prayer")).resolves.toEqual([
      "<b>שלום</b>",
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("retries a server error", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({}, 503, { "retry-after": "0" }))
      .mockResolvedValueOnce(jsonResponse({ he: ["תפילה"] }));

    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchSiddurText("Siddur Test, Prayer")).resolves.toEqual([
      "תפילה",
    ]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("does not retry a bad ref", async () => {
    const fetchMock = vi.fn().mockResolvedValue(jsonResponse({}, 404));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchSiddurText("Siddur Test, Missing")).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("gives up after repeated rate limits", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(jsonResponse({}, 429, { "retry-after": "0" }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchSiddurText("Siddur Test, Busy")).resolves.toBeNull();
    expect(fetchMock).toHaveBeenCalledTimes(3);
  });

  it("distinguishes empty text from a failed request", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse({ he: [] }))
      .mockResolvedValueOnce(jsonResponse({ he: null }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(fetchSiddurText("Siddur Test, Empty")).resolves.toEqual([]);
    await expect(fetchSiddurText("Siddur Test, No Text")).resolves.toEqual([]);
  });
});

describe("fetchSiddurTree", () => {
  const nusach: Nusach = {
    slug: "ashkenaz",
    sefaria: "Siddur Ashkenaz",
    title: "Nusach Ashkenaz",
    heTitle: "נוסח אשכנז",
  };

  it("keeps only the weekday services", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        schema: {
          nodes: [
            {
              titles: [{ lang: "en", text: "Weekday" }],
              nodes: [
                {
                  titles: [{ lang: "en", text: "Shacharit" }],
                  nodes: [{ titles: [{ lang: "en", text: "Hodu" }] }],
                },
                {
                  titles: [{ lang: "en", text: "Minchah" }],
                  nodes: [{ titles: [{ lang: "en", text: "Ashrei" }] }],
                },
                {
                  titles: [{ lang: "en", text: "Maariv" }],
                  nodes: [{ titles: [{ lang: "en", text: "Barchu" }] }],
                },
                {
                  titles: [{ lang: "en", text: "Musaf" }],
                  nodes: [{ titles: [{ lang: "en", text: "Musaf Amidah" }] }],
                },
              ],
            },
            {
              titles: [{ lang: "en", text: "Shabbat" }],
              nodes: [{ titles: [{ lang: "en", text: "Kiddush" }] }],
            },
          ],
        },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    const tree = await fetchSiddurTree(nusach);
    expect(tree?.map((node) => node.title)).toEqual(["Weekday"]);
    expect(tree?.[0].children.map((node) => node.title)).toEqual([
      "Shacharit",
      "Minchah",
      "Maariv",
    ]);
  });
});
