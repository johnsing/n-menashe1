import { sanitizeSefariaHtml } from "@/lib/sefaria-html";
import type { Nusach } from "./data/nuschaot";
import {
  buildSiddurTree,
  type RawSiddurIndex,
  type SiddurNode,
} from "./schema";

const API = "https://www.sefaria.org/api";
const CACHE_SECONDS = 86_400;
const RETRY_DELAY_MS = 300;

type SefariaText = string | SefariaText[];

function flattenText(text: SefariaText): string[] {
  return Array.isArray(text) ? text.flatMap(flattenText) : [text];
}

/** Retry network errors and 5xx responses once; never retry a bad ref. */
async function fetchWithRetry(url: string): Promise<Response | null> {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const response = await fetch(url, {
        next: { revalidate: CACHE_SECONDS },
      });
      if (response.ok) return response;
      if (response.status < 500) return null;
    } catch {
      // Fall through to the retry.
    }

    if (attempt === 0) {
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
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

    return buildSiddurTree(rawNodes, nusach.sefaria);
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
      he?: SefariaText;
      error?: string;
    };
    if (data.error || !data.he) return null;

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
