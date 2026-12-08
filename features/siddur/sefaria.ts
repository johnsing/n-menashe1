import { sanitizeSefariaHtml } from "@/lib/sefaria-html";
import type { Nusach } from "./data/nuschaot";
import {
  buildSiddurTree,
  prependSiddurPrayers,
  selectWeekdayPrayers,
  type RawSiddurIndex,
  type SiddurNode,
} from "./schema";

const API = "https://www.sefaria.org/api";
const CACHE_SECONDS = 86_400;
const MAX_ATTEMPTS = 3;
const RETRY_BASE_MS = 400;
const RETRY_MAX_MS = 4_000;
const REQUEST_TIMEOUT_MS = 8_000;

/** Morning prayers Sefaria keeps outside Edot HaMizrach's Shacharit section. */
const EDOT_SHACHARIT_PREPARATIONS = [
  "Siddur Edot HaMizrach, Preparatory Prayers, Modeh Ani",
  "Siddur Edot HaMizrach, Preparatory Prayers, Morning Blessings",
  "Siddur Edot HaMizrach, Preparatory Prayers, Torah Blessings",
  "Siddur Edot HaMizrach, The Midnight Rite, LeShem Yichud",
  "Siddur Edot HaMizrach, The Midnight Rite, Tikkun Rachel",
  "Siddur Edot HaMizrach, The Midnight Rite, Tikkun Leah",
];

type SefariaText = string | SefariaText[];

function flattenText(text: SefariaText): string[] {
  return Array.isArray(text) ? text.flatMap(flattenText) : [text];
}

function retryDelay(response: Response | null, attempt: number): number {
  const retryAfter = response?.headers.get("retry-after");
  if (retryAfter) {
    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) {
      return Math.min(Math.max(seconds * 1_000, 0), RETRY_MAX_MS);
    }

    const date = Date.parse(retryAfter);
    if (Number.isFinite(date)) {
      return Math.min(Math.max(date - Date.now(), 0), RETRY_MAX_MS);
    }
  }

  return Math.min(RETRY_BASE_MS * 2 ** attempt, RETRY_MAX_MS);
}

/**
 * Retry rate limits, network errors, timeouts and 5xx responses with backoff.
 * A 4xx response means the ref itself is wrong, so retrying cannot help.
 */
async function fetchWithRetry(url: string): Promise<Response | null> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    let response: Response | null = null;

    try {
      response = await fetch(url, {
        next: { revalidate: CACHE_SECONDS },
        signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
      });
      if (response.ok) return response;

      const retryable =
        response.status === 408 ||
        response.status === 425 ||
        response.status === 429 ||
        response.status >= 500;
      if (!retryable) return null;
    } catch {
      // Network errors and timeouts fall through to the retry below.
    }

    if (attempt === MAX_ATTEMPTS - 1) return null;
    await new Promise((resolve) =>
      setTimeout(resolve, retryDelay(response, attempt)),
    );
  }

  return null;
}

export async function fetchSiddurTree(
  nusach: Nusach,
): Promise<SiddurNode[] | null> {
  try {
    const indexName = nusach.sefaria.replace(/ /g, "_");
    const response = await fetchWithRetry(
      `${API}/v2/raw/index/${indexName}`,
    );
    if (!response) return null;

    const data = (await response.json()) as RawSiddurIndex;
    const rawNodes = data.schema?.nodes;
    if (!Array.isArray(rawNodes) || rawNodes.length === 0) return null;

    // The reader intentionally exposes only weekday Shacharit, Minchah and
    // Maariv; the rest of Sefaria's siddur schema is filtered out.
    const allNodes = buildSiddurTree(rawNodes, nusach.sefaria);
    let tree = selectWeekdayPrayers(allNodes);

    if (nusach.slug === "edot-hamizrach") {
      tree = prependSiddurPrayers(
        allNodes,
        tree,
        "Weekday Shacharit",
        EDOT_SHACHARIT_PREPARATIONS,
      );
    }

    return tree.length > 0 ? tree : null;
  } catch {
    return null;
  }
}

export async function fetchSiddurText(
  ref: string,
): Promise<string[] | null> {
  try {
    const response = await fetchWithRetry(
      `${API}/texts/${encodeURIComponent(ref)}?context=0&commentary=0`,
    );
    if (!response) return null;

    const data = (await response.json()) as {
      he?: SefariaText | null;
      error?: string;
    };
    // `null` text with a successful response means Sefaria has no text for
    // this ref; reserve `null` (the return value) for failed requests.
    if (data.error || data.he === undefined) return null;
    if (data.he === null) return [];

    return flattenText(data.he)
      .map(sanitizeSefariaHtml)
      .filter((line) => {
        const plain = line
          .replace(/<[^>]*>/g, "")
          .replace(/&nbsp;/g, " ")
          .trim();
        return plain.length > 0 || /<br\s*\/?>/i.test(line);
      });
  } catch {
    return null;
  }
}

/** Link to the exact passage on Sefaria (spaces become underscores). */
export function sefariaUrlForRef(ref: string): string {
  const encoded = encodeURIComponent(ref.replace(/ /g, "_")).replace(
    /%2C/gi,
    ",",
  );
  return `https://www.sefaria.org/${encoded}`;
}

export function sefariaUrlForNusach(nusach: Nusach): string {
  return `https://www.sefaria.org/${nusach.sefaria.replace(/ /g, "_")}`;
}
