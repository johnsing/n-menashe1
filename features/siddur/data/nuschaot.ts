export type NusachSlug = "ashkenaz" | "sefard" | "edot-hamizrach";

export interface Nusach {
  slug: NusachSlug;
  /** Sefaria index title, e.g. "Siddur Ashkenaz". */
  sefaria: string;
  title: string;
  heTitle: string;
  /** Hebrew description shown first on the Hebrew-first page. */
  description: string;
  descriptionEn: string;
  highlights: string[];
  highlightsEn: string[];
}

export const NUSCHAOT: Nusach[] = [
  {
    slug: "ashkenaz",
    sefaria: "Siddur Ashkenaz",
    title: "Nusach Ashkenaz",
    heTitle: "נוסח אשכנז",
    description:
      "סדר התפילה של קהילות אשכנז — ימי חול, שבת, חגים, ברכות וקדיש.",
    descriptionEn:
      "The Ashkenazi rite — weekday, Shabbat, festivals, blessings and Kaddish.",
    highlights: ["ימי חול", "שבת", "חגים", "קדיש"],
    highlightsEn: ["Weekday", "Shabbat", "Festivals", "Kaddish"],
  },
  {
    slug: "sefard",
    sefaria: "Siddur Sefard",
    title: "Nusach Sefard",
    heTitle: "נוסח ספרד",
    description:
      "נוסח התפילה החסידי, על פי תורת האר״י — ימי חול, שבת וחגים.",
    descriptionEn:
      "The Hasidic-Sefardic rite, following the Arizal — weekday, Shabbat and festivals.",
    highlights: ["ימי חול", "שבת", "חגים", "ברכות"],
    highlightsEn: ["Weekday", "Shabbat", "Festivals", "Blessings"],
  },
  {
    slug: "edot-hamizrach",
    sefaria: "Siddur Edot HaMizrach",
    title: "Edot HaMizrach",
    heTitle: "עדות המזרח",
    description:
      "סדר התפילה של קהילות המזרח והספרדים — ימי חול, שבת, חגים וברכות.",
    descriptionEn:
      "The Middle Eastern Sephardic rite — weekday, Shabbat, festivals and blessings.",
    highlights: ["ימי חול", "שבת", "חגים", "ברכות"],
    highlightsEn: ["Weekday", "Shabbat", "Festivals", "Blessings"],
  },
];

export const getNusach = (slug: string) =>
  NUSCHAOT.find((nusach) => nusach.slug === slug);
