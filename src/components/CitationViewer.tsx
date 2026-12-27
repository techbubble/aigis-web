"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { citationLabel, documentFileUrl, findSource, type CitationRef } from "@/lib/esa/citations";
import { PdfQuoteViewer } from "./PdfQuoteViewer";
import type { Dataset, SourceFile } from "@/lib/types";

export type { CitationRef };

export type CitationViewerProps = {
  citation: CitationRef;
  sources?: SourceFile[];
  onClose: () => void;
};

export type CitationOpener = (citation: CitationRef) => void;

const STORY_PATH = /^\/(?:view|studio|explore)\/([a-zA-Z0-9_-]+)/;
const SHARED_PATH = /^\/s\/([a-zA-Z0-9]{6,20})$/;
const NO_SOURCES: SourceFile[] = [];

function pageGrant(): { via: string | null; story: string | null } {
  if (typeof window === "undefined") return { via: null, story: null };
  const q = new URLSearchParams(window.location.search);
  const shared = SHARED_PATH.exec(window.location.pathname);
  const story = STORY_PATH.exec(window.location.pathname);
  return { via: q.get("via") || shared?.[1] || null, story: story?.[1] ?? null };
}

// Open the stored original at the cited page, carrying a shared-link grant
// when the reader arrived through one.
export function citationFileHref(docId: string, page?: number | null): string | null {
  const base = documentFileUrl(docId);
  if (!base) return null;
  const url = new URL(base, typeof window === "undefined" ? "http://local" : window.location.origin);
  const { via, story } = pageGrant();
  if (via) url.searchParams.set("via", via);
  if (story) url.searchParams.set("story", story);
  const hash = page != null && page > 0 ? `#page=${page}` : "";
  return `${url.pathname}${url.search}${hash}`;
}

export function citationFromSource(c: CitationRef, sources: SourceFile[] = []): CitationRef {
  if (c.docId) return c;
  const src = sources.find((s) => s.name === c.document) ?? (sources.length ? findSource({ sources }, c) : undefined);
  return src?.docId ? { ...c, docId: src.docId } : c;
}

async function sourcesFromOpenStory(): Promise<SourceFile[]> {
  const { via, story } = pageGrant();
  if (!story) return [];
  const q = via ? `?via=${encodeURIComponent(via)}` : "";
  const res = await fetch(`/api/datasets/${encodeURIComponent(story)}${q}`);
  if (!res.ok) return [];
  const ds = (await res.json()) as Pick<Dataset, "sources">;
  return ds.sources ?? [];
}

async function probeFile(href: string): Promise<boolean> {
  const probe = href.split("#")[0];
  let res = await fetch(probe, { method: "HEAD" });
  if (res.status === 405) res = await fetch(probe, { method: "GET" });
  return res.ok;
}

// Briefing (and any other panel) can keep one citation open with this hook.
export function useCitationViewer(sources: SourceFile[] = []): {
  citation: CitationRef | null;
  openCitation: CitationOpener;
  closeCitation: () => void;
  viewer: ReactNode;
} {
  const [citation, setCitation] = useState<CitationRef | null>(null);
  const openCitation = useCallback<CitationOpener>((c) => setCitation(c), []);
  const closeCitation = useCallback(() => setCitation(null), []);
  const viewer = citation ? <CitationViewer key={`${citation.docId ?? ""}:${citation.document}:${citation.page ?? ""}:${citation.quote ?? ""}`} citation={citation} sources={sources} onClose={closeCitation} /> : null;
  return { citation, openCitation, closeCitation, viewer };
}

export function CitationViewer({ citation, sources = NO_SOURCES, onClose }: CitationViewerProps) {
  const [resolved, setResolved] = useState<CitationRef>(() => citationFromSource(citation, sources));
  const [storySources, setStorySources] = useState<SourceFile[]>(sources);
  const source = useMemo(() => findSource({ sources: storySources }, resolved), [storySources, resolved]);
  const href = resolved.docId ? citationFileHref(resolved.docId, resolved.page) : null;
  const [status, setStatus] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  useEffect(() => {
    let gone = false;
    void (async () => {
      await Promise.resolve();
      if (gone) return;
      let next = citationFromSource(citation, sources);
      let list = sources;
      if (!next.docId) {
        list = sources.length ? sources : await sourcesFromOpenStory().catch(() => []);
        next = citationFromSource(citation, list);
      }
      const src = findSource({ sources: list }, next);
      if (!next.docId || src?.fileStored === false) {
        if (!gone) {
          setStorySources(list);
          setResolved(next);
          setStatus("missing");
        }
        return;
      }
      const fileHref = citationFileHref(next.docId, next.page);
      const ok = fileHref ? await probeFile(fileHref).catch(() => false) : false;
      if (!gone) {
        setStorySources(list);
        setResolved(next);
        setStatus(ok ? "ready" : "missing");
      }
    })();
    return () => {
      gone = true;
    };
  }, [citation, sources]);

  const pdf = (source?.kind === "pdf" || resolved.document.toLowerCase().endsWith(".pdf") || !source) && status === "ready";
  const label = citationLabel(resolved);

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose} role="dialog" aria-label={label}>
      <div className="flex h-[min(92vh,880px)] w-full max-w-6xl flex-col overflow-hidden rounded-xl border border-line bg-ink shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3 border-b border-line px-5 py-3">
          <div className="min-w-0 flex-1">
            <div className="text-xs uppercase tracking-wider text-dim">Source citation</div>
            <h2 className="mt-0.5 truncate text-base font-semibold text-fog">{resolved.document}</h2>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {resolved.page != null && <Badge>p. {resolved.page}</Badge>}
              {resolved.table && <Badge>Table {resolved.table}</Badge>}
              {resolved.section && <Badge>{resolved.section}</Badge>}
            </div>
          </div>
          {href && status === "ready" && (
            <a href={href} target="_blank" rel="noreferrer" className="shrink-0 rounded-md border border-line px-2.5 py-1 text-xs text-mist hover:bg-ink-2 hover:text-fog">
              Open file
            </a>
          )}
          <button onClick={onClose} className="rounded p-1 text-mist hover:bg-ink-3 hover:text-fog" aria-label="Close">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.6">
              <path d="M3 3l10 10M13 3L3 13" />
            </svg>
          </button>
        </div>

        <div className="grid min-h-0 flex-1 md:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-h-[240px] bg-ink-2">
            {status === "loading" && <div className="flex h-full items-center justify-center text-sm text-mist">Opening the original…</div>}
            {status === "ready" && href && pdf && <PdfQuoteViewer href={href} page={resolved.page ?? 1} quote={resolved.quote} />}
            {status === "ready" && href && !pdf && (
              <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center text-sm text-mist">
                <p>This source is not a PDF. Open the stored original to read it.</p>
                <a href={href} target="_blank" rel="noreferrer" className="rounded-md border border-line bg-ink px-3 py-1.5 text-fog hover:bg-ink-3">
                  Open {resolved.document}
                </a>
              </div>
            )}
            {status === "missing" && (
              <div className="flex h-full flex-col justify-center gap-3 px-6 py-8">
                <p className="text-sm text-fog">The original file is not stored.</p>
                <p className="text-xs leading-relaxed text-mist">
                  {resolved.document}
                  {resolved.page != null ? ` · p. ${resolved.page}` : ""}
                  {resolved.table ? ` · Table ${resolved.table}` : ""}
                  {resolved.section ? ` · ${resolved.section}` : ""}
                </p>
                {resolved.quote && <blockquote className="border-l-2 border-glow/50 bg-glow/5 py-2 pl-3 pr-2 text-xs italic leading-relaxed text-fog">{resolved.quote}</blockquote>}
              </div>
            )}
          </div>

          <aside className="scroll-thin overflow-auto border-t border-line px-4 py-4 md:border-l md:border-t-0">
            <div className="text-xs uppercase tracking-wider text-dim">Cited passage</div>
            {resolved.quote ? (
              <blockquote className="mt-2 rounded-md border border-glow/30 bg-glow/10 px-3 py-2 text-xs italic leading-relaxed text-fog">{resolved.quote}</blockquote>
            ) : (
              <p className="mt-2 text-xs text-mist">No excerpt was stored with this citation.</p>
            )}
            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-xs">
              <dt className="text-dim">Document</dt>
              <dd className="break-words font-mono text-fog">{resolved.document}</dd>
              {resolved.page != null && (
                <>
                  <dt className="text-dim">Page</dt>
                  <dd className="text-fog">{resolved.page}</dd>
                </>
              )}
              {resolved.table && (
                <>
                  <dt className="text-dim">Table</dt>
                  <dd className="text-fog">{resolved.table}</dd>
                </>
              )}
              {resolved.section && (
                <>
                  <dt className="text-dim">Section</dt>
                  <dd className="text-fog">{resolved.section}</dd>
                </>
              )}
            </dl>
            {status === "ready" && resolved.page != null && <p className="mt-4 text-[11px] leading-relaxed text-dim">The viewer opens at page {resolved.page} and highlights the cited quote when the PDF text layer contains it.</p>}
            {status === "missing" && <p className="mt-4 text-[11px] leading-relaxed text-dim">The original file is not stored, so the excerpt and citation are shown here instead.</p>}
          </aside>
        </div>
      </div>
    </div>
  );
}

function Badge({ children }: { children: ReactNode }) {
  return <span className="rounded border border-line bg-ink-2 px-1.5 py-0.5 text-[11px] text-mist">{children}</span>;
}
