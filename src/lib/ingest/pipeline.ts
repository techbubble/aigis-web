import { nanoid } from "nanoid";
import type { Dataset, DatePrecision, ExtractedEvent, Finding, GeoEvent, IngestProgress, OrphanSite, SourceFile, TableMapping, Visibility } from "../types";
import { normalizeEsaEvent, orphanFromEvent } from "../esa/normalize";
import { chunkPages, chunkText, parseFile, type PageText, type ParsedSource, type Row, type TextChunk } from "./parse";
import { extractFromImage, extractFromText, inferTableMapping } from "./extract";
import { classifyPages, detectVendor, inferDatePrecision, looksLikeEsaPacket, yearFromText } from "./classify";
import { pdfPageImage } from "./vision";
import { geocode, geocodeMany, mapLimit } from "../geo/geocode";
import { detectInsights, summarize } from "../analysis/insights";
import { loadDataset, saveDataset } from "../store";
import { attachDocs, createDocument, deleteDocument, docKey, getDocument, sourceOf, type DocPage } from "../documents";
import { deleteMedia } from "../media";
import { processPhoto, type PhotoMeta } from "./photos";
import { proposeContexts } from "../ai/contexts";
import { discover } from "../ai/discover";
import type { EventMedia } from "../types";

export type InputFile = { name: string; bytes: Uint8Array; mediaType: string; meta?: PhotoMeta };

const MIN_CONFIDENCE = 0.35;
const LLM_CONCURRENCY = 4;
const GEO_CONCURRENCY = 3;

// With `into`, the new files are added to that story: a file with the same
// name as an existing source replaces it, everything else is appended, and
// the summary and findings are recomputed over the whole set.
export async function runIngest(
  opts: { id?: string; name: string; subtitle?: string; files: InputFile[]; docDate?: string; theme?: string; owner?: string; org?: string; into?: Dataset; visibility?: Visibility; uploader?: string; embed?: boolean },
  emit: (p: IngestProgress) => void,
): Promise<Dataset> {
  // A story still holding its own events moves them into the document library first.
  if (opts.into && !opts.into.composed && !opts.embed) {
    await saveDataset(opts.into);
    opts = { ...opts, into: (await loadDataset(opts.into.id)) ?? opts.into };
  }
  const id = opts.into?.id ?? opts.id ?? nanoid(10);
  const sources: SourceFile[] = [];
  const drafts: { e: ExtractedEvent; sourceFile: string; fromRow?: { lat: number | null; lng: number | null }; media?: EventMedia; eventId?: string; cite?: Cite }[] = [];
  const originals = new Map(opts.files.map((f) => [f.name, f]));
  const pagesByFile = new Map<string, DocPage[]>();
  const metaByName = new Map(opts.files.filter((f) => f.meta).map((f) => [f.name, f.meta!]));
  const dropped = { noTime: 0, noLocation: 0, lowConfidence: 0 };
  // Per file too, so replacing a source later can subtract its share.
  const droppedBy: Record<string, typeof dropped> = {};

  emit({ type: "status", message: `Parsing ${opts.files.length} file(s)`, pct: 2 });
  const parsed: ParsedSource[] = [];
  for (const f of opts.files) {
    try {
      parsed.push(await parseFile(f.name, f.bytes, f.mediaType));
    } catch (err) {
      emit({ type: "status", message: `Could not parse ${f.name}: ${(err as Error).message}` });
    }
  }

  let step = 0;
  const totalSteps = parsed.reduce((n, p) => n + (p.kind === "text" ? sourceChunks(p).length : 1), 0) || 1;

  for (const src of parsed) {
    if (src.kind === "table") {
      emit({ type: "status", message: `Mapping columns of ${src.file.name} (${src.rows.length} rows)`, pct: 5 });
      const mapping = await inferTableMapping(src.file.name, src.headers, src.rows);
      if (!mapping.isGeospatial) {
        emit({ type: "status", message: `${src.file.name}: no geospatial structure found, treating as text` });
        const asText = src.rows.map((r) => src.headers.map((h) => `${h}: ${r[h]}`).join("; ")).join("\n");
        parsed.push({ kind: "text", file: { ...src.file, kind: "text" }, text: asText });
        continue;
      }
      let n = 0;
      for (const row of src.rows) {
        const e = rowToEvent(row, mapping);
        if (e) {
          drafts.push({ e: e.event, sourceFile: src.file.name, fromRow: { lat: e.lat, lng: e.lng } });
          n++;
        }
      }
      sources.push({ ...src.file, rows: src.rows.length });
      emit({ type: "source", source: sources[sources.length - 1] });
      emit({ type: "status", message: `${src.file.name}: ${n} rows mapped`, pct: 10 });
      step++;
    } else if (src.kind === "image") {
      // Photos (anything with a capture time or GPS in EXIF, or sent with
      // metadata from the browser) become one event each, with a thumbnail.
      // Other images (scans, charts, screenshots) go through text extraction.
      const meta = metaByName.get(src.file.name);
      const isPhoto = !!(meta?.time || (meta?.lat != null && meta?.lng != null)) || (await looksLikePhoto(src.data));
      if (isPhoto) {
        emit({ type: "status", message: `Reading photo ${src.file.name}: EXIF and caption`, pct: 10 });
        try {
          const eventId = nanoid(8);
          const r = await processPhoto({ datasetId: id, eventId, name: src.file.name, bytes: src.data, mediaType: src.mediaType, meta, docDate: opts.docDate });
          drafts.push({ e: r.event, sourceFile: src.file.name, media: r.media, eventId, fromRow: r.exif.lat != null && r.exif.lng != null ? { lat: r.exif.lat, lng: r.exif.lng } : undefined });
          emit({ type: "status", message: `${src.file.name}: ${r.event.title}${r.exif.lat != null ? " (GPS)" : ""}` });
          emit({ type: "events", count: drafts.length });
        } catch (err) {
          emit({ type: "status", message: `${src.file.name}: photo failed: ${(err as Error).message}` });
        }
      } else {
        emit({ type: "status", message: `Reading image ${src.file.name}`, pct: 10 });
        try {
          const r = await extractFromImage(src.data, src.mediaType, { fileName: src.file.name, page: 1 });
          for (const e of r.events) drafts.push({ e, sourceFile: src.file.name, cite: { page: e.page ?? 1, section: e.section ?? null, table: e.table ?? null, database: e.database ?? null } });
          emit({ type: "status", message: `${src.file.name}: ${r.events.length} events. ${r.notes}` });
        } catch (err) {
          emit({ type: "status", message: `${src.file.name}: extraction failed: ${(err as Error).message}` });
        }
      }
      sources.push({ ...src.file, kind: isPhoto ? "photo" : "image" });
      emit({ type: "source", source: sources[sources.length - 1] });
      step++;
    } else {
      const classified = classifySourcePages(src);
      if (classified) pagesByFile.set(src.file.name, classified);
      const chunks = sourceChunks(src, classified);
      sources.push({ ...src.file, chunks: chunks.length, pageCount: src.pageCount ?? classified?.length, vendor: detectVendor(src.file.name, src.text) });
      emit({ type: "source", source: sources[sources.length - 1] });
      emit({ type: "status", message: `Extracting from ${src.file.name} (${chunks.length} chunk${chunks.length === 1 ? "" : "s"})`, pct: 10 });
      const docDate = opts.docDate ?? guessDocDate(src.text);
      const original = originals.get(src.file.name);
      await mapLimit(chunks, LLM_CONCURRENCY, async (chunk, i) => {
        try {
          const r = await extractChunk(chunk, { fileName: src.file.name, docDate, pdfBytes: original?.bytes, kind: src.file.kind });
          for (const e of r.events) drafts.push({ e, sourceFile: src.file.name, cite: citeOf(chunk, e) });
          step++;
          emit({
            type: "status",
            message: `${src.file.name} chunk ${i + 1}/${chunks.length}: ${r.events.length} events`,
            pct: 10 + Math.round((step / totalSteps) * 55),
          });
          emit({ type: "events", count: drafts.length });
        } catch (err) {
          step++;
          emit({ type: "status", message: `${src.file.name} chunk ${i + 1}: extraction failed: ${(err as Error).message}` });
        }
      });
    }
  }

  return finalizeIngest({ id, opts, sources, drafts, dropped, droppedBy, originals, pagesByFile }, emit);
}

export type IngestDraft = { e: ExtractedEvent; sourceFile: string; fromRow?: { lat: number | null; lng: number | null }; media?: EventMedia; eventId?: string; cite?: Cite };

export async function finalizeIngest(
  bag: {
    id: string;
    opts: { name: string; subtitle?: string; docDate?: string; theme?: string; owner?: string; org?: string; into?: Dataset; visibility?: Visibility; uploader?: string; embed?: boolean };
    sources: SourceFile[];
    drafts: IngestDraft[];
    dropped: { noTime: number; noLocation: number; lowConfidence: number };
    droppedBy: Record<string, { noTime: number; noLocation: number; lowConfidence: number }>;
    originals: Map<string, InputFile>;
    pagesByFile: Map<string, DocPage[]>;
  },
  emit: (p: IngestProgress) => void,
): Promise<Dataset> {
  const { id, opts, sources, drafts, dropped, droppedBy, originals, pagesByFile } = bag;
  const drop = (file: string, k: keyof typeof dropped) => {
    dropped[k]++;
    (droppedBy[file] ??= { noTime: 0, noLocation: 0, lowConfidence: 0 })[k]++;
  };

  // Resolve locations
  const needGeo = drafts.filter((d) => !(d.fromRow && d.fromRow.lat != null && d.fromRow.lng != null) && (d.e.lat == null || d.e.lng == null || d.e.placeType === "address" || d.e.placeType === "landmark"));
  emit({ type: "status", message: `Geocoding ${needGeo.length} place(s)`, pct: 70 });
  const uniquePlaces = [...new Set(needGeo.map((d) => d.e.place))];
  await geocodeMany(uniquePlaces, GEO_CONCURRENCY, (done) => {
    if (done % 10 === 0) emit({ type: "status", message: `Geocoded ${done}/${uniquePlaces.length}`, pct: 70 + Math.round((done / uniquePlaces.length) * 20) });
  });

  const events: GeoEvent[] = [];
  const orphans: OrphanSite[] = [];
  for (const d of drafts) {
    const e = d.e;
    if (e.confidence < MIN_CONFIDENCE) {
      drop(d.sourceFile, "lowConfidence");
      continue;
    }
    const timed = resolveRecordTime(e.start, opts.docDate, e.sourceQuote, e.datePrecision);
    const t = timed.t;
    let lat: number | null = null,
      lng: number | null = null,
      geocoder: GeoEvent["geocoder"] = "model";
    if (d.fromRow && d.fromRow.lat != null && d.fromRow.lng != null) {
      lat = d.fromRow.lat;
      lng = d.fromRow.lng;
      geocoder = d.media ? "exif" : "source";
    } else {
      const hit = needGeo.includes(d) ? await geocode(e.place) : null;
      if (hit) {
        lat = hit.lat;
        lng = hit.lng;
        geocoder = hit.provider;
      } else if (e.lat != null && e.lng != null) {
        lat = e.lat;
        lng = e.lng;
        geocoder = "model";
      }
    }
    if (lat == null || lng == null || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
      orphans.push(
        orphanFromEvent(
          {
            title: e.title,
            summary: e.summary,
            place: e.place,
            sourceFile: d.sourceFile,
            sourceQuote: e.sourceQuote,
            start: timed.start,
            database: e.database ?? d.cite?.database ?? undefined,
            page: e.page ?? d.cite?.page ?? null,
            table: e.table ?? d.cite?.table ?? null,
            section: e.section ?? d.cite?.section ?? null,
            finding: e.finding ?? "unreviewed",
            datePrecision: timed.datePrecision,
          },
          d.eventId ?? nanoid(8),
        ),
      );
      continue;
    }
    const tEnd = parseTime(e.end);
    events.push(normalizeEsaEvent({
      id: d.eventId ?? nanoid(8),
      title: e.title,
      summary: e.summary,
      place: e.place,
      placeType: e.placeType,
      lat,
      lng,
      start: timed.start,
      end: tEnd != null ? new Date(tEnd).toISOString() : null,
      t,
      tEnd,
      category: normCat(e.category),
      value: e.value,
      unit: e.unit,
      entities: e.entities ?? [],
      confidence: e.confidence,
      sourceQuote: e.sourceQuote,
      sourceFile: d.sourceFile,
      geocoder,
      ...(d.media ? { media: d.media } : {}),
      ...citationFields(d.cite, e, timed.datePrecision),
    }) as GeoEvent);
  }
  for (const s of sources) s.dropped = droppedBy[s.name] ?? { noTime: 0, noLocation: 0, lowConfidence: 0 };
  const into = opts.into;

  // Each new file becomes a library document. One with the name of a file
  // already in the story replaces it everywhere.
  if (!opts.embed) {
    const replacedDocs = (into?.sources ?? []).filter((x) => x.docId && sources.some((n) => n.name === x.name));
    for (const r of replacedDocs) {
      const d = await getDocument(r.docId!);
      if (d) await deleteDocument(d);
    }
    const org = opts.org ?? into?.org ?? null;
    const visibility = opts.visibility ?? (org ? "organization" : "private");
    const created: string[] = [];
    for (let i = 0; i < sources.length; i++) {
      const orig = originals.get(sources[i].name);
      const doc = await createDocument({
        orgId: org,
        uploadedBy: opts.uploader ?? opts.owner ?? "",
        source: sources[i],
        visibility,
        events: events.filter((e) => e.sourceFile === sources[i].name),
        mediaKey: id,
        original: orig
          ? { bytes: orig.bytes, mimeType: orig.mediaType || sources[i].mimeType || "application/octet-stream", pageCount: sources[i].pageCount ?? pagesByFile.get(sources[i].name)?.length ?? null, vendor: sources[i].vendor ?? detectVendor(sources[i].name, ""), pages: pagesByFile.get(sources[i].name) }
          : undefined,
      });
      sources[i] = sourceOf(doc);
      created.push(doc.id);
    }
    if (!into?.rule) await attachDocs(id, created);
    if (org && created.length) {
      try {
        const { indexDocument } = await import("../graph");
        for (const docId of created) {
          await indexDocument(org, docId, { email: opts.uploader ?? null, orgId: org, superuser: false });
        }
      } catch (err) {
        emit({ type: "status", message: `Firm graph index skipped: ${(err as Error).message}` });
      }
    }
  }

  let allEvents = events,
    allSources = sources,
    allDropped = dropped,
    allOrphans = orphans;
  if (into) {
    const replaced = new Set(sources.map((s) => s.name));
    const gone = into.events.filter((e) => replaced.has(e.sourceFile) && e.media);
    if (opts.embed && gone.length) await deleteMedia(into.id, gone.flatMap((e) => [e.media!.thumb, e.media!.full]));
    allEvents = [...into.events.filter((e) => !replaced.has(e.sourceFile)), ...events];
    allOrphans = [...(into.orphans ?? []).filter((o) => !replaced.has(o.sourceFile)), ...orphans];
    allSources = [...into.sources.filter((s) => !replaced.has(s.name)), ...sources];
    // Kept sources carry their own counts; replaced ones are recounted.
    const kept = into.sources.filter((s) => !replaced.has(s.name));
    const d0 = kept.reduce((a, s) => ({ noTime: a.noTime + (s.dropped?.noTime ?? 0), noLocation: a.noLocation + (s.dropped?.noLocation ?? 0), lowConfidence: a.lowConfidence + (s.dropped?.lowConfidence ?? 0) }), { noTime: 0, noLocation: 0, lowConfidence: 0 });
    allDropped = { noTime: d0.noTime + dropped.noTime, noLocation: d0.noLocation + dropped.noLocation, lowConfidence: d0.lowConfidence + dropped.lowConfidence };
  }
  allEvents.sort((a, b) => a.t - b.t);

  emit({ type: "status", message: `Analyzing ${allEvents.length} events for patterns`, pct: 92 });
  const summary = summarize(allEvents, allDropped);
  const insights = detectInsights({ events: allEvents, summary });

  // Outside sources that would explain the events, for the user to switch on.
  // Topics already enabled on the story survive a re-ingest.
  let contexts = into?.contexts;
  if (allEvents.length >= 5) {
    emit({ type: "status", message: "Proposing outside context sources", pct: 95 });
    try {
      const proposed = await proposeContexts({ name: opts.name, sources: allSources, summary, events: allEvents });
      const on = new Set((into?.contexts ?? []).filter((t) => t.enabled).map((t) => t.id));
      contexts = proposed.map((t) => ({ ...t, enabled: on.has(t.id) }));
    } catch (err) {
      emit({ type: "status", message: `Context proposal failed: ${(err as Error).message}` });
    }
  }

  // The findings a reader sees first: patterns and connections across the whole story.
  let discoveries: Dataset["discoveries"];
  if (allEvents.length >= 10) {
    emit({ type: "status", message: "Finding patterns and connections", pct: 97 });
    try {
      discoveries = await discover({ name: opts.name, events: allEvents, summary, insights, sources: allSources });
    } catch (err) {
      emit({ type: "status", message: `Discovery failed: ${(err as Error).message}` });
    }
  }

  const composed = opts.embed ? {} : { composed: true, discoveryKey: docKey(allSources.map((x) => x.docId ?? "")) };
  const ds: Dataset = into
    ? { ...into, ...composed, sources: allSources, events: allEvents, orphans: allOrphans, summary, insights, contexts, discoveries, savedAt: new Date().toISOString() }
    : { id, name: opts.name, subtitle: opts.subtitle, createdAt: new Date().toISOString(), sources, events, orphans, summary, insights, contexts, discoveries, theme: opts.theme, owner: opts.owner, org: opts.org, ...composed };
  await saveDataset(ds, { embed: opts.embed });
  emit({ type: "done", datasetId: id, summary });
  return ds;
}

function normCat(c: string) {
  return (c || "event").toLowerCase().trim().replace(/[^a-z0-9 _-]/g, "").replace(/\s+/g, " ").slice(0, 40) || "event";
}

export function parseTime(s: string | null | undefined): number | null {
  if (!s) return null;
  const str = String(s).trim();
  if (!str) return null;
  // unix seconds / ms
  if (/^-?\d{9,10}$/.test(str)) return parseInt(str, 10) * 1000;
  if (/^-?\d{12,13}$/.test(str)) return parseInt(str, 10);
  // bare year, possibly negative or with BCE
  const bce = /^(\d{1,4})\s*(BC|BCE)$/i.exec(str);
  if (bce) return Date.UTC(-parseInt(bce[1], 10) + 1, 0, 1);
  if (/^\d{3,4}$/.test(str)) return Date.UTC(parseInt(str, 10), 0, 1);
  if (/^\d{3,4}-\d{2}$/.test(str)) {
    const [y, m] = str.split("-").map(Number);
    return Date.UTC(y, m - 1, 1);
  }
  const d = new Date(str);
  if (!Number.isNaN(d.getTime())) return d.getTime();
  // MM/DD/YYYY
  const us = /^(\d{1,2})\/(\d{1,2})\/(\d{2,4})/.exec(str);
  if (us) {
    const y = us[3].length === 2 ? 2000 + parseInt(us[3], 10) : parseInt(us[3], 10);
    return Date.UTC(y, parseInt(us[1], 10) - 1, parseInt(us[2], 10));
  }
  return null;
}

function guessDocDate(text: string): string | undefined {
  const m = /\b(20\d{2}|19\d{2})-(\d{2})-(\d{2})\b/.exec(text.slice(0, 2000));
  return m ? m[0] : undefined;
}

function num(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : parseFloat(String(v).replace(/[,$%\s]/g, ""));
  return Number.isFinite(n) ? n : null;
}

function rowToEvent(row: Row, m: TableMapping): { event: ExtractedEvent; lat: number | null; lng: number | null } | null {
  const get = (c: string | null) => (c && row[c] != null ? String(row[c]).trim() : "");
  const lat = m.latColumn ? num(row[m.latColumn]) : null;
  const lng = m.lngColumn ? num(row[m.lngColumn]) : null;
  const placeParts = m.placeColumns.map(get).filter(Boolean);
  const place = placeParts.join(", ");
  if (!place && (lat == null || lng == null)) return null;
  const start = get(m.startColumn);
  const title = get(m.titleColumn) || placeParts[0] || place || `${get(m.categoryColumn) || "event"} at ${lat},${lng}`;
  const summary = m.summaryColumns
    .map((c) => (row[c] != null && row[c] !== "" ? `${c}: ${row[c]}` : ""))
    .filter(Boolean)
    .join("; ");
  return {
    lat,
    lng,
    event: {
      title: title.slice(0, 120),
      summary: summary.slice(0, 600),
      place: place || `${lat}, ${lng}`,
      placeType: lat != null ? "coordinates" : placeParts.length > 1 ? "city" : "other",
      lat,
      lng,
      start: start || null,
      end: get(m.endColumn) || null,
      category: get(m.categoryColumn) || "record",
      value: m.valueColumn ? num(row[m.valueColumn]) : null,
      unit: m.unit,
      entities: [],
      confidence: 0.9,
      sourceQuote: Object.entries(row)
        .slice(0, 6)
        .map(([k, v]) => `${k}=${v}`)
        .join(", ")
        .slice(0, 200),
      datePrecision: inferDatePrecision(start || null),
    },
  };
}

export type Cite = { page: number | null; section: string | null; table: string | null; database: string | null };

export function sourceChunks(src: Extract<ParsedSource, { kind: "text" }>, pages?: PageText[]): TextChunk[] {
  if (pages?.length) return chunkPages(pages);
  if (src.pages?.length) return chunkPages(src.pages);
  return chunkText(src.text).map((text) => ({ text, page: null, section: null, table: null, database: null }));
}

export function classifySourcePages(src: Extract<ParsedSource, { kind: "text" }>): PageText[] | undefined {
  if (!src.pages?.length) return undefined;
  const sample = src.pages.slice(0, 8).map((p) => p.text).join("\n");
  if (!looksLikeEsaPacket(src.file.name, sample) && src.file.kind !== "pdf" && src.file.kind !== "docx") return src.pages;
  return classifyPages(src.pages);
}

export async function extractChunk(
  chunk: TextChunk,
  ctx: { fileName: string; docDate?: string; pdfBytes?: Uint8Array; kind: SourceFile["kind"] },
) {
  const imageOnly = chunk.page != null && /\[image-only page \d+\]/.test(chunk.text);
  if (imageOnly && ctx.pdfBytes && ctx.kind === "pdf") {
    const img = await pdfPageImage(ctx.pdfBytes, chunk.page!);
    if (img) {
      return extractFromImage(img.data, img.mediaType, {
        fileName: ctx.fileName,
        docDate: ctx.docDate,
        page: chunk.page,
        section: chunk.section,
        table: chunk.table,
        database: chunk.database,
      });
    }
  }
  return extractFromText(chunk.text, {
    fileName: ctx.fileName,
    docDate: ctx.docDate,
    page: chunk.page,
    section: chunk.section,
    table: chunk.table,
    database: chunk.database,
  });
}

export function citeOf(chunk: TextChunk, e: ExtractedEvent): Cite {
  return {
    page: e.page ?? chunk.page,
    section: e.section ?? chunk.section,
    table: e.table ?? chunk.table,
    database: e.database ?? chunk.database,
  };
}

function citationFields(cite: Cite | undefined, e: ExtractedEvent, datePrecision: DatePrecision): Partial<GeoEvent> {
  const finding = (e.finding ?? "unreviewed") as Finding;
  return normalizeEsaEvent({
    ...(cite?.page != null || e.page != null ? { page: (e.page ?? cite?.page)! } : {}),
    ...(e.table || cite?.table ? { table: (e.table ?? cite?.table)! } : {}),
    ...(e.section || cite?.section ? { section: (e.section ?? cite?.section)! } : {}),
    ...(e.database || cite?.database ? { database: (e.database ?? cite?.database)! } : {}),
    ...(e.distanceMi != null ? { distanceMi: e.distanceMi, distanceMiles: e.distanceMi } : {}),
    ...(e.direction ? { direction: e.direction } : {}),
    finding,
    recClass: finding,
    datePrecision,
  });
}

// Keep undated and year-only historical records. The map still needs a
// numeric t, so year-only dates land on 1 January of that year and unknown
// dates keep datePrecision "unknown" (document date if we have one).
export function resolveRecordTime(
  start: string | null | undefined,
  docDate?: string,
  quote?: string,
  hinted?: DatePrecision | null,
): { start: string; t: number; datePrecision: DatePrecision } {
  const precision = hinted && hinted !== "unknown" ? hinted : inferDatePrecision(start);
  const parsed = parseTime(start);
  if (parsed != null) {
    const datePrecision = precision === "unknown" ? inferDatePrecision(start) : precision;
    return { start: new Date(parsed).toISOString(), t: parsed, datePrecision: datePrecision === "unknown" ? "exact" : datePrecision };
  }
  const year = yearFromText(start) ?? yearFromText(quote);
  if (year) {
    const t = parseTime(year)!;
    return { start: new Date(t).toISOString(), t, datePrecision: "year" };
  }
  const docT = parseTime(docDate);
  if (docT != null) return { start: new Date(docT).toISOString(), t: docT, datePrecision: "unknown" };
  return { start: "1970-01-01T00:00:00.000Z", t: 0, datePrecision: "unknown" };
}

export function readMultipart(form: FormData): { name: string; subtitle?: string; files: Promise<InputFile>[]; docDate?: string; theme?: string; visibility?: Visibility } {
  const vis = String(form.get("visibility") ?? "");
  const visibility = vis === "private" || vis === "organization" || vis === "public" ? (vis as Visibility) : undefined;
  const name = String(form.get("name") ?? "Untitled dataset");
  const subtitle = form.get("subtitle") ? String(form.get("subtitle")).slice(0, 200) : undefined;
  const docDate = form.get("docDate") ? String(form.get("docDate")) : undefined;
  const theme = form.get("theme") ? String(form.get("theme")) : undefined;
  // Optional per-file photo metadata read in the browser before resizing.
  let metas: Record<string, PhotoMeta> = {};
  try {
    metas = form.get("meta") ? (JSON.parse(String(form.get("meta"))) as Record<string, PhotoMeta>) : {};
  } catch {}
  const files = form
    .getAll("files")
    .filter((f): f is File => f instanceof File)
    .map(async (f) => ({ name: f.name, bytes: new Uint8Array(await f.arrayBuffer()), mediaType: f.type, meta: metas[f.name] }));
  return { name, subtitle, files, docDate, theme, visibility };
}

// A JPEG with EXIF (capture time or GPS) is a photo. Scans and screenshots rarely carry either.
async function looksLikePhoto(bytes: Uint8Array): Promise<boolean> {
  const { readPhotoMeta } = await import("./photos");
  const m = await readPhotoMeta(bytes);
  return !!(m.time || (m.lat != null && m.lng != null));
}
