"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function SiddurError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container siddur-page" lang="he" dir="rtl">
      <div className="siddur-error">
        <p className="siddur-kicker">סידור</p>
        <h1 className="siddur-error-title">משהו נשבר בדרך</h1>
        <p className="siddur-error-text">
          לא הצלחנו להציג את הדף. אפשר לנסות שוב, ואם התקלה נמשכת לחזור
          לסידור.
        </p>
        <div className="siddur-error-actions">
          <button
            type="button"
            className="book-cta"
            onClick={() => retry()}
          >
            נסו שוב
          </button>
          <Link href="/siddur" className="book-secondary">
            חזרה לסידור
          </Link>
        </div>
      </div>
    </div>
  );
}
