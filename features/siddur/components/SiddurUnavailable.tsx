import Link from "next/link";

import type { Nusach } from "../data/nuschaot";
import { sefariaUrlForNusach } from "../sefaria";

export function SiddurUnavailable({ nusach }: { nusach?: Nusach }) {
  return (
    <div className="container siddur-page" lang="he" dir="rtl">
      <div className="siddur-error">
        <p className="siddur-kicker">סידור</p>
        <h1 className="siddur-error-title">הסידור לא נטען</h1>
        <p className="siddur-error-text">
          שירות הטקסטים של ספריא אינו זמין כרגע. נסו שוב בעוד רגע.
        </p>
        <div className="siddur-error-actions">
          <a
            href={
              nusach
                ? sefariaUrlForNusach(nusach)
                : "https://www.sefaria.org"
            }
            target="_blank"
            rel="noopener noreferrer"
            className="book-cta"
          >
            פתחו בספריא <span aria-hidden="true">↗</span>
          </a>
          <Link href="/siddur" className="book-secondary">
            חזרה לסידור
          </Link>
        </div>
      </div>
    </div>
  );
}
