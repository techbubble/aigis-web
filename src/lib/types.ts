import { z } from "zod";

export const PlaceType = z.enum([
  "address",
  "city",
  "region",
  "country",
  "landmark",
  "coordinates",
  "other",
]);

// What the extraction model returns per event. Flat, all fields required
// (nullable where unknown) to satisfy strict JSON-schema subsets.
export const ExtractedEventSchema = z.object({
  title: z.string().describe("Short headline for the event, under 12 words"),
  summary: z.string().describe("One or two sentence summary"),
  place: z
    .string()
    .describe(
      "Most specific place name as written in the source, with disambiguating context (e.g. 'Springfield, Illinois, USA')",
    ),
  placeType: PlaceType,
  lat: z.number().nullable().describe("Latitude if known or confidently inferable, else null"),
  lng: z.number().nullable().describe("Longitude if known or confidently inferable, else null"),
  start: z
    .string()
    .nullable()
    .describe("ISO-8601 date or datetime when the event started or occurred, else null"),
  end: z.string().nullable().describe("ISO-8601 end date if the event spans time, else null"),
  category: z.string().describe("Short lowercase category label, e.g. 'outbreak', 'shipment', 'protest'"),
  value: z.number().nullable().describe("Primary numeric magnitude if any (count, amount, magnitude)"),
  unit: z.string().nullable().describe("Unit for value, e.g. 'cases', 'USD', 'Mw'"),
  entities: z.array(z.string()).describe("Named people, organizations or products involved"),
  confidence: z.number().describe("0 to 1 confidence that this is a real, correctly located, correctly dated event"),
  sourceQuote: z.string().describe("Verbatim short excerpt from the source supporting this event"),
  // ESA citation and classification. Optional so older extractors and photos stay valid.
  page: z.number().nullable().optional().describe("1-based page number in the source PDF, else null"),
  table: z.string().nullable().optional().describe("Table title or number this fact was read from, else null"),
  section: z.string().nullable().optional().describe("Section header this fact sits under, else null"),
  database: z
    .string()
    .nullable()
    .optional()
    .describe("ESA database or packet section, e.g. LUST, spills, dry_cleaner, sanborn, city_directory"),
  distanceMi: z.number().nullable().optional().describe("Distance from the subject property in miles, else null"),
  direction: z.string().nullable().optional().describe("Direction from the subject property, e.g. NNE, else null"),
  finding: z
    .enum(["REC", "HREC", "CREC", "de_minimis", "not_a_rec", "unreviewed"])
    .nullable()
    .optional()
    .describe("ASTM E1527-21 finding classification, or unreviewed"),
  datePrecision: z
    .enum(["exact", "month", "year", "unknown"])
    .nullable()
    .optional()
    .describe("How precisely the event date is known"),
});
export type ExtractedEvent = z.infer<typeof ExtractedEventSchema>;

export const FINDINGS = ["REC", "HREC", "CREC", "de_minimis", "not_a_rec", "unreviewed"] as const;
export type Finding = (typeof FINDINGS)[number];

export const DATE_PRECISIONS = ["exact", "month", "year", "unknown"] as const;
export type DatePrecision = (typeof DATE_PRECISIONS)[number];

export const DOC_VENDORS = ["edr", "eris", "phase1", "phase2", "boring", "groundwater", "other"] as const;
export type DocVendor = (typeof DOC_VENDORS)[number];

export const ExtractionResultSchema = z.object({
  events: z.array(ExtractedEventSchema),
  notes: z.string().describe("Anything notable about the source: ambiguity, missing dates, document type"),
});
export type ExtractionResult = z.infer<typeof ExtractionResultSchema>;

// Column mapping for tabular sources (CSV/XLSX). The model maps headers once;
// rows are converted deterministically.
export const TableMappingSchema = z.object({
  isGeospatial: z.boolean().describe("True if rows plausibly describe located, dated things"),
  titleColumn: z.string().nullable(),
  summaryColumns: z.array(z.string()).describe("Columns to concatenate into the summary"),
  placeColumns: z
    .array(z.string())
    .describe("Columns that together name a place, most specific first (e.g. city, state, country)"),
  latColumn: z.string().nullable(),
  lngColumn: z.string().nullable(),
  startColumn: z.string().nullable(),
  endColumn: z.string().nullable(),
  categoryColumn: z.string().nullable(),
  valueColumn: z.string().nullable(),
  unit: z.string().nullable(),
  dateFormatHint: z.string().nullable().describe("e.g. 'MM/DD/YYYY', 'unix seconds', 'ISO'"),
  rationale: z.string(),
});
export type TableMapping = z.infer<typeof TableMappingSchema>;

export type GeoEvent = {
  id: string;
  title: string;
  summary: string;
  place: string;
  placeType: z.infer<typeof PlaceType>;
  lat: number;
  lng: number;
  start: string; // ISO
  end: string | null;
  t: number; // epoch ms of start
  tEnd: number | null;
  category: string;
  value: number | null;
  unit: string | null;
  entities: string[];
  confidence: number;
  sourceQuote: string;
  sourceFile: string;
  geocoder: "source" | "model" | "photon" | "nominatim" | "exif";
  // Present when the event was derived from a photo.
  media?: EventMedia;
  // ESA citation and classification (ASTM E1527-21). All optional.
  docId?: string;
  page?: number | null;
  table?: string | null;
  section?: string | null;
  database?: string;
  distanceMi?: number;
  distanceMiles?: number | null;
  direction?: string | null;
  finding?: Finding;
  recClass?: RecClass;
  datePrecision?: DatePrecision;
  undated?: boolean;
  yearOnly?: boolean;
  orphan?: boolean;
};

// ASTM orphan / unmapped listing: kept even when the packet has no coordinates.
export type OrphanSite = {
  id: string;
  title: string;
  summary: string;
  place: string;
  sourceFile: string;
  sourceQuote: string;
  docId?: string;
  page?: number | null;
  table?: string | null;
  section?: string | null;
  database?: string;
  recClass?: RecClass;
  datePrecision?: DatePrecision;
  start?: string | null;
};

// ASTM E1527-21 finding class. unreviewed is the default until a professional classifies the hit.
export type RecClass = "REC" | "HREC" | "CREC" | "de_minimis" | "not_a_rec" | "unreviewed";

// The parcel a Phase I ESA is written about. The map centers on it and ASTM rings are drawn from it.
export type TargetParcel = {
  address?: string;
  parcelId?: string;
  lat: number;
  lng: number;
};

export type EventMedia = {
  thumb: string;
  full: string;
  w: number;
  h: number;
  // Where the image came from when it was found for the event rather than uploaded with it.
  credit?: string;
  link?: string;
};

export type SourceFile = {
  name: string;
  kind: "table" | "text" | "pdf" | "docx" | "image" | "photo" | "json";
  bytes: number;
  rows?: number;
  chunks?: number;
  // Rows or extracted events from this file that did not make it onto the map.
  dropped?: { noTime: number; noLocation: number; lowConfidence: number };
  // The library document behind this file: who may see it and who added it.
  docId?: string;
  visibility?: Visibility;
  uploadedBy?: string;
  // Private original-file metadata.
  storageKey?: string;
  pageCount?: number;
  mimeType?: string;
  vendor?: DocVendor;
  // True when the original bytes were stored and /api/documents/:id/file can serve them.
  fileStored?: boolean;
};

// Who may see a document: the person who added it, their organization, or everyone.
export type Visibility = "private" | "organization" | "public";

export type DatasetSummary = {
  count: number;
  tMin: number | null;
  tMax: number | null;
  categories: { name: string; count: number }[];
  topPlaces: { name: string; count: number }[];
  bbox: [number, number, number, number] | null; // [minLng, minLat, maxLng, maxLat]
  dropped: { noTime: number; noLocation: number; lowConfidence: number };
};

export type Dataset = {
  id: string;
  name: string;
  subtitle?: string;
  createdAt: string;
  sources: SourceFile[];
  events: GeoEvent[];
  // Unmapped ASTM orphan sites retained from the packet. Not plotted.
  orphans?: OrphanSite[];
  summary: DatasetSummary;
  insights?: Insight[];
  // Outside sources the ingest proposed for deeper analysis; the user turns them on.
  contexts?: ContextTopic[];
  // What Telligis found across the whole story: patterns and connections, written
  // by the model over computed evidence. The first thing a viewer reads.
  discoveries?: Discovery[];
  // Studio settings, chosen by the creator and shown as-is to viewers.
  theme?: string;
  marker?: MarkerStyle;
  // The camera viewers open on: saved from Studio with "Save current view as default".
  view?: MapCamera;
  // Ownership: the organization the story belongs to, and who created it.
  // Public stories and stories from before organizations have no org.
  org?: string;
  owner?: string;
  editors?: string[];
  savedAt?: string;
  // Position in the owner's list of stories (lower first).
  position?: number;
  // Open to everyone. Superusers edit public stories like their own; the
  // listing card uses the fields below.
  public?: boolean;
  region?: string;
  blurb?: string;
  cover?: string;
  // Stories made of library documents: events and sources are gathered from
  // the documents each time the story is opened, not stored with it. With
  // rule "organization" the documents are every organization and public
  // document of the story's organization. discoveryKey names the set of
  // documents the discoveries were written over.
  composed?: boolean;
  rule?: "organization";
  discoveryKey?: string;
  // Subject property of a Phase I ESA story. Optional so existing stories keep loading.
  targetParcel?: TargetParcel;
  // Set when loaded: the documents changed since the discoveries were written.
  stale?: boolean;
};

export type MarkerShape = "pin" | "dot" | "ring" | "diamond" | "square" | "star";
// One shape and one color for every marker on a map. Category is metadata, not a legend.
// trail is a legacy field: the route is always drawn now.
export type MarkerStyle = { shape: MarkerShape; color: string; sizeByValue: boolean; glow: boolean; trail?: boolean };
export const DEFAULT_MARKER: MarkerStyle = { shape: "pin", color: "#f43f5e", sizeByValue: true, glow: true };
export const MARKER_COLORS = ["#38bdf8", "#f59e0b", "#f43f5e", "#a78bfa", "#34d399", "#e879f9", "#facc15", "#e6e9f0", "#0f172a"];

export type Insight = {
  id: string;
  kind: "anomaly" | "trend" | "cluster" | "correlation" | "gap";
  title: string;
  detail: string;
  score: number;
  eventIds: string[];
  timeRange: [number, number] | null;
  bbox: [number, number, number, number] | null;
};

// An outside source of context (an industry index, a government series, a
// news beat) that would explain the events. Proposed at ingest, enabled by
// the user; when enabled, briefings and chat research it.
export type MapCamera = { longitude: number; latitude: number; zoom: number };

export type ContextTopic = {
  id: string;
  label: string;
  why: string;
  // Named public sources worth consulting, e.g. "Freddie Mac PMMS", "BLS metro unemployment".
  sources: string[];
  enabled: boolean;
};

export type Discovery = {
  id: string;
  kind: "turning-point" | "divergence" | "trend" | "connection" | "outlier" | "leader";
  headline: string;
  detail: string;
  // Where to point the map when the card is clicked.
  timeRange: [string, string] | null;
  places: string[];
  categories: string[];
  eventIds: string[];
  confidence: number;
};

export type IngestProgress =
  | { type: "status"; message: string; pct?: number }
  | { type: "source"; source: SourceFile }
  | { type: "events"; count: number }
  | { type: "job"; jobId: string; status: IngestJobStatus; pct?: number }
  | { type: "done"; datasetId: string; summary: DatasetSummary }
  | { type: "error"; message: string };

export type IngestJobStatus = "queued" | "running" | "done" | "error";

export type IngestJobView = {
  id: string;
  status: IngestJobStatus;
  pct: number;
  message: string;
  datasetId: string | null;
  storyId: string | null;
  error: string | null;
  summary?: DatasetSummary;
  createdAt: string;
  updatedAt: string;
};
