import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";

import { SiddurBreadcrumbs } from "@/features/siddur/components/SiddurBreadcrumbs";
import { SiddurNodeList } from "@/features/siddur/components/SiddurNodeList";
import { SiddurUnavailable } from "@/features/siddur/components/SiddurUnavailable";
import { getNusach } from "@/features/siddur/data/nuschaot";
import {
  countLeaves,
  siddurLandingNodes,
} from "@/features/siddur/schema";
import {
  fetchSiddurTree,
  sefariaUrlForNusach,
} from "@/features/siddur/sefaria";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 86_400;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ nusach: string }>;
}): Promise<Metadata> {
  const { nusach: slug } = await params;
  const nusach = getNusach(slug);
  if (!nusach) notFound();

  return pageMetadata({
    title: `${nusach.heTitle} — סידור`,
    description: `${nusach.heTitle} · ${nusach.title} — תפילות שחרית, מנחה ומעריב לימי חול מתוך ספריא.`,
    locale: "he_IL",
  });
}

export default async function NusachPage({
  params,
}: {
  params: Promise<{ nusach: string }>;
}) {
  const { nusach: slug } = await params;
  const nusach = getNusach(slug);
  if (!nusach) notFound();

  const nodes = await fetchSiddurTree(nusach);
  if (!nodes) {
    // A temporary Sefaria failure must not be cached as an error page.
    await connection();
    return <SiddurUnavailable nusach={nusach} />;
  }

  const landingNodes = siddurLandingNodes(nodes);
  const sectionCount = landingNodes.length;
  const leafCount = countLeaves(landingNodes);

  return (
    <div className="container siddur-page" lang="he" dir="rtl">
      <SiddurBreadcrumbs nusach={nusach} />

      <header className="siddur-hero siddur-hero-compact">
        <p className="siddur-kicker">סידור · {nusach.title}</p>
        <h1 className="siddur-title">{nusach.heTitle}</h1>
        <dl className="siddur-stats">
          <div>
            <dt>מדורים</dt>
            <dd>{sectionCount}</dd>
          </div>
          <div>
            <dt>תפילות</dt>
            <dd>{leafCount}</dd>
          </div>
        </dl>
      </header>

      <section aria-labelledby="siddur-contents">
        <div className="siddur-section-head">
          <h2 id="siddur-contents">תוכן הסידור</h2>
          <span>
            תפילות ימי חול · {sectionCount} מדורים · {leafCount} תפילות
          </span>
        </div>

        <SiddurNodeList
          nusachSlug={nusach.slug}
          nodes={landingNodes}
          openFirstPrayer
        />
      </section>

      <footer className="siddur-source">
        <p>
          הטקסטים באדיבות{" "}
          <a
            href={sefariaUrlForNusach(nusach)}
            target="_blank"
            rel="noopener noreferrer"
          >
            ספריא <span aria-hidden="true">↗</span>
          </a>
          .
        </p>
      </footer>
    </div>
  );
}
