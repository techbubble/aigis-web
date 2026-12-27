import type { Dataset, GeoEvent, RecClass } from "@/lib/types";
import { periodBounds, periodNext, periodStart, type Period } from "@/lib/period";
import { databaseOf, isUndated, recClassOf } from "@/lib/esa/astm";

// The window a story opens on: one period around `t`, grown a period at a
// time on alternating sides until it holds at least `min` events (or every
// event, for small stories), so the first frame is wide enough to read.
export const OPENING_EVENTS = 20;

// The window a story opens on: the middle half of its range, never under a
// month wide. If that holds no events it grows a month at a time on
// alternating sides until it does.
const MONTH = 30.4375 * 86400000;
export function halfWindow(range: [number, number], events: { t: number }[] = []): [number, number] {
  // With enough events, open on the latter half of where the story's events
  // actually are: a handful of old facts quoted from a report must not drag
  // the window back decades, and the half before it is there to compare with.
  if (events.length >= 40) {
    const ts = events.map((e) => e.t).sort((a, b) => a - b);
    // Forecasts quoted from reports sit in the future; the window ends at the
    // latest event that has happened.
    const past = ts.filter((t) => t <= Date.now());
    const lo = ts[Math.floor(ts.length * 0.05)],
      hi = past.length ? past[past.length - 1] : ts[ts.length - 1];
    if (hi - lo > 2 * MONTH) return [lo + (hi - lo) / 2, Math.min(range[1], hi + MONTH / 30)];
  }
  const span = Math.max(1, range[1] - range[0]);
  const w = Math.max(span / 2, MONTH);
  const mid = range[0] + span / 2;
  let from = mid - w / 2;
  let to = mid + w / 2;
  const count = () => events.reduce((n, e) => n + (e.t >= from && e.t <= to ? 1 : 0), 0);
  let side = 0;
  while (events.length && count() === 0 && (from > range[0] || to < range[1])) {
    if (side++ % 2 === 0 ? to < range[1] : from <= range[0]) to += MONTH;
    else from -= MONTH;
  }
  return [from, to];
}
export function openingWindow(events: { t: number }[], t: number, p: Period, min = OPENING_EVENTS): [number, number] {
  let [from, to] = periodBounds(t, p);
  const need = Math.min(min, events.length);
  const count = () => events.reduce((n, e) => n + (e.t >= from && e.t < to ? 1 : 0), 0);
  const tMin = events.reduce((m, e) => Math.min(m, e.t), Infinity);
  const tMax = events.reduce((m, e) => Math.max(m, e.t), -Infinity);
  let side = 0;
  while (count() < need && (from > tMin || to <= tMax)) {
    if (side++ % 2 === 0 ? to <= tMax : from <= tMin) to = periodNext(to, p);
    else from = periodStart(from - 1, p);
  }
  return [from, to];
}


export type Filter = {
  timeRange: [number, number] | null;
  categories: string[] | null;
  placeContains: string | null;
  eventIds: string[] | null;
  recClasses?: RecClass[] | string[] | null;
  databases?: string[] | null;
};

export const EMPTY_FILTER: Filter = { timeRange: null, categories: null, placeContains: null, eventIds: null, recClasses: null, databases: null };

export function applyFilter(ds: Dataset, f: Filter): GeoEvent[] {
  const pc = f.placeContains?.toLowerCase() ?? null;
  const cats = f.categories ? new Set(f.categories.map((c) => c.toLowerCase())) : null;
  const recs = f.recClasses?.length ? new Set(f.recClasses) : null;
  const dbs = f.databases?.length ? new Set(f.databases.map((d) => d.toLowerCase())) : null;
  return ds.events.filter((e) => {
    if (f.timeRange && !isUndated(e) && (e.t < f.timeRange[0] || e.t > f.timeRange[1])) return false;
    if (cats && !cats.has(e.category)) return false;
    if (pc && !e.place.toLowerCase().includes(pc)) return false;
    if (recs && !recs.has(recClassOf(e))) return false;
    if (dbs && !dbs.has(databaseOf(e))) return false;
    return true;
  });
}

export function datedEvents<T extends GeoEvent>(events: T[]): T[] {
  return events.filter((e) => !isUndated(e) && Number.isFinite(e.t));
}

// Events inside a map viewport. A box that crosses the antimeridian has
// west > east; a box wider than the world holds everything.
export function inBounds<T extends { lat: number; lng: number }>(list: T[], bb: [number, number, number, number] | null): T[] {
  if (!bb) return list;
  const [w, s, e, n] = bb;
  if (e - w >= 360) return list.filter((p) => p.lat >= s && p.lat <= n);
  const wrap = (x: number) => ((((x + 180) % 360) + 360) % 360) - 180;
  const W = wrap(w), E = wrap(e);
  return list.filter((p) => {
    if (p.lat < s || p.lat > n) return false;
    const x = wrap(p.lng);
    return W <= E ? x >= W && x <= E : x >= W || x <= E;
  });
}

export function rangeOf(ds: Dataset, f: Filter): [number, number] {
  if (f.timeRange) return f.timeRange;
  const dated = datedEvents(ds.events);
  if (dated.length) {
    let a = Infinity,
      b = -Infinity;
    for (const e of dated) {
      if (e.t < a) a = e.t;
      const end = e.tEnd != null && Number.isFinite(e.tEnd) ? e.tEnd : e.t;
      if (end > b) b = end;
    }
    if (Number.isFinite(a) && Number.isFinite(b)) return a === b ? [a - 43200000, b + 43200000] : [a, b];
  }
  const a = ds.summary.tMin ?? 0;
  const b = ds.summary.tMax ?? a + 1;
  if (!Number.isFinite(a) || !Number.isFinite(b)) return [0, 1];
  return a === b ? [a - 43200000, b + 43200000] : [a, b];
}

// Tightest box around the points. Longitude is treated cyclically: the box
// starts after the largest empty gap, so points on both sides of the Pacific
// produce a box that crosses the antimeridian (east may exceed 180) instead
// of one that wraps the whole world.
export function bboxOf(list: { lat: number; lng: number }[]): [number, number, number, number] | null {
  if (!list.length) return null;
  let b = 90,
    d = -90;
  for (const e of list) {
    if (e.lat < b) b = e.lat;
    if (e.lat > d) d = e.lat;
  }
  const lngs = [...new Set(list.map((e) => ((((e.lng + 180) % 360) + 360) % 360) - 180))].sort((x, y) => x - y);
  let a = lngs[0],
    c = lngs[lngs.length - 1];
  if (lngs.length > 1) {
    let gapStart = lngs.length - 1,
      gap = lngs[0] + 360 - lngs[lngs.length - 1];
    for (let i = 0; i < lngs.length - 1; i++) {
      const g = lngs[i + 1] - lngs[i];
      if (g > gap) {
        gap = g;
        gapStart = i;
      }
    }
    if (gapStart !== lngs.length - 1) {
      a = lngs[gapStart + 1];
      c = lngs[gapStart] + 360;
    }
  }
  if (c - a < 0.02) {
    a -= 0.05;
    c += 0.05;
  }
  if (d - b < 0.02) {
    b -= 0.05;
    d += 0.05;
  }
  return [a, b, c, d];
}

// Where most of a story happens: the bounding box of its core, leaving out
// the few events geocoded far from the rest (a statewide figure placed at
// the middle of California, a national one at the middle of the country),
// which would otherwise pull the opening view out to a state or the world.
// Falls back to everything when there is no clear core.
export function coreBbox(list: { lat: number; lng: number }[]): [number, number, number, number] | null {
  if (list.length < 8) return bboxOf(list);
  const med = (xs: number[]) => {
    const s = [...xs].sort((a, b) => a - b);
    return s[s.length >> 1];
  };
  const lat0 = med(list.map((e) => e.lat)),
    lng0 = med(list.map((e) => e.lng));
  const k = Math.cos((lat0 * Math.PI) / 180);
  const dist = (e: { lat: number; lng: number }) => Math.hypot((e.lng - lng0) * k, e.lat - lat0);
  const ds = list.map(dist).sort((a, b) => a - b);
  const limit = Math.max(ds[Math.floor(ds.length * 0.8)] * 3, 0.02);
  const core = list.filter((e) => dist(e) <= limit);
  return core.length >= list.length * 0.85 ? bboxOf(core) : bboxOf(list);
}
