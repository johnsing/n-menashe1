import Link from "next/link";
import { FiArrowLeft } from "react-icons/fi";

import { NUSCHAOT } from "@/features/siddur/data/nuschaot";
import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "סידור",
  description:
    "שלושה נוסחים — אשכנז, ספרד ועדות המזרח. תפילות ימי חול, שבת וחגים מתוך ספריא.",
  locale: "he_IL",
});

export default function SiddurPage() {
  return (
    <div className="container siddur-page" lang="he" dir="rtl">
      <header className="siddur-hero">
        <p className="siddur-kicker">סידור · Siddur</p>
        <h1 className="siddur-title">סידור</h1>
        <p className="siddur-lede">
          שלושה נוסחים, מקום אחד. תפילות ימי חול, שבת וחגים — מתוך ספריא.
        </p>
        <p className="siddur-lede-en" lang="en" dir="ltr">
          Three rites. One place. Weekday, Shabbat and festival prayers from
          Sefaria.
        </p>
      </header>

      <section aria-labelledby="nuschaot-title">
        <div className="siddur-section-head">
          <h2 id="nuschaot-title">בחרו נוסח</h2>
          <span lang="en" dir="ltr">
            Choose a nusach
          </span>
        </div>

        <ul className="nusach-grid">
          {NUSCHAOT.map((nusach, index) => (
            <li key={nusach.slug}>
              <Link
                href={`/siddur/${nusach.slug}`}
                className="nusach-card"
              >
                <span className="nusach-card-index" aria-hidden="true">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="nusach-card-he" lang="he">
                  {nusach.heTitle}
                </span>
                <span className="nusach-card-en" lang="en" dir="ltr">
                  {nusach.title}
                </span>
                <span className="nusach-card-desc">
                  {nusach.description}
                </span>
                <span
                  className="nusach-card-desc-en"
                  lang="en"
                  dir="ltr"
                >
                  {nusach.descriptionEn}
                </span>
                <span className="nusach-card-tags">
                  {nusach.highlights.map((highlight) => (
                    <span key={highlight} className="nusach-card-tag">
                      {highlight}
                    </span>
                  ))}
                </span>
                <span className="nusach-card-arrow" aria-hidden="true">
                  <FiArrowLeft />
                </span>
              </Link>
            </li>
          ))}
        </ul>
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
