import { z } from "zod";
import {
  ASTM_DATABASES,
  REC_CLASSES,
  databaseLabel,
  databaseOf,
  distanceFromParcel,
  formatEventDate,
  parcelFromDataset,
  recClassOf,
} from "../esa/astm";
import type { GeoEvent, TargetParcel } from "../types";

export const RecClassSchema = z.enum(["REC", "HREC", "CREC", "de_minimis", "not_a_rec", "unreviewed"]);

export const CitationSchema = z.object({
  eventId: z.string().nullable().describe("Event id from the project data when the finding comes from a mapped hit"),
  document: z.string().describe("Source document file name"),
  page: z.number().nullable().describe("1-based PDF page, or null if unknown"),
  table: z.string().nullable().describe("Table identifier if the finding is from a table"),
  section: z.string().nullable().describe("Section heading if known"),
  quote: z.string().nullable().describe("Short verbatim excerpt supporting the finding"),
});
export type BriefCitation = z.infer<typeof CitationSchema>;

export const FindingSchema = z.object({
  title: z.string().describe("Short finding title"),
  summary: z.string().describe("What the records state, in plain sentences"),
  recClass: RecClassSchema,
  distance: z.string().describe("Distance from the subject property, e.g. '0.32 miles' or 'subject property'"),
  direction: z.string().describe("Direction from the subject property, e.g. 'NE', or 'on site'"),
  dates: z.string().describe("Dates or years as stated in the source, or 'undated'"),
  database: z.string().nullable().describe("Regulatory database or historical source, e.g. LUST, Sanborn"),
  citations: z.array(CitationSchema).min(1).describe("Every finding must cite document, page and table when known"),
});
export type BriefFinding = z.infer<typeof FindingSchema>;

const SectionSchema = z.object({
  summary: z.string(),
  citations: z.array(CitationSchema),
});

// ASTM E1527-21 structured Phase I ESA briefing. headline is kept so shared
// views and existing share-preview code continue to type-check.
export const BriefSchema = z.object({
  headline: z.string().describe("One sentence naming the subject property and whether RECs were identified"),
  narrative: z.string().optional().describe("Optional overview paragraph for share previews"),
  subjectProperty: SectionSchema.describe("Current and historical use of the subject property"),
  adjoiningProperties: z.object({
    summary: z.string(),
    findings: z.array(FindingSchema),
  }),
  regulatoryRecords: z
    .array(
      z.object({
        database: z.string(),
        summary: z.string(),
        findings: z.array(FindingSchema),
      }),
    )
    .describe("Regulatory records review grouped by database"),
  historicalUse: z.object({
    summary: z.string(),
    findings: z.array(FindingSchema),
  }),
  recs: z.array(FindingSchema).describe("Recognized Environmental Conditions"),
  hrecs: z.array(FindingSchema).describe("Historical RECs"),
  crecs: z.array(FindingSchema).describe("Controlled RECs"),
  deMinimis: z.array(FindingSchema).describe("De minimis conditions"),
  dataGaps: z.array(
    z.object({
      description: z.string(),
      citations: z.array(CitationSchema),
    }),
  ),
  orphanSites: z.array(FindingSchema).describe("Orphan sites that could not be mapped"),
});

export type Brief = z.infer<typeof BriefSchema>;
export type BriefSource = { n: number; title: string; url: string };

export type CitationFlag = {
  path: string;
  citation: BriefCitation;
  reason: string;
};

const DATABASE_LIST = ASTM_DATABASES.filter((d) => d.id !== "other")
  .map((d) => `${d.label} (${d.miles} mi)`)
  .join(", ");

export function briefSystem(o: { name: string; area: boolean; notes: boolean; mine: boolean; parcel?: string | null }): string {
  const parcel = o.parcel ? ` The subject property is ${o.parcel}.` : "";
  return `You are an environmental professional preparing an ASTM E1527-21 Phase I ESA briefing for "${o.name}".${parcel} The reader is looking at the project map${o.area ? " over one area of it" : ""}.

Write a structured briefing with these sections: Subject Property, Adjoining Properties, Regulatory Records Review (grouped by database: ${DATABASE_LIST}, and any others present), Historical Use Review (Sanborn, city directories, aerials, topos), Recognized Environmental Conditions (RECs), Historical RECs (HRECs), Controlled RECs (CRECs), De Minimis Conditions, Data Gaps, and Orphan Sites.

Every finding must include distance from the subject property, direction, dates (or "undated"), REC class (${REC_CLASSES.join(", ")}), and at least one citation with document name, page, and table or section when the source gives them. Copy eventId, document, page, table, section and quote from the event records. Use only event ids, document names, pages and quotes that appear in the data. Do not invent listings. If a database was searched and no hits appear in the data, say that in the database summary and leave findings empty.

Classify a finding as REC, HREC, CREC, de minimis or not a REC only when the source or the event's recClass supports it; otherwise use unreviewed. Data gaps are missing sources, undated historicals, or unmapped orphan listings. Distances of 0.05 miles or less from the subject property are subject or adjoining. ${o.notes ? "Where research notes are given, use their facts and cite them inline as [n] in narrative text. " : ""}${o.mine ? "The reader's notes are given; mention a note only when the records confirm or contradict it. " : ""}

Fill headline with one sentence naming the subject property and whether RECs were identified. Fill narrative with a short overview of the subject property for share previews.

Rules: every figure, date, distance and quote must come from the data or the notes. No speculation, opinions, recommendations or questions. American spelling. Distances in miles to two decimals when computed. Directions as N, NE, E, SE, S, SW, W, NW, or "on site".`;
}

export function emptyBrief(headline = "Phase I ESA briefing"): Brief {
  return {
    headline,
    narrative: "",
    subjectProperty: { summary: "", citations: [] },
    adjoiningProperties: { summary: "", findings: [] },
    regulatoryRecords: [],
    historicalUse: { summary: "", findings: [] },
    recs: [],
    hrecs: [],
    crecs: [],
    deMinimis: [],
    dataGaps: [],
    orphanSites: [],
  };
}

export function isAstmBrief(b: unknown): b is Brief {
  return BriefSchema.safeParse(b).success;
}

// Share previews and outreach still read headline and narrative.
export function briefLead(b: Brief | { headline?: string; narrative?: string } | null | undefined): string {
  if (!b) return "";
  if (typeof b.narrative === "string" && b.narrative.trim()) return b.narrative;
  if ("subjectProperty" in b && b.subjectProperty?.summary) return b.subjectProperty.summary;
  return b.headline ?? "";
}

// Fill narrative from the subject-property summary when the model left it blank.
export function finalizeBrief(brief: Brief): Brief {
  const narrative = brief.narrative?.trim() || brief.subjectProperty.summary.trim() || brief.headline;
  return { ...brief, narrative };
}

export function describeParcel(parcel: TargetParcel | null | undefined): string {
  if (!parcel) return "Subject property: not specified. Use the map center as the reference point and say so in the subject-property summary.";
  const name = parcel.address?.trim() || parcel.parcelId?.trim() || "subject property";
  const id = parcel.parcelId && parcel.address ? ` (parcel ${parcel.parcelId})` : "";
  return `Subject property: ${name}${id} at ${parcel.lat.toFixed(6)}, ${parcel.lng.toFixed(6)}.`;
}

export function describeEsaEvent(e: GeoEvent, parcel: TargetParcel | null | undefined): string {
  const dist = distanceFromParcel(e, parcel);
  const miles =
    dist != null ? `${dist.miles.toFixed(2)} miles` : e.distanceMiles != null ? `${e.distanceMiles.toFixed(2)} miles` : "distance unknown";
  const direction = dist?.direction || e.direction?.trim() || "direction unknown";
  const db = databaseLabel(databaseOf(e));
  const page = e.page != null ? `p. ${e.page}` : "page unknown";
  const table = e.table ? `table ${e.table}` : "table unknown";
  const section = e.section ? `section ${e.section}` : null;
  const quote = e.sourceQuote?.trim() ? ` quote: "${e.sourceQuote.trim().slice(0, 280)}"` : "";
  return [
    `id=${e.id}`,
    formatEventDate(e),
    recClassOf(e),
    db,
    `${miles} ${direction}`,
    e.place,
    e.title,
    e.summary.slice(0, 240),
    `${e.sourceFile} ${page} ${table}${section ? ` ${section}` : ""}`,
    quote,
  ]
    .filter(Boolean)
    .join(" | ");
}

export function describeEsaEvents(
  events: GeoEvent[],
  ds: {
    targetParcel?: TargetParcel;
    events: GeoEvent[];
    summary: { bbox: [number, number, number, number] | null };
    sources: { name: string }[];
  },
  max = 250,
): string {
  const parcel = parcelFromDataset(ds);
  const lines = [describeParcel(parcel)];
  if (ds.sources.length) {
    lines.push(`Documents: ${ds.sources.map((s) => s.name).join("; ")}.`);
  }
  if (!events.length) {
    lines.push("No mapped events in this view.");
    return lines.join("\n");
  }
  const ranked = [...events].sort((a, b) => {
    const da = distanceFromParcel(a, parcel)?.miles ?? a.distanceMiles ?? 99;
    const db = distanceFromParcel(b, parcel)?.miles ?? b.distanceMiles ?? 99;
    return da - db;
  });
  lines.push(`Events (${ranked.length}${ranked.length > max ? `, first ${max} by distance` : ""}), each as id | date | recClass | database | distance direction | place | title | summary | document page table | quote:`);
  for (const e of ranked.slice(0, max)) lines.push(`- ${describeEsaEvent(e, parcel)}`);
  return lines.join("\n");
}
