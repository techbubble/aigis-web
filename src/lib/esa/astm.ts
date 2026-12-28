import type { Polygon } from "geojson";
import type { GeoEvent, RecClass, TargetParcel } from "../types";

export const REC_CLASSES: RecClass[] = ["REC", "HREC", "CREC", "de_minimis", "not_a_rec", "unreviewed"];

export const REC_CLASS_LABEL: Record<RecClass, string> = {
  REC: "REC",
  HREC: "HREC",
  CREC: "CREC",
  de_minimis: "De minimis",
  not_a_rec: "Not a REC",
  unreviewed: "Unreviewed",
};

// Plain-English hover text for the industry class names above.
export const REC_CLASS_HINT: Record<RecClass, string> = {
  REC: "REC: a current environmental risk on or near the property",
  HREC: "HREC: a past environmental risk that was closed",
  CREC: "CREC: leftover contamination that remains under a control",
  de_minimis: "De minimis: a minor issue that is not treated as a site risk",
  not_a_rec: "Not a REC: reviewed and not treated as an environmental risk",
  unreviewed: "Unreviewed: not yet classified",
};

// ASTM E1527-21 approximate minimum search distances, in miles.
export const ASTM_RINGS = [
  { id: "subject", label: "Subject / adjoining", miles: 0.05, color: "#1769ff" },
  { id: "half", label: "0.5 mile", miles: 0.5, color: "#d97706" },
  { id: "one", label: "1.0 mile", miles: 1.0, color: "#b45309" },
] as const;

export type AstmRingId = (typeof ASTM_RINGS)[number]["id"];

// Standard regulatory databases named in E1527-21 records review, plus historical sources.
export const ASTM_DATABASES = [
  { id: "npl", label: "NPL", miles: 1.0 },
  { id: "delisted_npl", label: "Delisted NPL", miles: 0.5 },
  { id: "cercla", label: "CERCLA / SEMS", miles: 0.5 },
  { id: "cercla_nfrap", label: "CERCLA NFRAP", miles: 0.5 },
  { id: "rcra_corracts", label: "RCRA CORRACTS", miles: 1.0 },
  { id: "rcra_tsd", label: "RCRA TSD", miles: 0.5 },
  { id: "rcra_generators", label: "RCRA generators", miles: 0.05 },
  { id: "lust", label: "LUST", miles: 0.5 },
  { id: "ust", label: "UST", miles: 0.05 },
  { id: "institutional_controls", label: "Institutional controls", miles: 0.05 },
  { id: "engineering_controls", label: "Engineering controls", miles: 0.05 },
  { id: "erns", label: "ERNS", miles: 0.05 },
  { id: "state_sites", label: "State hazardous waste", miles: 1.0 },
  { id: "state_landfill", label: "State landfill / SWF", miles: 0.5 },
  { id: "spills", label: "Spills", miles: 0.05 },
  { id: "brownfields", label: "Brownfields", miles: 0.5 },
  { id: "vcp", label: "VCP", miles: 0.5 },
  { id: "dry_cleaners", label: "Dry cleaners", miles: 0.25 },
  { id: "sanborn", label: "Sanborn", miles: 0.05 },
  { id: "city_directory", label: "City directory", miles: 0.05 },
  { id: "aerial", label: "Aerial photographs", miles: 0.05 },
  { id: "topo", label: "Topographic maps", miles: 0.05 },
  { id: "other", label: "Other", miles: 1.0 },
] as const;

export type AstmDatabaseId = (typeof ASTM_DATABASES)[number]["id"];

const EARTH_MI = 3958.7613;

export function haversineMiles(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_MI * Math.asin(Math.min(1, Math.sqrt(s)));
}

const DIRS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

export function bearingDirection(from: { lat: number; lng: number }, to: { lat: number; lng: number }): string {
  const toRad = (d: number) => (d * Math.PI) / 180;
  const y = Math.sin(toRad(to.lng - from.lng)) * Math.cos(toRad(to.lat));
  const x =
    Math.cos(toRad(from.lat)) * Math.sin(toRad(to.lat)) -
    Math.sin(toRad(from.lat)) * Math.cos(toRad(to.lat)) * Math.cos(toRad(to.lng - from.lng));
  const deg = ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
  return DIRS[Math.round(deg / 45) % 8];
}

export function recClassOf(e: GeoEvent): RecClass {
  if (e.recClass && REC_CLASSES.includes(e.recClass)) return e.recClass;
  if (e.finding && REC_CLASSES.includes(e.finding)) return e.finding;
  const c = e.category.toLowerCase().replace(/[\s-]+/g, "_");
  if (c === "rec" || c === "recs") return "REC";
  if (c === "hrec" || c === "hrecs") return "HREC";
  if (c === "crec" || c === "crecs") return "CREC";
  if (c === "de_minimis" || c === "deminimis") return "de_minimis";
  if (c === "not_a_rec" || c === "not_rec") return "not_a_rec";
  return "unreviewed";
}

export function databaseOf(e: GeoEvent): string {
  if (e.database?.trim()) return normalizeDatabase(e.database);
  return normalizeDatabase(e.category);
}

export function normalizeDatabase(raw: string): string {
  const s = raw.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "");
  const aliases: Record<string, string> = {
    lust: "lust",
    leaking_ust: "lust",
    leaking_underground_storage_tank: "lust",
    ust: "ust",
    underground_storage_tank: "ust",
    spill: "spills",
    spills: "spills",
    dry_cleaner: "dry_cleaners",
    dry_cleaners: "dry_cleaners",
    drycleaner: "dry_cleaners",
    sanborn: "sanborn",
    sanborn_map: "sanborn",
    city_directory: "city_directory",
    city_directories: "city_directory",
    npl: "npl",
    cercla: "cercla",
    sems: "cercla",
    corracts: "rcra_corracts",
    rcra_corracts: "rcra_corracts",
    rcra: "rcra_generators",
    brownfield: "brownfields",
    brownfields: "brownfields",
    vcp: "vcp",
    erns: "erns",
    aerial: "aerial",
    aerials: "aerial",
    topo: "topo",
    topographic: "topo",
  };
  if (aliases[s]) return aliases[s];
  const known = ASTM_DATABASES.find((d) => d.id === s || d.label.toLowerCase() === raw.toLowerCase());
  return known?.id ?? (s || "other");
}

export function databaseLabel(id: string): string {
  return ASTM_DATABASES.find((d) => d.id === id)?.label ?? id.replace(/_/g, " ");
}

export function searchMilesFor(database: string): number {
  return ASTM_DATABASES.find((d) => d.id === database)?.miles ?? 1.0;
}

export function distanceFromParcel(e: GeoEvent, parcel: TargetParcel | null | undefined): { miles: number; direction: string } | null {
  const stated = e.distanceMiles ?? e.distanceMi;
  if (!parcel) {
    if (stated != null && e.direction) return { miles: stated, direction: e.direction };
    return stated != null ? { miles: stated, direction: e.direction?.trim() || "" } : null;
  }
  const miles = stated ?? haversineMiles(parcel, e);
  const direction = e.direction?.trim() || bearingDirection(parcel, e);
  return { miles, direction };
}

export function isUndated(e: GeoEvent): boolean {
  if (e.undated) return true;
  if (e.datePrecision === "unknown") return true;
  if (!Number.isFinite(e.t) || e.t === 0) return true;
  if (!e.start || !e.start.trim()) return true;
  return false;
}

export function isYearOnly(e: GeoEvent): boolean {
  if (e.yearOnly) return true;
  if (e.datePrecision === "year") return true;
  return /^\d{4}$/.test(e.start?.trim() ?? "") || /^\d{4}-01-01/.test(e.start ?? "");
}

export function formatEventDate(e: GeoEvent): string {
  if (isUndated(e)) return "Undated";
  if (isYearOnly(e)) return String(new Date(e.t).getUTCFullYear() || e.start.slice(0, 4));
  const d = new Date(e.t);
  if (Number.isNaN(d.getTime())) return e.start || "Undated";
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });
}

// GeoJSON polygon approximating a circle of `miles` around a point.
export function circlePolygon(center: { lat: number; lng: number }, miles: number, steps = 64): Polygon {
  const coords: [number, number][] = [];
  const latR = miles / 69.172;
  const lngR = miles / (69.172 * Math.max(0.2, Math.cos((center.lat * Math.PI) / 180)));
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * 2 * Math.PI;
    coords.push([center.lng + lngR * Math.cos(a), center.lat + latR * Math.sin(a)]);
  }
  return { type: "Polygon", coordinates: [coords] };
}

export function parcelFromDataset(ds: { targetParcel?: TargetParcel; events: GeoEvent[]; summary: { bbox: [number, number, number, number] | null } }): TargetParcel | null {
  if (ds.targetParcel && Number.isFinite(ds.targetParcel.lat) && Number.isFinite(ds.targetParcel.lng)) return ds.targetParcel;
  const bb = ds.summary.bbox;
  if (bb) return { lat: (bb[1] + bb[3]) / 2, lng: (bb[0] + bb[2]) / 2 };
  if (ds.events[0]) return { lat: ds.events[0].lat, lng: ds.events[0].lng };
  return null;
}
