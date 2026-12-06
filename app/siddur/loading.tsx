export default function Loading() {
  return (
    <div
      className="container siddur-page"
      lang="he"
      dir="rtl"
      aria-busy="true"
      aria-live="polite"
    >
      <header className="siddur-hero siddur-hero-compact">
        <p className="siddur-kicker">סידור</p>
        <h1 className="siddur-title">טוען את הסידור…</h1>
        <p className="siddur-loading-note">הטקסטים נטענים מתוך ספריא.</p>
      </header>

      <div className="siddur-loading" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}
