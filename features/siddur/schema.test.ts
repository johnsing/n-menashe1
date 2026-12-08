import { describe, expect, it } from "vitest";

import {
  buildSiddurTree,
  countLeaves,
  decodeEntities,
  firstPrayer,
  flattenLeaves,
  isWeekdayServiceTitle,
  prayerCountLabel,
  prependSiddurPrayers,
  resolveSiddurPath,
  selectWeekdayPrayers,
  siddurLandingNodes,
  siddurServiceContents,
  slugify,
  type RawSiddurNode,
} from "./schema";

const fixture: RawSiddurNode[] = [
  {
    titles: [
      { lang: "en", text: "Weekday" },
      { lang: "he", text: "ימי חול" },
    ],
    nodes: [
      {
        titles: [
          { lang: "en", text: "Shacharit" },
          { lang: "he", text: "שחרית" },
        ],
        nodes: [
          {
            nodeType: "JaggedArrayNode",
            titles: [
              { lang: "en", text: "Modeh Ani" },
              { lang: "he", text: "מודה אני" },
            ],
          },
          {
            nodeType: "JaggedArrayNode",
            titles: [
              { lang: "en", text: "Mourner's Kaddish" },
              { lang: "he", text: "קדיש יתום" },
            ],
          },
          {
            nodeType: "JaggedArrayNode",
            titles: [
              { lang: "en", text: "Mourners Kaddish" },
              { lang: "he", text: "קדיש יתום" },
            ],
          },
        ],
      },
    ],
  },
  {
    titles: [
      { lang: "en", text: "Additional Prayers " },
      { lang: "he", text: "תוספות" },
    ],
    nodes: [
      {
        nodeType: "JaggedArrayNode",
        titles: [{ lang: "en", text: "Six Rememberances" }],
      },
    ],
  },
  {
    nodeType: "JaggedArrayNode",
    titles: [{ lang: "en", text: "Various Prayers &amp; Segulot" }],
  },
];

describe("decodeEntities", () => {
  it("decodes named, decimal and hex entities", () => {
    expect(decodeEntities("&amp; &#39; &#x27; &nbsp;")).toBe("& ' '  ");
  });

  it("leaves unknown entities alone", () => {
    expect(decodeEntities("&unknown;")).toBe("&unknown;");
  });
});

describe("slugify", () => {
  it("creates readable ASCII slugs", () => {
    expect(slugify("Motzi, Matzah")).toBe("motzi-matzah");
    expect(slugify("& Test")).toBe("and-test");
    expect(slugify("Mourner's Kaddish")).toBe("mourners-kaddish");
  });

  it("returns an empty string for Hebrew-only titles", () => {
    expect(slugify("ציצית")).toBe("");
  });
});

describe("buildSiddurTree", () => {
  const tree = buildSiddurTree(fixture, "Siddur Test");

  it("builds groups, leaves and Hebrew titles", () => {
    expect(tree).toHaveLength(3);
    expect(tree[0]).toMatchObject({
      title: "Weekday",
      heTitle: "ימי חול",
      slug: "weekday",
      ref: "Siddur Test, Weekday",
      leafCount: 3,
      depth: 0,
      path: ["weekday"],
    });
    expect(tree[0].children[0].ref).toBe(
      "Siddur Test, Weekday, Shacharit",
    );
    expect(tree[0].children[0].children[0].ref).toBe(
      "Siddur Test, Weekday, Shacharit, Modeh Ani",
    );
  });

  it("keeps slug collisions unique without dropping different refs", () => {
    const kaddishes = tree[0].children[0].children.slice(1);
    expect(kaddishes.map((node) => node.slug)).toEqual([
      "mourners-kaddish",
      "mourners-kaddish-2",
    ]);
    expect(kaddishes.map((node) => node.ref)).toEqual([
      "Siddur Test, Weekday, Shacharit, Mourner's Kaddish",
      "Siddur Test, Weekday, Shacharit, Mourners Kaddish",
    ]);
  });

  it("collapses exact duplicate sibling refs", () => {
    const withDuplicates = buildSiddurTree(
      [
        {
          titles: [{ lang: "en", text: "Musaf" }],
          nodes: [
            { titles: [{ lang: "en", text: "Mourner's Kaddish" }] },
            { titles: [{ lang: "en", text: "Mourner's Kaddish" }] },
            { titles: [{ lang: "en", text: "Kaddish Shalem" }] },
          ],
        },
      ],
      "Siddur Test",
    );

    expect(withDuplicates[0].children.map((node) => node.title)).toEqual([
      "Mourner's Kaddish",
      "Kaddish Shalem",
    ]);
    expect(withDuplicates[0].leafCount).toBe(2);
  });

  it("preserves trailing spaces in refs but trims display titles", () => {
    expect(tree[1].title).toBe("Additional Prayers");
    expect(tree[1].ref).toBe("Siddur Test, Additional Prayers ");
    expect(tree[1].children[0].ref).toBe(
      "Siddur Test, Additional Prayers , Six Rememberances",
    );
  });

  it("decodes entities for display and slugs", () => {
    expect(tree[2].title).toBe("Various Prayers & Segulot");
    expect(tree[2].slug).toBe("various-prayers-and-segulot");
  });

  it("prefers Sefaria's primary title for display and refs", () => {
    const withAlternates = buildSiddurTree(
      [
        {
          nodeType: "JaggedArrayNode",
          titles: [
            { lang: "en", text: "Alternate Name" },
            { lang: "en", text: "Primary Name", primary: true },
            { lang: "he", text: "שם" },
          ],
        },
      ],
      "Siddur Test",
    );

    expect(withAlternates[0].title).toBe("Primary Name");
    expect(withAlternates[0].ref).toBe("Siddur Test, Primary Name");
  });
});

describe("selectWeekdayPrayers", () => {
  const leaf = (title: string): RawSiddurNode => ({
    nodeType: "JaggedArrayNode",
    titles: [{ lang: "en", text: title }],
  });

  it("keeps the three services inside Ashkenaz's Weekday container", () => {
    const tree = buildSiddurTree(
      [
        {
          titles: [{ lang: "en", text: "Weekday" }],
          nodes: [
            {
              titles: [{ lang: "en", text: "Shacharit" }],
              nodes: [leaf("Hodu"), leaf("Amidah")],
            },
            {
              titles: [{ lang: "en", text: "Minchah" }],
              nodes: [leaf("Ashrei")],
            },
            {
              titles: [{ lang: "en", text: "Maariv" }],
              nodes: [leaf("Barchu")],
            },
          ],
        },
        {
          titles: [{ lang: "en", text: "Shabbat" }],
          nodes: [leaf("Kiddush")],
        },
        {
          titles: [{ lang: "en", text: "Festivals" }],
          nodes: [leaf("Hallel")],
        },
      ],
      "Siddur Test",
    );

    const filtered = selectWeekdayPrayers(tree);
    expect(filtered).toHaveLength(1);
    expect(filtered[0].title).toBe("Weekday");
    expect(filtered[0].children.map((node) => node.title)).toEqual([
      "Shacharit",
      "Minchah",
      "Maariv",
    ]);
    expect(filtered[0].leafCount).toBe(4);
    expect(siddurLandingNodes(filtered).map((node) => node.title)).toEqual([
      "Shacharit",
      "Minchah",
      "Maariv",
    ]);
  });

  it("keeps top-level weekday services and removes everything else", () => {
    const tree = buildSiddurTree(
      [
        {
          titles: [{ lang: "en", text: "Upon Arising" }],
          nodes: [leaf("Modeh Ani")],
        },
        {
          titles: [{ lang: "en", text: "Weekday Shacharit" }],
          nodes: [leaf("Hodu")],
        },
        {
          titles: [{ lang: "en", text: "Weekday Mincha" }],
          nodes: [leaf("Amidah")],
        },
        {
          titles: [{ lang: "en", text: "Weekday Maariv" }],
          nodes: [leaf("Shema")],
        },
        {
          titles: [{ lang: "en", text: "Shabbat Morning Services" }],
          nodes: [leaf("Kiddush")],
        },
      ],
      "Siddur Test",
    );

    expect(selectWeekdayPrayers(tree).map((node) => node.title)).toEqual([
      "Weekday Shacharit",
      "Weekday Mincha",
      "Weekday Maariv",
    ]);
  });

  it("accepts Arvit as Maariv for Edot HaMizrach", () => {
    const tree = buildSiddurTree(
      [
        {
          titles: [{ lang: "en", text: "Weekday Shacharit" }],
          nodes: [leaf("Hodu")],
        },
        {
          titles: [{ lang: "en", text: "Weekday Mincha" }],
          nodes: [leaf("Amidah")],
        },
        {
          titles: [{ lang: "en", text: "Weekday Arvit" }],
          nodes: [leaf("Barchu")],
        },
        {
          titles: [{ lang: "en", text: "Bedtime Shema" }],
        },
      ],
      "Siddur Test",
    );

    expect(selectWeekdayPrayers(tree).map((node) => node.title)).toEqual([
      "Weekday Shacharit",
      "Weekday Mincha",
      "Weekday Arvit",
    ]);
  });
});

describe("siddurServiceContents", () => {
  const tree = buildSiddurTree(
    [
      {
        titles: [
          { lang: "en", text: "Weekday Shacharit" },
          { lang: "he", text: "שחרית לימות החול" },
        ],
        nodes: [
          {
            titles: [
              { lang: "en", text: "Hodu" },
              { lang: "he", text: "הודו" },
            ],
            nodes: [
              {
                titles: [
                  { lang: "en", text: "Psalm 100" },
                  { lang: "he", text: "מזמור ק׳" },
                ],
              },
            ],
          },
          {
            titles: [
              { lang: "en", text: "Amidah" },
              { lang: "he", text: "עמידה" },
            ],
          },
        ],
      },
    ],
    "Siddur Test",
  );

  it("flattens a service outline with nesting depths", () => {
    const entries = siddurServiceContents(tree[0]);

    expect(
      entries.map((entry) => ({
        title: entry.title,
        depth: entry.depth,
        isGroup: entry.isGroup,
      })),
    ).toEqual([
      { title: "Hodu", depth: 0, isGroup: true },
      { title: "Psalm 100", depth: 1, isGroup: false },
      { title: "Amidah", depth: 0, isGroup: false },
    ]);
    expect(entries[1].path).toEqual([
      "weekday-shacharit",
      "hodu",
      "psalm-100",
    ]);
    expect(entries[1].heTitle).toBe("מזמור ק׳");
  });

  it("recognizes the three weekday services and Arvit", () => {
    expect(isWeekdayServiceTitle("Shacharit")).toBe(true);
    expect(isWeekdayServiceTitle("Weekday Mincha")).toBe(true);
    expect(isWeekdayServiceTitle("Weekday Arvit")).toBe(true);
    expect(isWeekdayServiceTitle("Shabbat Morning Services")).toBe(false);
  });
});

describe("prependSiddurPrayers", () => {
  const tree = buildSiddurTree(
    [
      {
        titles: [{ lang: "en", text: "Preparatory Prayers" }],
        nodes: [
          { titles: [{ lang: "en", text: "Modeh Ani" }] },
          { titles: [{ lang: "en", text: "Morning Blessings" }] },
        ],
      },
      {
        titles: [{ lang: "en", text: "Weekday Shacharit" }],
        nodes: [{ titles: [{ lang: "en", text: "Petichat Eliyahu" }] }],
      },
      {
        titles: [{ lang: "en", text: "The Midnight Rite" }],
        nodes: [{ titles: [{ lang: "en", text: "LeShem Yichud" }] }],
      },
    ],
    "Siddur Test",
  );

  const refs = [
    "Siddur Test, Preparatory Prayers, Modeh Ani",
    "Siddur Test, Preparatory Prayers, Morning Blessings",
    "Siddur Test, The Midnight Rite, LeShem Yichud",
  ];

  it("prepends selected prayers and keeps their source refs", () => {
    const filtered = selectWeekdayPrayers(tree);
    const result = prependSiddurPrayers(
      tree,
      filtered,
      "Weekday Shacharit",
      refs,
    );
    const service = result[0];

    expect(service.children.map((node) => node.title)).toEqual([
      "Modeh Ani",
      "Morning Blessings",
      "LeShem Yichud",
      "Petichat Eliyahu",
    ]);
    expect(service.children.slice(0, 3).map((node) => node.ref)).toEqual(refs);
    expect(service.children[0].path).toEqual([
      "weekday-shacharit",
      "modeh-ani",
    ]);
    expect(service.children[0].depth).toBe(1);
    expect(service.leafCount).toBe(4);
  });

  it("ignores missing refs and duplicate additions", () => {
    const filtered = selectWeekdayPrayers(tree);
    const once = prependSiddurPrayers(
      tree,
      filtered,
      "Weekday Shacharit",
      [...refs, "Siddur Test, Preparatory Prayers, Missing"],
    );
    const twice = prependSiddurPrayers(
      tree,
      once,
      "Weekday Shacharit",
      refs,
    );
    expect(twice[0].children).toHaveLength(4);
    expect(twice[0].leafCount).toBe(4);
  });
});

describe("navigation helpers", () => {
  const tree = buildSiddurTree(fixture, "Siddur Test");

  it("resolves a slug path to a node and its trail", () => {
    const resolved = resolveSiddurPath(tree, [
      "weekday",
      "shacharit",
      "mourners-kaddish-2",
    ]);
    expect(resolved?.node.title).toBe("Mourners Kaddish");
    expect(resolved?.trail.map((node) => node.title)).toEqual([
      "Weekday",
      "Shacharit",
      "Mourners Kaddish",
    ]);
  });

  it("rejects unknown or incomplete paths", () => {
    expect(resolveSiddurPath(tree, [])).toBeNull();
    expect(resolveSiddurPath(tree, ["weekday", "nope"])).toBeNull();
    expect(
      resolveSiddurPath(tree, ["weekday", "shacharit", "modeh-ani", "extra"]),
    ).toBeNull();
  });

  it("flattens leaves in reading order and counts them", () => {
    const leaves = flattenLeaves(tree);
    expect(leaves.map((leaf) => leaf.title)).toEqual([
      "Modeh Ani",
      "Mourner's Kaddish",
      "Mourners Kaddish",
      "Six Rememberances",
      "Various Prayers & Segulot",
    ]);
    expect(countLeaves(tree)).toBe(5);
  });

  it("finds the first prayer below a service or group", () => {
    expect(firstPrayer(tree[0])?.title).toBe("Modeh Ani");
    expect(firstPrayer(tree[0].children[0])?.title).toBe("Modeh Ani");
    expect(firstPrayer(tree[1])?.title).toBe("Six Rememberances");
    expect(firstPrayer(tree[2])?.title).toBe("Various Prayers & Segulot");
  });

  it("labels prayer counts in Hebrew", () => {
    expect(prayerCountLabel(1)).toBe("תפילה אחת");
    expect(prayerCountLabel(5)).toBe("5 תפילות");
  });
});
