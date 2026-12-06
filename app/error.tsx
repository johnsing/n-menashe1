"use client";

import { useEffect } from "react";
import Link from "next/link";

export default function Error({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="container" lang="en" dir="ltr">
      <header className="hero">
        <h1>Something went wrong</h1>
        <p className="muted">
          {error.message || "An unexpected error occurred."}
        </p>
        <div className="page-actions">
          <button type="button" className="btn" onClick={() => retry()}>
            Try again
          </button>
          <Link href="/" className="btn">
            Back to home
          </Link>
        </div>
      </header>
    </div>
  );
}