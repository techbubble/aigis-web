import type { Feature, FeatureCollection, Point, Polygon } from "geojson";
import {
  ASTM_DATABASES,
  ASTM_RINGS,
  circlePolygon,
  databaseLabel,
  databaseOf,
  distanceFromParcel,
  recClassOf,
  type AstmRingId,
} from "@/lib/esa/astm";
import { PALETTE } from "@/lib/palette";
import type { Dataset, GeoEvent, RecClass, TargetParcel } from "@/lib/types";

export const DEFAULT_RING_VISIBILITY: Record<AstmRingId, boolean> = {
  subject: true,
  half: true,
  one: true,
};

const DATABASE_COLOR: Record<string, string> = {
  npl: "#b91c1c",
  delisted_npl: "#dc2626",
  cercla: "#ea580c",
  cercla_nfrap: "#f97316",
  rcra_corracts: "#c2410c",
  rcra_tsd: "#d97706",
  rcra_generators: "#ca8a04",
  lust: "#b45309",
  ust: "#a16207",
  institutional_controls: "#7c3aed",
  engineering_controls: "#6d28d9",
  erns: "#db2777",
  state_sites: "#9f1239",
  state_landfill: "#854d0e",
  spills: "#e11d48",
  brownfields: "#0f766e",
  vcp: "#0d9488",
  dry_cleaners: "#7c3aed",
  sanborn: "#1769ff",
  city_directory: "#2563eb",
  aerial: "#0284c7",
  topo: "#0369a1",
  other: "#64748b",
};

export function databaseColor(id: string): string {
  if (DATABASE_COLOR[id]) return DATABASE_COLOR[id];
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return PALETTE[h % PALETTE.length];
}

export function isEsaDataset(ds: Pick<Dataset, "targetParcel" | "events">): boolean {
  if (ds.targetParcel && Number.isFinite(ds.targetParcel.lat) && Number.isFinite(ds.targetParcel.lng)) return true;
  return ds.events.some(
    (e) =>
      e.recClass != null ||
      e.finding != null ||
      (e.database != null && e.database.trim() !== "") ||
      e.undated === true ||
      e.yearOnly === true ||
      e.datePrecision != null ||
      e.distanceMiles != null ||
      e.distanceMi != null,
  );
}

export function ringBbox(parcel: TargetParcel, miles = 1): [number, number, number, number] {
  const poly = circlePolygon(parcel, miles);
  let w = Infinity,
    s = Infinity,
    e = -Infinity,
    n = -Infinity;
  for (const [lng, lat] of poly.coordinates[0]) {
    if (lng < w) w = lng;
    if (lng > e) e = lng;
    if (lat < s) s = lat;
    if (lat > n) n = lat;
  }
  return [w, s, e, n];
}

export function ringsGeoJSON(parcel: TargetParcel, visible: Record<AstmRingId, boolean> = DEFAULT_RING_VISIBILITY): FeatureCollection<Polygon> {
  return {
    type: "FeatureCollection",
    features: ASTM_RINGS.filter((r) => visible[r.id]).map((r) => ({
      type: "Feature",
      properties: { id: r.id, label: r.label, color: r.color, miles: r.miles },
      geometry: circlePolygon(parcel, r.miles),
    })),
  };
}

export function ringLabelsGeoJSON(parcel: TargetParcel, visible: Record<AstmRingId, boolean> = DEFAULT_RING_VISIBILITY): FeatureCollection<Point> {
  return {
    type: "FeatureCollection",
    features: ASTM_RINGS.filter((r) => visible[r.id]).map((r) => {
      const lat = parcel.lat + r.miles / 69.172;
      return {
        type: "Feature" as const,
        properties: { id: r.id, label: r.label, color: r.color },
        geometry: { type: "Point" as const, coordinates: [parcel.lng, lat] },
      };
    }),
  };
}

export function parcelGeoJSON(parcel: TargetParcel): FeatureCollection<Point> {
  const feature: Feature<Point> = {
    type: "Feature",
    properties: {
      label: parcel.address?.trim() || parcel.parcelId?.trim() || "Target parcel",
    },
    geometry: { type: "Point", coordinates: [parcel.lng, parcel.lat] },
  };
  return { type: "FeatureCollection", features: [feature] };
}

export type HitPaint = {
  database: string;
  databaseLabel: string;
  recClass: RecClass;
  color: string;
  miles: number | null;
  direction: string | null;
  hitLabel: string;
};

export function hitPaint(e: GeoEvent, parcel: TargetParcel | null | undefined): HitPaint {
  const database = databaseOf(e);
  const rec = recClassOf(e);
  const dist = distanceFromParcel(e, parcel);
  const miles = dist ? dist.miles : null;
  const direction = dist ? dist.direction : null;
  const distBit = miles != null && direction ? `${formatMiles(miles)} ${direction}` : null;
  return {
    database,
    databaseLabel: databaseLabel(database),
    recClass: rec,
    color: databaseColor(database),
    miles,
    direction,
    hitLabel: distBit ? `${databaseLabel(database)} · ${distBit}` : databaseLabel(database),
  };
}

export function formatMiles(miles: number): string {
  if (!Number.isFinite(miles)) return "";
  if (miles < 0.1) return `${miles.toFixed(3)} mi`;
  return `${miles.toFixed(2)} mi`;
}

export function parcelCaption(parcel: TargetParcel, stored: boolean): string {
  const bits: string[] = [];
  if (parcel.address?.trim()) bits.push(parcel.address.trim());
  if (parcel.parcelId?.trim()) bits.push(`Parcel ${parcel.parcelId.trim()}`);
  if (!bits.length) bits.push(`${parcel.lat.toFixed(5)}, ${parcel.lng.toFixed(5)}`);
  return stored ? bits.join(" · ") : `${bits.join(" · ")} (estimated)`;
}

export function databasesIn(events: GeoEvent[]): { id: string; label: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const e of events) {
    const id = databaseOf(e);
    counts.set(id, (counts.get(id) ?? 0) + 1);
  }
  const known = ASTM_DATABASES.filter((d) => counts.has(d.id)).map((d) => ({ id: d.id, label: d.label, count: counts.get(d.id) ?? 0 }));
  const extra = [...counts.keys()]
    .filter((id) => !ASTM_DATABASES.some((d) => d.id === id))
    .sort()
    .map((id) => ({ id, label: databaseLabel(id), count: counts.get(id) ?? 0 }));
  return [...known, ...extra];
}
