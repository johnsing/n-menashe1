export const QA_STATUSES = ["new", "published", "archived"] as const;

export type QaStatus = (typeof QA_STATUSES)[number];

export interface QaQuestion {
  id: string;
  title: string;
  details: string;
  askerName: string;
  askerEmail: string;
  tags: string[];
  answer: string;
  status: QaStatus;
  createdAt: string;
  updatedAt: string;
}

export type QaQuestionInput = Omit<
  QaQuestion,
  "id" | "createdAt" | "updatedAt"
>;

const MAX_TAGS = 6;
const MAX_TAG_LENGTH = 24;

export function isQaStatus(value: unknown): value is QaStatus {
  return (
    typeof value === "string" &&
    (QA_STATUSES as readonly string[]).includes(value)
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object";
}

function stringValue(value: unknown, fallback = "") {
  return typeof value === "string" ? value : fallback;
}

export function normalizeTags(value: unknown): string[] {
  if (!Array.isArray(value)) return [];

  const seen = new Set<string>();
  const tags: string[] = [];

  for (const entry of value) {
    if (typeof entry !== "string") continue;

    const tag = entry.replace(/\s+/g, " ").trim().slice(0, MAX_TAG_LENGTH);
    const key = tag.toLowerCase();
    if (!tag || seen.has(key)) continue;

    seen.add(key);
    tags.push(tag);
    if (tags.length === MAX_TAGS) break;
  }

  return tags;
}

export function parseTagInput(value: string): string[] {
  return normalizeTags(value.split(","));
}

export function normalizeQaQuestion(row: unknown): QaQuestion | null {
  if (!isRecord(row)) return null;

  const id = stringValue(row.id);
  const title = stringValue(row.title).trim();
  const details = stringValue(row.details).trim();
  const createdAt = stringValue(row.created_at);

  if (!id || !title || !details || !createdAt) return null;

  return {
    id,
    title,
    details,
    askerName: stringValue(row.asker_name).trim(),
    askerEmail: stringValue(row.asker_email).trim(),
    tags: normalizeTags(row.tags),
    answer: stringValue(row.answer).trim(),
    status: isQaStatus(row.status) ? row.status : "new",
    createdAt,
    updatedAt: stringValue(row.updated_at, createdAt),
  };
}

const RELATIVE_TIME = new Intl.RelativeTimeFormat("en", {
  numeric: "auto",
});

export function relTime(value: string | number): string {
  const timestamp =
    typeof value === "number" ? value : new Date(value).getTime();
  if (Number.isNaN(timestamp)) return "just now";

  const minutes = Math.max(
    0,
    Math.round((Date.now() - timestamp) / 60_000),
  );
  if (minutes < 1) return "just now";
  if (minutes < 60) return RELATIVE_TIME.format(-minutes, "minute");

  const hours = Math.round(minutes / 60);
  if (hours < 24) return RELATIVE_TIME.format(-hours, "hour");

  return RELATIVE_TIME.format(-Math.round(hours / 24), "day");
}

export function initials(name: string): string {
  const cleaned = name.replace(/\s+/g, " ").trim();
  if (!cleaned) return "?";

  return cleaned
    .split(" ")
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}
