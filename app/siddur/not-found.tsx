import Link from "next/link";

import { pageMetadata } from "@/lib/metadata";

export const metadata = pageMetadata({
  title: "הדף לא נמצא — סידור",
  description: "הדף המבוקש אינו קיים בסידור.",
  locale: "he_IL",
});

export default function SiddurNotFound() {
  return (
    <div className="container siddur-page" lang="he" dir="rtl">
      <div className="siddur-error">
        <p className="siddur-kicker">סידור</p>
        <h1 className="siddur-error-title">הדף לא נמצא</h1>
        <p className="siddur-error-text">
          ייתכן שהקישור שגוי או שהתפילה אינה קיימת בנוסח הזה.
        </p>
        <div className="siddur-error-actions">
          <Link href="/siddur" className="book-cta">
            חזרה לסידור
          </Link>
          <Link href="/" className="book-secondary">
            לדף הבית
          </Link>
        </div>
      </div>
    </div>
  );
}
