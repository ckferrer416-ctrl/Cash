export default function StatCard({ label, value, sublabel }) {
  return (
    <div className="rounded-lg border border-rule bg-paper-raised p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}</p>
      <p className="mt-1.5 font-mono text-2xl font-semibold text-ink">{value}</p>
      {sublabel ? <p className="mt-0.5 text-xs text-ink-soft">{sublabel}</p> : null}
    </div>
  );
}
