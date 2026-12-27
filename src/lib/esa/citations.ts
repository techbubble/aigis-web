import type { Dataset, GeoEvent, SourceFile } from "../types";

export type CitationRef = {
  eventId?: string | null;
  document: string;
  page?: number | null;
  table?: string | null;
  section?: string | null;
  quote?: string | null;
  docId?: string | null;
};

export function citationOf(e: GeoEvent, sources: SourceFile[] = []): CitationRef {
  const src = sources.find((s) => (e.docId && s.docId === e.docId) || s.name === e.sourceFile);
  return {
    eventId: e.id,
    document: e.sourceFile,
    page: e.page ?? null,
    table: e.table ?? null,
    section: e.section ?? null,
    quote: e.sourceQuote || null,
    docId: e.docId ?? src?.docId ?? null,
  };
}

export function pageFromQuote(quote: string | undefined): number | null {
  if (!quote) return null;
  const m = /\b(?:p(?:age)?\.?\s*|pp?\.\s*)(\d{1,4})\b/i.exec(quote);
  return m ? Number(m[1]) : null;
}

export function citationLabel(c: CitationRef): string {
  const bits = [c.document];
  if (c.page != null) bits.push(`p. ${c.page}`);
  if (c.table) bits.push(`Table ${c.table}`);
  if (c.section) bits.push(c.section);
  return bits.join(" · ");
}

export function documentFileUrl(docId: string | null | undefined): string | null {
  return docId ? `/api/documents/${encodeURIComponent(docId)}/file` : null;
}

export function findSource(ds: Pick<Dataset, "sources">, c: CitationRef): SourceFile | undefined {
  if (c.docId) {
    const byId = ds.sources.find((s) => s.docId === c.docId);
    if (byId) return byId;
  }
  return ds.sources.find((s) => s.name === c.document);
}

export function resolveCitation(
  ds: Pick<Dataset, "events" | "sources" | "orphans">,
  c: CitationRef,
): { ok: true; event: GeoEvent | null; source: SourceFile | undefined } | { ok: false; reason: string } {
  if (c.eventId) {
    const event = ds.events.find((e) => e.id === c.eventId);
    if (!event) return { ok: false, reason: `No event ${c.eventId} in this project` };
    if (c.page != null && event.page != null && event.page !== c.page) {
      return { ok: false, reason: `Event ${c.eventId} is cited at page ${event.page}, not page ${c.page}` };
    }
    return { ok: true, event, source: findSource(ds, { ...c, document: event.sourceFile, docId: event.docId ?? c.docId }) };
  }
  const source = findSource(ds, c);
  const matches = ds.events.filter((e) => {
    const sameDoc = e.sourceFile === c.document || (!!c.docId && e.docId === c.docId);
    if (!sameDoc) return false;
    if (c.page != null && e.page != null && e.page !== c.page) return false;
    if (c.quote && e.sourceQuote && !quotesOverlap(e.sourceQuote, c.quote)) return false;
    return true;
  });
  const orphanHit = (ds.orphans ?? []).some((o) => (o.sourceFile === c.document || (!!c.docId && o.docId === c.docId)) && (c.page == null || o.page === c.page));
  if (!source && matches.length === 0 && !orphanHit) return { ok: false, reason: `Citation does not resolve to a document or event (${c.document}${c.page != null ? ` p. ${c.page}` : ""})` };
  if (c.page != null && matches.length === 0 && source && !orphanHit) {
    const paged = ds.events.filter((e) => e.sourceFile === c.document && e.page === c.page);
    if (paged.length === 0 && ds.events.some((e) => e.sourceFile === c.document && e.page != null)) {
      return { ok: false, reason: `No event on ${c.document} page ${c.page}` };
    }
  }
  return { ok: true, event: matches[0] ?? null, source };
}

function quotesOverlap(a: string, b: string): boolean {
  const na = a.toLowerCase().replace(/\s+/g, " ").trim();
  const nb = b.toLowerCase().replace(/\s+/g, " ").trim();
  if (!na || !nb) return true;
  return na.includes(nb) || nb.includes(na) || na.slice(0, 40) === nb.slice(0, 40);
}
