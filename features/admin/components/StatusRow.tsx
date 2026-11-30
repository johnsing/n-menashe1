export default function StatusRow({
  label,
  state,
  hint,
  tone,
}: {
  label: string;
  state: string;
  hint?: string;
  tone: "ok" | "warn" | "info";
}) {
  return (
    <div className="admin-status-row">
      <span
        className={`admin-status-dot is-${tone}`}
        aria-hidden="true"
      />
      <div className="admin-status-copy">
        <p>{label}</p>
        {hint ? <p className="admin-hint">{hint}</p> : null}
      </div>
      <span className={`admin-status-text is-${tone}`}>{state}</span>
    </div>
  );
}
