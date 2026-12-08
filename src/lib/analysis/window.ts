import type { Dataset, GeoEvent, Insight } from "../types";

// What the selected time window holds, computed deterministically so the
// briefing model reasons over counted facts rather than over raw rows.
// The same function runs in the browser (for the chips) and on the server
// (for the prompt).
export type WindowStats = {
  from: number;
  to: number;
  count: number;
  prevCount: number;
  total: number;
  byCategory: { name: string; count: number; prev: number }[];
  byPlace: { name: string; count: number; meanValue: number | null }[];
  values: {
    unit: string | null;
    mean: number;
    prevMean: number | null;
    positiveShare: number;
    highest: { id: string; title: string; place: string; date: string; value: number }[];
    lowest: { id: string; title: string; place: string; date: string; value: number }[];
  } | null;
  entities: { name: string; count: number }[];
  insights: Insight[];
  first: { id: string; title: string; place: string; date: string } | null;
  last: { id: string; title: string; place: string; date: string } | null;
};

const day = (t: number) => new Date(t).toISOString().slice(0, 10);
const brief = (e: GeoEvent) => ({ id: e.id, title: e.title, place: e.place, date: day(e.t) });

export function windowStats(ds: Pick<Dataset, "events" | "insights">, from: number, to: number, events: GeoEvent[] = ds.events, bbox: [number, number, number, number] | null = null): WindowStats {
  const len = Math.max(1, to - from);
  const inWin = events.filter((e) => e.t >= from && e.t <= to).sort((a, b) => a.t - b.t);
  const prev = events.filter((e) => e.t >= from - len && e.t < from);

  const count = (list: GeoEvent[], key: (e: GeoEvent) => string | null) => {
    const m = new Map<string, number>();
    for (const e of list) {
      const k = key(e);
      if (k) m.set(k, (m.get(k) ?? 0) + 1);
    }
    return m;
  };
  const cats = count(inWin, (e) => e.category);
  const prevCats = count(prev, (e) => e.category);
  const byCategory = [...new Set([...cats.keys(), ...prevCats.keys()])]
    .map((name) => ({ name, count: cats.get(name) ?? 0, prev: prevCats.get(name) ?? 0 }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 12);

  const places = new Map<string, { count: number; sum: number; n: number }>();
  for (const e of inWin) {
    const p = places.get(e.place) ?? { count: 0, sum: 0, n: 0 };
    p.count++;
    if (e.value != null && Number.isFinite(e.value)) {
      p.sum += e.value;
      p.n++;
    }
    places.set(e.place, p);
  }
  const byPlace = [...places.entries()]
    .map(([name, p]) => ({ name, count: p.count, meanValue: p.n ? round(p.sum / p.n) : null }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const withVal = inWin.filter((e) => e.value != null && Number.isFinite(e.value));
  let values: WindowStats["values"] = null;
  if (withVal.length >= 3) {
    const units = count(withVal, (e) => e.unit);
    const unit = [...units.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    const same = unit ? withVal.filter((e) => e.unit === unit) : withVal;
    const prevVals = prev.filter((e) => e.value != null && Number.isFinite(e.value) && (!unit || e.unit === unit));
    const mean = (l: GeoEvent[]) => l.reduce((a, e) => a + (e.value as number), 0) / l.length;
    const sorted = [...same].sort((a, b) => (b.value as number) - (a.value as number));
    const pick = (e: GeoEvent) => ({ ...brief(e), value: e.value as number });
    values = {
      unit,
      mean: round(mean(same)),
      prevMean: prevVals.length ? round(mean(prevVals)) : null,
      positiveShare: round(same.filter((e) => (e.value as number) > 0).length / same.length),
      highest: sorted.slice(0, 5).map(pick),
      lowest: sorted.slice(-5).reverse().map(pick),
    };
  }

  const ents = new Map<string, number>();
  for (const e of inWin) for (const n of e.entities) ents.set(n, (ents.get(n) ?? 0) + 1);
  const entities = [...ents.entries()]
    .map(([name, count]) => ({ name, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // Findings that overlap the window and, when a region is given, touch it:
  // by their own box or by having an event inside the view.
  const inView = new Set(events.map((e) => e.id));
  const touches = (i: Insight) => {
    if (!bbox) return true;
    if (i.eventIds.some((id) => inView.has(id))) return true;
    if (i.bbox) return i.bbox[0] <= bbox[2] && i.bbox[2] >= bbox[0] && i.bbox[1] <= bbox[3] && i.bbox[3] >= bbox[1];
    return false;
  };
  const insights = (ds.insights ?? []).filter((i) => i.timeRange && i.timeRange[0] <= to && i.timeRange[1] >= from && touches(i)).slice(0, 8);

  return {
    from,
    to,
    count: inWin.length,
    prevCount: prev.length,
    total: events.length,
    byCategory,
    byPlace,
    values,
    entities,
    insights,
    first: inWin.length ? brief(inWin[0]) : null,
    last: inWin.length ? brief(inWin[inWin.length - 1]) : null,
  };
}

function round(n: number) {
  return Math.round(n * 100) / 100;
}

// A compact, model-facing rendering of the stats.
export function describeWindow(s: WindowStats): string {
  const lines: string[] = [];
  lines.push(`Window ${day(s.from)} to ${day(s.to)}: ${s.count} of ${s.total} events (previous window of equal length: ${s.prevCount}).`);
  if (s.byCategory.length) lines.push(`By category (count, previous window): ${s.byCategory.map((c) => `${c.name} ${c.count} (${c.prev})`).join("; ")}.`);
  if (s.byPlace.length) lines.push(`Most active places: ${s.byPlace.map((p) => `${p.name} ${p.count}${p.meanValue != null ? ` (mean ${p.meanValue})` : ""}`).join("; ")}.`);
  if (s.values) {
    const v = s.values;
    lines.push(`Values${v.unit ? ` (${v.unit})` : ""}: mean ${v.mean}${v.prevMean != null ? ` vs ${v.prevMean} in the previous window` : ""}; ${Math.round(v.positiveShare * 100)}% positive.`);
    lines.push(`Highest: ${v.highest.map((e) => `${e.title} [${e.id}] ${e.value} (${e.date})`).join("; ")}.`);
    lines.push(`Lowest: ${v.lowest.map((e) => `${e.title} [${e.id}] ${e.value} (${e.date})`).join("; ")}.`);
  }
  if (s.entities.length) lines.push(`Entities mentioned: ${s.entities.map((e) => `${e.name} (${e.count})`).join(", ")}.`);
  if (s.insights.length) lines.push(`Pattern-engine findings overlapping the window:\n${s.insights.map((i) => `- [${i.kind}] ${i.title}: ${i.detail}`).join("\n")}`);
  if (s.first && s.last) lines.push(`First event: ${s.first.title} at ${s.first.place} (${s.first.date}). Last: ${s.last.title} at ${s.last.place} (${s.last.date}).`);
  return lines.join("\n");
}

// ---------- What a narrative is written from ----------
// Table figures come in three kinds, told apart by unit and category:
// - amounts that add up (paid losses, claims, structures destroyed): totals
//   in the window, against the same length of time before it, by place;
// - hazard readings (hail size, wind speed): how many, and the largest;
// - levels (policies in force, rates, shares): series per place, with where
//   each stood when the window opened, where it ended, and its high and low.
// Plus the statements from reports dated inside the window.

const metricOf = (e: GeoEvent) =>
  `${e.category.replace(/\b(rising|falling|flat|first reading|up|down|unchanged)\b/gi, "").replace(/\s+/g, " ").trim()}${e.unit ? ` (${e.unit})` : ""}`;

type Point = { t: number; v: number; title: string };
export type Kind = "amount" | "reading" | "level";
export function kindOf(e: Pick<GeoEvent, "unit" | "category">): Kind {
  const u = `${e.unit ?? ""} ${e.category}`;
  if (/polic|in force|%|pct|percent|rate\b|ratio|index|share/i.test(u)) return "level";
  if (/usd|dollar|\$|claim|structure|home|building|unit|fatalit|death|injur|compan|acre/i.test(e.unit ?? "")) return "amount";
  return "reading";
}
export type Series = { place: string; metric: string; start: Point; end: Point; high: Point; low: Point; n: number };

export function windowSeries(events: GeoEvent[], from: number, to: number) {
  const groups = new Map<string, { place: string; metric: string; pts: Point[] }>();
  // Series come from tables only: figures read out of report prose mix
  // quarterly, year-to-date and single-deal numbers under one label.
  const tabular = (e: GeoEvent) => /\.(csv|xlsx?|tsv)$/i.test(e.sourceFile);
  for (const e of events) {
    if (e.value == null || !Number.isFinite(e.value) || !tabular(e) || kindOf(e) !== "level") continue;
    const metric = metricOf(e);
    const k = `${e.place}|${metric}`;
    const g = groups.get(k) ?? { place: e.place, metric, pts: [] };
    g.pts.push({ t: e.t, v: e.value, title: e.title });
    groups.set(k, g);
  }
  const series: Series[] = [];
  const singles: GeoEvent[] = [];
  for (const g of groups.values()) {
    if (g.pts.length < 3) continue;
    g.pts.sort((a, b) => a.t - b.t);
    const inWin = g.pts.filter((p) => p.t >= from && p.t <= to);
    if (!inWin.length) continue;
    const before = g.pts.filter((p) => p.t < from);
    const start = before.length ? before[before.length - 1] : inWin[0];
    const end = inWin[inWin.length - 1];
    const high = inWin.reduce((a, p) => (p.v > a.v ? p : a));
    const low = inWin.reduce((a, p) => (p.v < a.v ? p : a));
    series.push({ place: g.place, metric: g.metric, start, end, high, low, n: inWin.length });
  }
  const inSeries = new Set(series.map((s) => `${s.place}|${s.metric}`));
  for (const e of events) {
    if (e.t < from || e.t > to) continue;
    if (e.value != null && /\.(csv|xlsx?|tsv)$/i.test(e.sourceFile) && (kindOf(e) !== "level" || inSeries.has(`${e.place}|${metricOf(e)}`))) continue;
    singles.push(e);
  }
  return { series, statements: singles.sort((a, b) => a.t - b.t) };
}

const median = (xs: number[]) => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length % 2 ? s[s.length >> 1] : (s[s.length / 2 - 1] + s[s.length / 2]) / 2;
};
// Quarterly readings are dated to the first day of the quarter; name them as
// quarters. Other dates by month.
const when = (t: number) => {
  const d = new Date(t);
  const m = d.getUTCMonth();
  if (d.getUTCDate() === 1 && m % 3 === 0) return `${m / 3 + 1}Q ${d.getUTCFullYear()}`;
  return d.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
};
const r1 = (n: number) => (Math.abs(n) >= 1000 ? Math.round(n).toLocaleString("en-US") : String(Math.round(n * 10) / 10));

// The model-facing text: per metric, the spread across places and every
// place's start, end and range; then the report statements.
export function describeForNarrative(events: GeoEvent[], from: number, to: number, maxSeries = 60, maxStatements = 60): string {
  const { series, statements } = windowSeries(events, from, to);
  const out: string[] = [`Window: ${when(from)} to ${when(to)}.`];
  out.push(...describeTotals(events, from, to));
  const byMetric = new Map<string, Series[]>();
  for (const s of series) byMetric.set(s.metric, [...(byMetric.get(s.metric) ?? []), s]);
  const metrics = [...byMetric.entries()].sort((a, b) => b[1].length - a[1].length);
  let budget = maxSeries;
  for (const [metric, list] of metrics) {
    if (budget <= 0) break;
    const up = list.filter((s) => s.end.v > s.start.v).length,
      down = list.filter((s) => s.end.v < s.start.v).length;
    out.push(
      `\n## ${metric}: ${list.length} places. Median ${r1(median(list.map((s) => s.start.v)))} at the start, ${r1(median(list.map((s) => s.end.v)))} at the end; ${up} rose, ${down} fell, ${list.length - up - down} unchanged.`,
    );
    const ranked = [...list].sort((a, b) => Math.abs(b.end.v - b.start.v) - Math.abs(a.end.v - a.start.v)).slice(0, Math.max(4, Math.min(budget, 20)));
    budget -= ranked.length;
    for (const s of ranked) {
      const d = s.end.v - s.start.v;
      out.push(
        `- ${s.place}: ${r1(s.start.v)} (${when(s.start.t)}) to ${r1(s.end.v)} (${when(s.end.t)}), ${d >= 0 ? "+" : ""}${r1(d)}; high ${r1(s.high.v)} (${when(s.high.t)}), low ${r1(s.low.v)} (${when(s.low.t)}). Latest reading: ${s.end.title}`,
      );
    }
  }
  if (statements.length) {
    out.push(`\n## Statements from the reports dated in the window`);
    for (const e of statements.slice(-maxStatements)) out.push(`- ${when(e.t)}, ${e.place}: ${e.title}. ${e.summary}`.slice(0, 400));
  }
  if (out.length === 1) out.push("Nothing is dated inside this window in the area on the map.");
  return out.join("\n");
}

const money = (n: number, unit: string) =>
  /usd|dollar|\$/i.test(unit) ? `$${Math.abs(n) >= 1e9 ? `${r1(n / 1e9)} billion` : Math.abs(n) >= 1e6 ? `${r1(n / 1e6)} million` : r1(n)}` : `${r1(n)} ${unit}`.trim();

// Amounts and hazard readings from tables in the window: totals or counts,
// the same length of time before the window, the leading places, by year.
function describeTotals(events: GeoEvent[], from: number, to: number): string[] {
  const span = to - from;
  const groups = new Map<string, { kind: Kind; unit: string; inWin: GeoEvent[]; before: GeoEvent[] }>();
  for (const e of events) {
    if (e.value == null || !Number.isFinite(e.value) || !/\.(csv|xlsx?|tsv)$/i.test(e.sourceFile)) continue;
    const kind = kindOf(e);
    if (kind === "level") continue;
    const inWin = e.t >= from && e.t <= to,
      before = e.t >= from - span && e.t < from;
    if (!inWin && !before) continue;
    const k = metricOf(e);
    const g = groups.get(k) ?? { kind, unit: e.unit ?? "", inWin: [], before: [] };
    (inWin ? g.inWin : g.before).push(e);
    groups.set(k, g);
  }
  const out: string[] = [];
  const sum = (xs: GeoEvent[]) => xs.reduce((a, e) => a + (e.value ?? 0), 0);
  const ranked = [...groups.entries()]
    .filter(([, g]) => g.inWin.length)
    .sort((a, b) => b[1].inWin.length - a[1].inWin.length)
    .slice(0, 8);
  for (const [metric, g] of ranked) {
    const byPlace = new Map<string, GeoEvent[]>();
    for (const e of g.inWin) byPlace.set(e.place, [...(byPlace.get(e.place) ?? []), e]);
    const years = new Map<number, GeoEvent[]>();
    for (const e of g.inWin) {
      const y = new Date(e.t).getUTCFullYear();
      years.set(y, [...(years.get(y) ?? []), e]);
    }
    const prior = g.before.length
      ? `; the same length of time before the window: ${g.kind === "amount" ? money(sum(g.before), g.unit) : `${g.before.length} readings`}`
      : "; nothing in the same length of time before the window";
    if (g.kind === "amount") {
      out.push(`\n## ${metric}: ${money(sum(g.inWin), g.unit)} in the window across ${byPlace.size} places, from ${g.inWin.length} table rows${prior}.`);
      for (const [place, xs] of [...byPlace].sort((a, b) => sum(b[1]) - sum(a[1])).slice(0, 10)) {
        const top = xs.reduce((a, e) => ((e.value ?? 0) > (a.value ?? 0) ? e : a));
        out.push(`- ${place}: ${money(sum(xs), g.unit)}; largest ${money(top.value ?? 0, g.unit)} (${when(top.t)}): ${top.title}`);
      }
      if (years.size > 1 && years.size <= 15)
        out.push(`By year: ${[...years].sort((a, b) => a[0] - b[0]).map(([y, xs]) => `${y} ${money(sum(xs), g.unit)}`).join("; ")}.`);
    } else {
      out.push(`\n## ${metric}: ${g.inWin.length} readings in the window in ${byPlace.size} places${prior}.`);
      for (const [place, xs] of [...byPlace].sort((a, b) => b[1].length - a[1].length).slice(0, 8))
        out.push(`- ${place}: ${xs.length} readings, largest ${r1(Math.max(...xs.map((e) => e.value ?? 0)))} ${g.unit}`.trim());
      for (const e of [...g.inWin].sort((a, b) => (b.value ?? 0) - (a.value ?? 0)).slice(0, 5))
        out.push(`- Largest: ${r1(e.value ?? 0)} ${g.unit}, ${e.place}, ${when(e.t)}`);
      if (years.size > 1 && years.size <= 15) out.push(`By year: ${[...years].sort((a, b) => a[0] - b[0]).map(([y, xs]) => `${y} ${xs.length}`).join("; ")}.`);
    }
  }
  return out;
}
