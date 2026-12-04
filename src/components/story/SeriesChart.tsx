import type { Story } from "@/lib/stories";

// Median change (line, left axis) over the count of falling metros (bars,
// right axis), one point per quarter. Pure SVG so it renders on the server.
function nice(v: number) {
  if (v <= 0) return 0;
  const p = 10 ** Math.floor(Math.log10(v));
  const m = v / p;
  return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p;
}
const fmt = (v: number) => (Math.abs(v) >= 100 || Number.isInteger(v) ? String(Math.round(v)) : String(+v.toFixed(1)));

export function SeriesChart({ series, note, lineLabel = "Median year-over-year change", barLabel = "Metros falling", unit = "%" }: { series: Story["series"]; note: string; lineLabel?: string; barLabel?: string; unit?: string }) {
  const W = 760;
  const H = 320;
  const pad = { l: 44, r: 44, t: 28, b: 36 };
  const iw = W - pad.l - pad.r;
  const ih = H - pad.t - pad.b;
  const n = series.length;
  const step = iw / n;
  const hi = Math.max(...series.map((d) => d.median));
  const lo = Math.min(0, ...series.map((d) => d.median));
  const tickStep = nice((hi - lo) / 4) || 1;
  const minMedian = Math.floor(lo / tickStep) * tickStep;
  const maxMedian = Math.max(Math.ceil(hi / tickStep) * tickStep, minMedian + tickStep);
  const ticks = Array.from({ length: Math.round((maxMedian - minMedian) / tickStep) + 1 }, (_, k) => +(minMedian + k * tickStep).toFixed(6));
  const maxFalling = Math.max(nice(Math.max(...series.map((d) => d.falling)) / (ticks.length - 1)) * (ticks.length - 1), 1);
  const x = (i: number) => pad.l + step * (i + 0.5);
  const yM = (v: number) => pad.t + ih - ((v - minMedian) / (maxMedian - minMedian)) * ih;
  const yF = (v: number) => pad.t + ih - (v / maxFalling) * ih;

  const line = series.map((d, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${yM(d.median).toFixed(1)}`).join(" ");
  const area = `${line} L${x(n - 1).toFixed(1)},${yM(minMedian)} L${x(0).toFixed(1)},${yM(minMedian)} Z`;
  const peak = series.reduce((a, d, i) => (d.median > series[a].median ? i : a), 0);
  const most = series.reduce((a, d, i) => (d.falling > series[a].falling ? i : a), 0);
  const years = series.map((d, i) => ({ y: d.label.slice(0, 4), i })).filter((d, k, all) => k === 0 || all[k - 1].y !== d.y);

  return (
    <figure className="my-10 rounded-2xl border border-line bg-ink p-5 shadow-[0_1px_2px_rgba(15,23,42,0.05)] md:p-7">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-mist">
        <span className="flex items-center gap-2">
          <span className="h-0.5 w-5 rounded bg-glow" /> {lineLabel}
        </span>
        <span className="flex items-center gap-2">
          <span className="h-3 w-2.5 rounded-sm bg-rose-500/70" /> {barLabel}
        </span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="mt-3 block h-auto w-full" role="img" aria-label="Median metro price change by quarter and the number of metros with falling prices">
        <defs>
          <linearGradient id="series-area" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--glow)" stopOpacity="0.22" />
            <stop offset="1" stopColor="var(--glow)" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.l} x2={W - pad.r} y1={yM(t)} y2={yM(t)} stroke="var(--line)" strokeDasharray={t ? "3 4" : undefined} />
            <text x={pad.l - 10} y={yM(t) + 4} textAnchor="end" fontSize="11" fill="var(--dim)">
              {fmt(t)}
              {unit}
            </text>
            <text x={W - pad.r + 10} y={yM(t) + 4} fontSize="11" fill="var(--dim)">
              {fmt(((t - minMedian) / (maxMedian - minMedian)) * maxFalling)}
            </text>
          </g>
        ))}
        {series.map((d, i) =>
          d.falling ? <rect key={d.label} x={x(i) - step * 0.32} y={yF(d.falling)} width={step * 0.64} height={yF(0) - yF(d.falling)} rx="2" fill="#f43f5e" fillOpacity={i === most ? 0.85 : 0.45} /> : null,
        )}
        <path d={area} fill="url(#series-area)" />
        <path d={line} fill="none" stroke="var(--glow)" strokeWidth="2.75" strokeLinejoin="round" strokeLinecap="round" />
        {series.map((d, i) => (
          <circle key={d.label} cx={x(i)} cy={yM(d.median)} r={i === peak || i === n - 1 ? 4.5 : 0} fill="var(--ink)" stroke="var(--glow)" strokeWidth="2.5" />
        ))}
        <text x={x(peak)} y={yM(series[peak].median) - 12} textAnchor="middle" fontSize="12" fontWeight="600" fill="var(--fog)">
          {fmt(series[peak].median)}
          {unit} peak
        </text>
        <text x={x(most)} y={yF(series[most].falling) - 8} textAnchor="middle" fontSize="12" fontWeight="600" fill="#e11d48">
          {fmt(series[most].falling)} {barLabel.split(" ").pop()?.toLowerCase()}
        </text>
        <text x={x(n - 1)} y={yM(series[n - 1].median) - 12} textAnchor="end" fontSize="12" fontWeight="600" fill="var(--fog)">
          {fmt(series[n - 1].median)}
          {unit}
        </text>
        {years.map(({ y, i }) => (
          <text key={y} x={pad.l + step * i} y={H - 12} fontSize="11" fill="var(--dim)">
            {y}
          </text>
        ))}
      </svg>
      <figcaption className="mt-3 text-xs leading-relaxed text-dim">{note}</figcaption>
    </figure>
  );
}
