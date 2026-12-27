import type { DatePrecision, Finding, GeoEvent, OrphanSite, RecClass, SourceFile } from "../types";
import { DATE_PRECISIONS, FINDINGS } from "../types";

const REC_CLASSES: RecClass[] = ["REC", "HREC", "CREC", "de_minimis", "not_a_rec", "unreviewed"];

export function asRecClass(value: unknown): RecClass | undefined {
  if (typeof value !== "string") return undefined;
  const raw = value.trim();
  if (REC_CLASSES.includes(raw as RecClass)) return raw as RecClass;
  const key = raw.toLowerCase().replace(/[\s-]+/g, "_");
  if (key === "rec" || key === "recs") return "REC";
  if (key === "hrec" || key === "hrecs") return "HREC";
  if (key === "crec" || key === "crecs") return "CREC";
  if (key === "de_minimis" || key === "deminimis") return "de_minimis";
  if (key === "not_a_rec" || key === "not_rec") return "not_a_rec";
  if (key === "unreviewed") return "unreviewed";
  return undefined;
}

export function asDatePrecision(value: unknown): DatePrecision | undefined {
  return typeof value === "string" && (DATE_PRECISIONS as readonly string[]).includes(value) ? (value as DatePrecision) : undefined;
}

export function asFinding(value: unknown): Finding | undefined {
  const rec = asRecClass(value);
  return rec && (FINDINGS as readonly string[]).includes(rec) ? rec : undefined;
}

// Canonical ESA fields. Older ingest wrote `finding` / `distanceMi`; the map
// and briefing read `recClass` / `distanceMiles`. Always persist both.
export function normalizeEsaEvent<T extends Partial<GeoEvent>>(event: T): T & Partial<GeoEvent> {
  const recClass = asRecClass(event.recClass) ?? asRecClass(event.finding) ?? asRecClass(event.category);
  const finding = asFinding(event.finding) ?? recClass;
  const distanceMiles =
    typeof event.distanceMiles === "number" && Number.isFinite(event.distanceMiles)
      ? event.distanceMiles
      : typeof event.distanceMi === "number" && Number.isFinite(event.distanceMi)
        ? event.distanceMi
        : undefined;
  const datePrecision = asDatePrecision(event.datePrecision);
  const yearOnly = event.yearOnly === true || datePrecision === "year" || /^\d{4}$/.test(event.start?.trim() ?? "") || /^\d{4}-01-01/.test(event.start ?? "");
  const undated = event.undated === true || datePrecision === "unknown" || event.t === 0 || !event.start?.trim();
  return {
    ...event,
    ...(recClass ? { recClass, finding: finding ?? recClass } : {}),
    ...(distanceMiles != null ? { distanceMiles, distanceMi: distanceMiles } : {}),
    ...(datePrecision ? { datePrecision } : undated ? { datePrecision: "unknown" as const } : yearOnly ? { datePrecision: "year" as const } : {}),
    undated,
    yearOnly: undated ? false : yearOnly,
    page: event.page ?? null,
    table: event.table ?? null,
    section: event.section ?? null,
  };
}

export function normalizeEsaEvents(events: GeoEvent[]): GeoEvent[] {
  return events.map((e) => normalizeEsaEvent(e) as GeoEvent);
}

export function normalizeSource(source: SourceFile): SourceFile {
  return {
    ...source,
    fileStored: source.fileStored ?? Boolean(source.storageKey),
  };
}

export function orphanFromEvent(event: Partial<GeoEvent> & { title: string; sourceFile: string; sourceQuote: string; place: string }, id: string): OrphanSite {
  const n = normalizeEsaEvent(event);
  return {
    id,
    title: event.title,
    summary: event.summary ?? "",
    place: event.place,
    sourceFile: event.sourceFile,
    sourceQuote: event.sourceQuote,
    docId: event.docId,
    page: n.page ?? null,
    table: n.table ?? null,
    section: n.section ?? null,
    database: event.database,
    recClass: n.recClass,
    datePrecision: n.datePrecision,
    start: event.start ?? null,
  };
}
