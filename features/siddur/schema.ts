// Pure helpers that turn Sefaria's siddur schema into a navigable tree.
// Titles are kept verbatim for refs (some include meaningful trailing spaces),
// while display titles are trimmed and decoded.

export interface RawSiddurTitle {
  lang?: string;
  text?: string;
  primary?: boolean;
}

export interface RawSiddurNode {
  nodeType?: string;
  key?: string;
  titles?: RawSiddurTitle[];
  nodes?: RawSiddurNode[];
}

export interface RawSiddurIndex {
  title?: string;
  schema?: { nodes?: RawSiddurNode[] };
}

export interface SiddurNode {
  title: string;
  heTitle: string;
  slug: string;
  /** Full Sefaria ref, e.g. "Siddur Ashkenaz, Weekday, Shacharit, ...". */
  ref: string;
  /** Slug path from the nusach root, e.g. ["weekday", "shacharit"]. */
  path: string[];
  children: SiddurNode[];
  /** Number of prayers at or below this node. */
  leafCount: number;
  depth: number;
}

/** A navigable row in the reader's "choose a prayer" menu. */
export interface SiddurContentEntry {
  path: string[];
  heTitle: string;
  title: string;
  /** Nesting below the service node, starting at 0. */
  depth: number;
  /** Group rows link to a table of contents instead of a prayer. */
  isGroup: boolean;
}

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

export function decodeEntities(value: string): string {
  return value.replace(
    /&(#x?[0-9a-f]+|[a-z][a-z0-9]+);/gi,
    (match, code: string) => {
      if (code.startsWith("#")) {
        const isHex = code[1]?.toLowerCase() === "x";
        const number = Number.parseInt(
          code.slice(isHex ? 2 : 1),
          isHex ? 16 : 10,
        );
        if (Number.isFinite(number) && number > 0 && number <= 0x10ffff) {
          return String.fromCodePoint(number);
        }
        return match;
      }
      return NAMED_ENTITIES[code.toLowerCase()] ?? match;
    },
  );
}

function titleText(node: RawSiddurNode, lang: "en" | "he"): string {
  // Prefer Sefaria's primary title; it is the one used in canonical refs.
  const titles = node.titles?.filter((title) => title.lang === lang) ?? [];
  return titles.find((title) => title.primary)?.text ?? titles[0]?.text ?? "";
}

function cleanTitle(value: string): string {
  return decodeEntities(value).replace(/\s+/g, " ").trim();
}

function displayTitle(node: RawSiddurNode, index: number): string {
  return (
    cleanTitle(titleText(node, "en")) ||
    cleanTitle(node.key ?? "") ||
    cleanTitle(titleText(node, "he")) ||
    `Section ${index + 1}`
  );
}

/** The exact title Sefaria expects in a ref, preserving trailing spaces. */
function refTitle(node: RawSiddurNode): string {
  return (
    decodeEntities(titleText(node, "en")) ||
    decodeEntities(node.key ?? "") ||
    decodeEntities(titleText(node, "he"))
  );
}

export function slugify(value: string): string {
  return decodeEntities(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/&/g, " and ")
    .replace(/['’"]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function uniqueSlug(base: string, used: Set<string>): string {
  const safeBase = base || "section";
  if (!used.has(safeBase)) return safeBase;
  let suffix = 2;
  while (used.has(`${safeBase}-${suffix}`)) suffix += 1;
  return `${safeBase}-${suffix}`;
}

export function buildSiddurTree(
  rawNodes: RawSiddurNode[],
  bookTitle: string,
): SiddurNode[] {
  return buildNodes(rawNodes, bookTitle, [], 0);
}

const WEEKDAY_SERVICE_NAMES = new Set([
  "shacharit",
  "minchah",
  "mincha",
  "maariv",
  "arvit",
]);

/** "Shacharit", "Weekday Mincha", etc. → service name, otherwise null. */
function weekdayServiceName(title: string): string | null {
  const normalized = title.toLowerCase().replace(/\s+/g, " ").trim();
  if (WEEKDAY_SERVICE_NAMES.has(normalized)) return normalized;

  const prefix = "weekday ";
  if (normalized.startsWith(prefix)) {
    const service = normalized.slice(prefix.length);
    if (WEEKDAY_SERVICE_NAMES.has(service)) return service;
  }

  return null;
}

/** Whether a tree node is one of the three weekday services. */
export function isWeekdayServiceTitle(title: string): boolean {
  return weekdayServiceName(title) !== null;
}

/**
 * Flatten one service's outline for the reader's prayer picker. Group rows
 * are kept so the menu mirrors the tree, but each row is independently
 * navigable.
 */
export function siddurServiceContents(
  service: SiddurNode,
): SiddurContentEntry[] {
  const entries: SiddurContentEntry[] = [];

  const visit = (nodes: SiddurNode[], depth: number) => {
    for (const node of nodes) {
      entries.push({
        path: node.path,
        heTitle: node.heTitle || node.title,
        title: node.title,
        depth,
        isGroup: node.children.length > 0,
      });
      visit(node.children, depth + 1);
    }
  };

  visit(service.children, 0);
  return entries;
}

/**
 * The Siddur is a weekday-only reader: keep Shacharit, Minchah and Maariv.
 * Ashkenaz nests them under "Weekday"; Sefard and Edot HaMizrach expose
 * "Weekday Shacharit" / "Weekday Mincha" / "Weekday Maariv (Arvit)" directly.
 * Everything outside those three services is removed.
 */
export function selectWeekdayPrayers(nodes: SiddurNode[]): SiddurNode[] {
  return nodes.flatMap((node) => {
    if (weekdayServiceName(node.title)) return [node];

    const isWeekdayContainer =
      node.slug === "weekday" ||
      node.title.toLowerCase().replace(/\s+/g, " ").trim() === "weekday";
    if (!isWeekdayContainer) return [];

    const children = node.children.filter((child) =>
      weekdayServiceName(child.title),
    );
    if (children.length === 0) return [];

    return [
      {
        ...node,
        children,
        leafCount: children.reduce((sum, child) => sum + child.leafCount, 0),
      },
    ];
  });
}

/**
 * Ashkenaz keeps its three services inside a "Weekday" container, while
 * Sefard and Edot HaMizrach expose them at the top level. The nusach page
 * shows the three services directly in either shape.
 */
export function siddurLandingNodes(nodes: SiddurNode[]): SiddurNode[] {
  if (nodes.length !== 1) return nodes;

  const [node] = nodes;
  if (node.slug !== "weekday" || node.children.length === 0) return nodes;
  return node.children;
}

function buildNodes(
  rawNodes: RawSiddurNode[],
  parentRef: string,
  parentPath: string[],
  depth: number,
): SiddurNode[] {
  const used = new Set<string>();

  // Sefaria repeats some schema nodes verbatim (for example Mourner's Kaddish
  // under Musaf LeShabbat); the numbered repeats are empty. Keeping one copy
  // avoids links that open a blank prayer.
  const seenRefs = new Set<string>();
  const uniqueNodes = rawNodes.filter((raw) => {
    const title = refTitle(raw);
    if (!title) return true;
    if (seenRefs.has(title)) return false;
    seenRefs.add(title);
    return true;
  });

  return uniqueNodes.map((raw, index) => {
    const title = displayTitle(raw, index);
    const heTitle = cleanTitle(titleText(raw, "he"));
    const slug = uniqueSlug(slugify(title) || `section-${index + 1}`, used);
    used.add(slug);

    const ref = `${parentRef}, ${refTitle(raw) || title}`;
    const path = [...parentPath, slug];
    const children =
      Array.isArray(raw.nodes) && raw.nodes.length > 0
        ? buildNodes(raw.nodes, ref, path, depth + 1)
        : [];
    const leafCount =
      children.length > 0
        ? children.reduce((sum, child) => sum + child.leafCount, 0)
        : 1;

    return {
      title,
      heTitle,
      slug,
      ref,
      path,
      children,
      leafCount,
      depth,
    };
  });
}

export interface ResolvedSiddurPath {
  node: SiddurNode;
  trail: SiddurNode[];
}

export function resolveSiddurPath(
  nodes: SiddurNode[],
  segments: string[],
): ResolvedSiddurPath | null {
  if (segments.length === 0) return null;

  let level = nodes;
  const trail: SiddurNode[] = [];

  for (const segment of segments) {
    const node = level.find((entry) => entry.slug === segment);
    if (!node) return null;
    trail.push(node);
    level = node.children;
  }

  return { node: trail[trail.length - 1], trail };
}

export function flattenLeaves(nodes: SiddurNode[]): SiddurNode[] {
  return nodes.flatMap((node) =>
    node.children.length > 0 ? flattenLeaves(node.children) : [node],
  );
}

function findNodeByRef(
  nodes: SiddurNode[],
  ref: string,
): SiddurNode | null {
  for (const node of nodes) {
    if (node.ref === ref) return node;
    const found = findNodeByRef(node.children, ref);
    if (found) return found;
  }
  return null;
}

/**
 * Move selected prayers from elsewhere in the source siddur into the start
 * of a service. Paths are rebuilt below the service, but refs stay untouched
 * so the reader still fetches the original Sefaria text.
 */
export function prependSiddurPrayers(
  sourceTree: SiddurNode[],
  tree: SiddurNode[],
  serviceTitle: string,
  refs: string[],
): SiddurNode[] {
  const service = tree.find((node) => node.title === serviceTitle);
  if (!service) return tree;

  const usedSlugs = new Set(service.children.map((node) => node.slug));
  const additions: SiddurNode[] = [];

  const clone = (
    source: SiddurNode,
    parentPath: string[],
    depth: number,
  ): SiddurNode => {
    const slug = uniqueSlug(source.slug, usedSlugs);
    usedSlugs.add(slug);
    const path = [...parentPath, slug];
    const children = source.children.map((child) =>
      clone(child, path, depth + 1),
    );

    return {
      ...source,
      slug,
      path,
      depth,
      children,
      leafCount:
        children.length > 0
          ? children.reduce((sum, child) => sum + child.leafCount, 0)
          : 1,
    };
  };

  for (const ref of refs) {
    const source = findNodeByRef(sourceTree, ref);
    if (!source) continue;
    if (service.children.some((child) => child.ref === source.ref)) continue;
    additions.push(clone(source, service.path, service.depth + 1));
  }

  if (additions.length === 0) return tree;

  const addedLeaves = additions.reduce(
    (sum, node) => sum + node.leafCount,
    0,
  );

  return tree.map((node) =>
    node === service
      ? {
          ...service,
          children: [...additions, ...service.children],
          leafCount: service.leafCount + addedLeaves,
        }
      : node,
  );
}

/** First prayer in reading order, used to skip a service's contents page. */
export function firstPrayer(node: SiddurNode): SiddurNode | null {
  if (node.children.length === 0) return node;
  for (const child of node.children) {
    const first = firstPrayer(child);
    if (first) return first;
  }
  return null;
}

export function countLeaves(nodes: SiddurNode[]): number {
  return nodes.reduce((sum, node) => sum + node.leafCount, 0);
}

export function prayerCountLabel(count: number): string {
  return count === 1 ? "תפילה אחת" : `${count} תפילות`;
}
