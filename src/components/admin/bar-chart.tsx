/**
 * Dependency-free bar chart for real data only. Pure markup: heights are percentages of the max,
 * and every bar carries a text label, so values never rely on colour or hover alone.
 */
export function BarChart({
  data,
  unit,
  format = (n: number) => String(n),
}: {
  data: { label: string; value: number }[];
  unit: string;
  format?: (value: number) => string;
}) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <figure>
      <div className="flex h-44 items-end gap-1" role="img" aria-label={data.map((d) => `${d.label}: ${format(d.value)} ${unit}`).join("; ")}>
        {data.map((d) => (
          <div key={d.label} className="group relative flex h-full min-w-0 flex-1 flex-col justify-end" title={`${d.label}: ${format(d.value)} ${unit}`}>
            {d.value > 0 && data.length <= 16 && (
              <span className="tabular mb-0.5 text-center text-[10px] font-semibold text-navy">{format(d.value)}</span>
            )}
            <div
              className={`w-full rounded-t-[3px] transition-colors ${d.value > 0 ? "bg-brand group-hover:bg-brand-dark" : "bg-line"}`}
              style={{ height: d.value > 0 ? `${Math.max(4, (d.value / max) * 100)}%` : "2px" }}
            />
          </div>
        ))}
      </div>
      <div className="mt-1.5 flex gap-1" aria-hidden>
        {data.map((d, i) => (
          <span key={d.label} className="tabular flex min-w-0 flex-1 justify-center whitespace-nowrap text-[10px] text-muted">
            {(data.length - 1 - i) % Math.ceil(data.length / 8) === 0 ? d.label.slice(0, 5) : ""}
          </span>
        ))}
      </div>
      <figcaption className="sr-only">{unit}</figcaption>
    </figure>
  );
}
