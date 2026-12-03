import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SiddurBreadcrumbs } from "@/features/siddur/components/SiddurBreadcrumbs";
import { SiddurNodeList } from "@/features/siddur/components/SiddurNodeList";
import { SiddurUnavailable } from "@/features/siddur/components/SiddurUnavailable";
import { getNusach } from "@/features/siddur/data/nuschaot";
import {
  flattenLeaves,
  prayerCountLabel,
  resolveSiddurPath,
} from "@/features/siddur/schema";
import {
  fetchSiddurText,
  fetchSiddurTree,
  sefariaUrlForRef,
} from "@/features/siddur/sefaria";
import { pageMetadata } from "@/lib/metadata";

export const revalidate = 86_400;

const fallbackMetadata = () =>
  pageMetadata({
    title: "סידור",
    description:
      "שלושה נוסחים — אשכנז, ספרד ועדות המזרח. תפילות מתוך ספריא.",
    locale: "he_IL",
  });

export async function generateMetadata({
  params,
}: {
  params: Promise<{ nusach: string; path: string[] }>;
}): Promise<Metadata> {
  const { nusach: slug, path } = await params;
  const nusach = getNusach(slug);
  if (!nusach) return fallbackMetadata();

  const nodes = await fetchSiddurTree(nusach);
  if (!nodes) return fallbackMetadata();

  const resolved = resolveSiddurPath(nodes, path);
  if (!resolved) return fallbackMetadata();

  const heading = resolved.node.heTitle || resolved.node.title;

  return pageMetadata({
    title: `${heading} — ${nusach.heTitle}`,
    description: `${heading} · ${resolved.node.title} — ${nusach.heTitle}, תפילה מתוך הסידור באדיבות ספריא.`,
    locale: "he_IL",
  });
}

export default async function SiddurPathPage({
  params,
}: {
  params: Promise<{ nusach: string; path: string[] }>;
}) {
  const { nusach: slug, path } = await params;
  const nusach = getNusach(slug);
  if (!nusach) notFound();

  const nodes = await fetchSiddurTree(nusach);
  if (!nodes) return <SiddurUnavailable nusach={nusach} />;

  const resolved = resolveSiddurPath(nodes, path);
  if (!resolved) notFound();

  const { node, trail } = resolved;
  const heading = node.heTitle || node.title;

  if (node.children.length > 0) {
    return (
      <div className="container siddur-page" lang="he" dir="rtl">
        <SiddurBreadcrumbs nusach={nusach} trail={trail} />

        <header className="siddur-group-hero">
          <p className="siddur-kicker">{nusach.heTitle}</p>
          <h1 className="siddur-group-title">{heading}</h1>
          {node.title !== heading && (
            <p className="siddur-group-en" lang="en" dir="ltr">
              {node.title}
            </p>
          )}
          <p className="siddur-group-meta">
            {prayerCountLabel(node.leafCount)}
          </p>
        </header>

        <section aria-labelledby="siddur-group-contents">
          <div className="siddur-section-head">
            <h2 id="siddur-group-contents">תוכן</h2>
            <span>{prayerCountLabel(node.leafCount)}</span>
          </div>
          <SiddurNodeList
            nusachSlug={nusach.slug}
            nodes={node.children}
          />
        </section>

        <footer className="siddur-source">
          <p>
            הטקסטים באדיבות{" "}
            <a
              href="https://www.sefaria.org"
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

  const lines = await fetchSiddurText(node.ref);
  const leaves = flattenLeaves(nodes);
  const key = node.path.join("/");
  const index = leaves.findIndex(
    (leaf) => leaf.path.join("/") === key,
  );
  const previous = index > 0 ? leaves[index - 1] : null;
  const next =
    index >= 0 && index < leaves.length - 1 ? leaves[index + 1] : null;
  const sefariaUrl = sefariaUrlForRef(node.ref);
  const parents = trail.slice(0, -1);

  return (
    <div className="container siddur-page" lang="he" dir="rtl">
      <SiddurBreadcrumbs nusach={nusach} trail={trail} />

      <header className="siddur-reader-head">
        <p className="siddur-kicker">
          {nusach.heTitle}
          {parents.length > 0 &&
            ` · ${parents
              .map((parent) => parent.heTitle || parent.title)
              .join(" · ")}`}
        </p>
        <h1 className="siddur-reader-title" id="siddur-reading">
          {heading}
        </h1>
        {node.title !== heading && (
          <p className="siddur-reader-en" lang="en" dir="ltr">
            {node.title}
          </p>
        )}
      </header>

      <article
        className="siddur-reader"
        aria-labelledby="siddur-reading"
      >
        <header className="siddur-reader-bar">
          <span className="siddur-reader-bar-he" lang="he">
            {heading}
          </span>
          <span className="siddur-reader-bar-en" lang="en" dir="ltr">
            {node.title}
          </span>
        </header>

        {lines && lines.length > 0 ? (
          <div className="siddur-text" lang="he" dir="rtl">
            {lines.map((line, lineIndex) => (
              <p
                key={lineIndex}
                className="siddur-line"
                dangerouslySetInnerHTML={{ __html: line }}
              />
            ))}
          </div>
        ) : (
          <div className="siddur-empty">
            <p>הטקסט לא נטען כרגע.</p>
            <a
              href={sefariaUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              פתחו בספריא <span aria-hidden="true">↗</span>
            </a>
          </div>
        )}

        <footer className="siddur-reader-foot">
          <a
            href={sefariaUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            המקור בספריא <span aria-hidden="true">↗</span>
          </a>
        </footer>
      </article>

      <nav className="book-pager siddur-pager" aria-label="ניווט בין תפילות">
        {previous ? (
          <Link
            href={`/siddur/${nusach.slug}/${previous.path.join("/")}`}
            className="book-pager-link book-pager-prev"
          >
            <span className="book-pager-dir" aria-hidden="true">
              →
            </span>
            <span className="book-pager-text">
              <small>הקודם</small>
              <strong>{previous.heTitle || previous.title}</strong>
            </span>
          </Link>
        ) : (
          <span className="book-pager-empty" aria-hidden="true" />
        )}

        {next ? (
          <Link
            href={`/siddur/${nusach.slug}/${next.path.join("/")}`}
            className="book-pager-link book-pager-next"
          >
            <span className="book-pager-text">
              <small>הבא</small>
              <strong>{next.heTitle || next.title}</strong>
            </span>
            <span className="book-pager-dir" aria-hidden="true">
              ←
            </span>
          </Link>
        ) : (
          <span className="book-pager-empty" aria-hidden="true" />
        )}
      </nav>
    </div>
  );
}
