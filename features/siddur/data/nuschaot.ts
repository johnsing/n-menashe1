export type NusachSlug = "ashkenaz" | "sefard" | "edot-hamizrach";

export interface Nusach {
  slug: NusachSlug;
  /** Sefaria index title, e.g. "Siddur Ashkenaz". */
  sefaria: string;
  title: string;
  heTitle: string;
}

export const NUSCHAOT: Nusach[] = [
  {
    slug: "ashkenaz",
    sefaria: "Siddur Ashkenaz",
    title: "Nusach Ashkenaz",
    heTitle: "נוסח אשכנז",
  },
  {
    slug: "sefard",
    sefaria: "Siddur Sefard",
    title: "Nusach Sefard",
    heTitle: "נוסח ספרד",
  },
  {
    slug: "edot-hamizrach",
    sefaria: "Siddur Edot HaMizrach",
    title: "Edot HaMizrach",
    heTitle: "עדות המזרח",
  },
];

export const getNusach = (slug: string) =>
  NUSCHAOT.find((nusach) => nusach.slug === slug);
