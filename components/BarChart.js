export default function BarChart({ data, valueFormatter = (v) => v }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <div className="space-y-2.5">
      {data.map((d) => (
        <div key={d.label} className="grid grid-cols-[7rem_1fr_auto] items-center gap-3 text-sm">
          <span className="truncate text-ink-soft" title={d.label}>
            {d.label}
          </span>
          <div className="h-2.5 rounded-full bg-rule/50">
            <div
              className="h-2.5 rounded-full bg-seal"
              style={{ width: `${Math.max((d.value / max) * 100, 3)}%` }}
            />
          </div>
          <span className="amount text-xs text-ink">{valueFormatter(d.value)}</span>
        </div>
      ))}
    </div>
  );
}
