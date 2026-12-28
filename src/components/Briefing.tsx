"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ContextTopic, Dataset } from "@/lib/types";
import type { Brief, BriefCitation, BriefFinding, BriefSource, CitationFlag } from "@/lib/ai/brief";
import { isAstmBrief } from "@/lib/ai/brief";
import { REC_CLASS_HINT, REC_CLASS_LABEL } from "@/lib/esa/astm";
import { verifyBriefCitations } from "@/lib/esa/verify";
import { windowStats } from "@/lib/analysis/window";
import { applyFilter, inBounds, EMPTY_FILTER, type Filter } from "./explorer-state";
import { ThinkingIcon } from "./ThinkingIcon";

const month = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

type DeepPartial<T> = { [K in keyof T]?: T[K] extends (infer U)[] ? DeepPartial<U>[] : T[K] extends object ? DeepPartial<T[K]> : T[K] };
type PartialBrief = DeepPartial<Brief>;

export type BriefingShare = { brief: Brief; sources: BriefSource[]; sig: string; citationFlags?: CitationFlag[] };

function chipLabel(c: Partial<BriefCitation> | BriefCitation): string {
  const bits = [c.document || "document"];
  if (c.page != null) bits.push(String(c.page));
  if (c.table) bits.push(c.table);
  return bits.join(" · ");
}

function recLabel(rec: string | undefined): string {
  if (!rec) return "";
  return REC_CLASS_LABEL[rec as keyof typeof REC_CLASS_LABEL] ?? rec;
}

function recHint(rec: string | undefined): string | undefined {
  if (!rec) return undefined;
  return REC_CLASS_HINT[rec as keyof typeof REC_CLASS_HINT];
}

// The analysis of the map: a streamed ASTM E1527-21 Phase I ESA briefing
// covering the subject property, adjoining properties, records review,
// historical use, RECs, data gaps and orphan sites.
export function Briefing({
  dataset,
  window: win,
  viewBounds,
  filter,
  contexts,
  onContexts,
  initial,
  frozen = false,
  onBrief,
  onCitation,
  via = null,
  researchAllowed = false,
  children,
}: {
  dataset: Dataset;
  window: [number, number];
  // The region the map shows; the briefing is about the events inside it.
  viewBounds: [number, number, number, number] | null;
  filter: Filter;
  contexts: ContextTopic[];
  onContexts: (ids: string[]) => void;
  // A shared link's briefing, shown as the sharer read it.
  initial?: { brief: Brief; sources: BriefSource[] } | null;
  // While a shared view is untouched, nothing is re-analyzed.
  frozen?: boolean;
  // The finished, signed briefing for the current view (null while there is
  // none), so the view can be shared with it. citationFlags travel with the
  // finished briefing for export.
  onBrief?: (b: BriefingShare | null) => void;
  // Called when the reader clicks a citation chip. When omitted, chips are
  // display-only.
  onCitation?: (citation: BriefCitation) => void;
  // The shared link the reader came through, which grants access to the story.
  via?: string | null;
  // Outside research is part of Pro.
  researchAllowed?: boolean;
  // Rendered under the analysis, inside the same tab.
  children?: ReactNode;
}) {
  const [tab, setTab] = useState<"analysis" | "research">("analysis");
  const [brief, setBrief] = useState<PartialBrief | null>(initial?.brief ?? null);
  const [sources, setSources] = useState<BriefSource[]>(initial?.sources ?? []);
  const [flags, setFlags] = useState<CitationFlag[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The window, region and context set the current briefing was written for.
  const [writtenFor, setWrittenFor] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  const enabled = useMemo(() => (researchAllowed ? contexts.filter((t) => t.enabled).map((t) => t.id) : []), [contexts, researchAllowed]);
  // Bounds rounded so a sub-pixel drift does not count as a new region.
  const bb = useMemo(() => (viewBounds ? (viewBounds.map((v) => Math.round(v * 100) / 100) as [number, number, number, number]) : null), [viewBounds]);
  const events = useMemo(() => {
    return inBounds(applyFilter(dataset, { ...EMPTY_FILTER, ...filter, timeRange: null, eventIds: null }), bb);
  }, [dataset, bb, filter]);
  const stats = useMemo(() => windowStats(dataset, win[0], win[1], events, bb), [dataset, win, events, bb]);
  const key = `${win[0]}:${win[1]}:${bb?.join(",") ?? ""}:${filter.categories?.join(",") ?? ""}:${filter.placeContains ?? ""}:${filter.recClasses?.join(",") ?? ""}:${filter.databases?.join(",") ?? ""}:${enabled.join(",")}`;
  // A shared briefing counts as written for the view it was shared from.
  const [seedKey] = useState(() => (initial ? key : null));
  const written = writtenFor ?? seedKey;
  const stale = !frozen && written !== null && written !== key;
  const onBriefRef = useRef(onBrief);
  useEffect(() => {
    onBriefRef.current = onBrief;
  }, [onBrief]);

  const analyze = async () => {
    abort.current?.abort();
    const ac = new AbortController();
    abort.current = ac;
    setBusy(true);
    setError(null);
    setBrief(null);
    setSources([]);
    setFlags([]);
    setWrittenFor(key);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ datasetId: dataset.id, from: win[0], to: win[1], bbox: bb, filter: { categories: filter.categories, placeContains: filter.placeContains, recClasses: filter.recClasses, databases: filter.databases }, contexts: enabled, via }),
        signal: ac.signal,
      });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({ error: `HTTP ${res.status}` }))).error);
      let got: BriefSource[] = [];
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const l of lines) {
          if (!l.trim()) continue;
          const msg = JSON.parse(l) as { sources?: BriefSource[]; brief?: PartialBrief; sig?: string; citationFlags?: CitationFlag[]; error?: string };
          if (msg.sources) {
            setSources(msg.sources);
            got = msg.sources;
          }
          if (msg.brief) setBrief(msg.brief);
          if (msg.citationFlags) setFlags(msg.citationFlags);
          if (msg.brief && msg.sig) onBriefRef.current?.({ brief: msg.brief as Brief, sources: got, sig: msg.sig, citationFlags: msg.citationFlags ?? [] });
          if (msg.error) setError(msg.error);
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") setError((err as Error).message);
    } finally {
      if (abort.current === ac) setBusy(false);
    }
  };

  // A briefing on open, then a fresh one whenever the window, the region or
  // the context set settles somewhere new: the reader never has to ask.
  const first = useRef(true);
  const empty = events.length === 0;
  useEffect(() => {
    if (frozen || key === written) return;
    onBriefRef.current?.(null);
    if (empty) {
      // Nothing in view: drop the old briefing rather than leave it standing
      // over a region it does not describe.
      abort.current?.abort();
      const t = setTimeout(() => {
        setBrief(null);
        setFlags([]);
        setBusy(false);
        setWrittenFor(key);
      }, 0);
      return () => clearTimeout(t);
    }
    const t = setTimeout(() => void analyze(), first.current ? 0 : 800);
    first.current = false;
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, empty, frozen]);

  const frozenFlags = useMemo(() => {
    if (!frozen || !initial?.brief || !isAstmBrief(initial.brief)) return [];
    return verifyBriefCitations(initial.brief, dataset).flags;
  }, [frozen, initial, dataset]);

  const toggle = (id: string) => onContexts(enabled.includes(id) ? enabled.filter((x) => x !== id) : [...enabled, id]);
  const shown = stale ? null : brief;
  const shownFlags = frozen ? frozenFlags : flags;
  const astm = shown && (shown.subjectProperty || shown.recs || shown.regulatoryRecords);
  const paragraphs = (typeof shown?.narrative === "string" ? shown.narrative : "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const cite = (n: number) => sources.find((s) => s.n === n);
  const withCites = (text: string) =>
    text.split(/(\[\d+\])/g).map((part, i) => {
      const m = /^\[(\d+)\]$/.exec(part);
      const src = m ? cite(Number(m[1])) : null;
      return src ? (
        <a key={i} href={src.url} target="_blank" rel="noreferrer" title={src.title} className="text-glow hover:underline">
          {part}
        </a>
      ) : (
        part
      );
    });

  const tabs = (
    <div className="flex overflow-hidden rounded-xl bg-ink/70 p-1 text-xs shadow-inner">
      <button onClick={() => setTab("analysis")} aria-pressed={tab === "analysis"} className={`flex-1 rounded-lg px-3 py-2 font-semibold transition ${tab === "analysis" ? "bg-glow text-ink shadow" : "text-mist hover:text-fog"}`}>
        Analysis
      </button>
      <button onClick={() => setTab("research")} aria-pressed={tab === "research"} className={`flex-1 rounded-lg px-3 py-2 font-semibold transition ${tab === "research" ? "bg-glow text-ink shadow" : "text-mist hover:text-fog"}`}>
        Research{enabled.length ? ` (${enabled.length} on)` : ""}
      </button>
    </div>
  );

  if (tab === "research") {
    return (
      <div className="space-y-3">
        {tabs}
        <div className="text-xs leading-relaxed text-mist">
          Selected topics are searched on the web for the dates and places on the map. Results are cited in the briefing.
          {contexts.length === 0 ? " No research topics were proposed for this story." : ""}
        </div>
        {!researchAllowed && contexts.length > 0 && (
          <a href="/pricing" className="flex items-center justify-between gap-3 rounded-xl border border-glow/40 bg-glow/5 px-3.5 py-3 text-xs text-fog hover:bg-glow/10">
            <span>Outside research is a Pro feature.</span>
            <span className="shrink-0 font-semibold text-glow">See Pro</span>
          </a>
        )}
        <div className="space-y-1.5">
          {contexts.map((t) => {
            const on = enabled.includes(t.id);
            return (
              <button key={t.id} disabled={!researchAllowed} onClick={() => toggle(t.id)} aria-pressed={on} className={`tile disabled:cursor-not-allowed disabled:opacity-50 flex w-full items-start gap-3 rounded-xl p-3.5 text-left transition ${on ? "" : "opacity-80 hover:opacity-100"}`} style={{ "--tint": on ? "var(--glow)" : "var(--ink-3)" } as React.CSSProperties}>
                <span className={`mt-0.5 flex h-4 w-7 shrink-0 items-center rounded-full p-0.5 transition ${on ? "bg-glow" : "bg-line"}`}>
                  <span className={`h-3 w-3 rounded-full bg-ink transition ${on ? "translate-x-3" : ""}`} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-semibold text-fog">{t.label}</span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-mist">{t.why}</span>
                  {t.sources.length > 0 && <span className="mt-1 block truncate text-[10px] text-dim">{t.sources.join(" · ")}</span>}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {tabs}
      <div className="text-xs text-mist">
        Risk summary for the records on the map from <b className="text-fog">{month(win[0])}</b> to <b className="text-fog">{month(win[1])}</b>
        {dataset.targetParcel?.address ? (
          <>
            {" "}
            at <b className="text-fog">{dataset.targetParcel.address}</b>
          </>
        ) : null}
        . Pan, zoom or move the window to change the view.
      </div>

      {shown?.headline ? (
        <div className="tile-verdict rounded-xl px-4 py-3.5 text-base font-semibold leading-snug text-ink">{shown.headline}</div>
      ) : empty ? (
        <div className="tile rounded-xl px-4 py-3 text-xs text-mist">No site records are on the map in this view.</div>
      ) : (
        <div className="tile flex items-center gap-3 rounded-xl px-4 py-3 text-xs text-mist">
          <ThinkingIcon size={24} />
          <span>
            <span className="font-medium text-fog">Thinking</span>
            <span className="mx-1.5 text-dim">·</span>
            {enabled.length ? "researching the web and reading the environmental records" : "reading the environmental records"}
          </span>
        </div>
      )}

      {shownFlags.length > 0 && !stale && (
        <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-3 text-xs text-amber-950">
          <div className="font-semibold">Citation checks</div>
          <ul className="mt-1.5 space-y-1">
            {shownFlags.map((f, i) => (
              <li key={`${f.path}-${i}`}>
                <span className="font-medium">{chipLabel(f.citation)}</span>
                <span className="text-amber-800"> — {f.reason}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {astm ? (
        <div className="space-y-4">
          <Section title="Subject Property" summary={shown?.subjectProperty?.summary} citations={shown?.subjectProperty?.citations} path="subjectProperty.citations" flags={shownFlags} onCitation={onCitation} withCites={withCites} />
          <Section title="Adjoining Properties" summary={shown?.adjoiningProperties?.summary} withCites={withCites}>
            <FindingList findings={shown?.adjoiningProperties?.findings} path="adjoiningProperties.findings" flags={shownFlags} onCitation={onCitation} />
          </Section>
          <section className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-dim">Regulatory Records Review</h3>
            {(shown?.regulatoryRecords ?? []).length === 0 && shown?.headline ? <p className="text-xs text-mist">No regulatory databases are summarized yet.</p> : null}
            {(shown?.regulatoryRecords ?? []).map((db, i) => (
              <div key={`${db.database ?? "db"}-${i}`} className="tile space-y-2 rounded-xl p-3.5">
                <div className="text-sm font-semibold text-fog">{db.database || "Database"}</div>
                {db.summary ? <p className="text-[13px] leading-relaxed text-fog">{withCites(db.summary)}</p> : null}
                <FindingList findings={db.findings} path={`regulatoryRecords[${i}].findings`} flags={shownFlags} onCitation={onCitation} />
              </div>
            ))}
          </section>
          <Section title="Historical Use Review" summary={shown?.historicalUse?.summary} withCites={withCites}>
            <FindingList findings={shown?.historicalUse?.findings} path="historicalUse.findings" flags={shownFlags} onCitation={onCitation} />
          </Section>
          <FindingSection title="Recognized Environmental Conditions" findings={shown?.recs} path="recs" flags={shownFlags} onCitation={onCitation} empty="No RECs identified in the records reviewed." ready={!!shown?.headline} />
          <FindingSection title="Historical RECs" findings={shown?.hrecs} path="hrecs" flags={shownFlags} onCitation={onCitation} empty="No HRECs identified in the records reviewed." ready={!!shown?.headline} />
          <FindingSection title="Controlled RECs" findings={shown?.crecs} path="crecs" flags={shownFlags} onCitation={onCitation} empty="No CRECs identified in the records reviewed." ready={!!shown?.headline} />
          <FindingSection title="De Minimis Conditions" findings={shown?.deMinimis} path="deMinimis" flags={shownFlags} onCitation={onCitation} empty="No de minimis conditions identified in the records reviewed." ready={!!shown?.headline} />
          <section className="space-y-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-wide text-dim">Data Gaps</h3>
            {(shown?.dataGaps ?? []).length === 0 && shown?.headline ? <p className="text-xs text-mist">No data gaps listed.</p> : null}
            {(shown?.dataGaps ?? []).map((g, i) => (
              <div key={i} className="tile space-y-2 rounded-xl p-3.5">
                {g.description ? <p className="text-[13px] leading-relaxed text-fog">{g.description}</p> : null}
                <CitationRow citations={g.citations} path={`dataGaps[${i}].citations`} flags={shownFlags} onCitation={onCitation} />
              </div>
            ))}
          </section>
          <FindingSection title="Orphan Sites" findings={shown?.orphanSites} path="orphanSites" flags={shownFlags} onCitation={onCitation} empty="No orphan sites listed." ready={!!shown?.headline} />
        </div>
      ) : paragraphs.length > 0 ? (
        <div className="space-y-3 text-[14px] leading-relaxed text-fog">
          {paragraphs.map((p, i) => (
            <p key={i}>{withCites(p)}</p>
          ))}
        </div>
      ) : null}

      {sources.length > 0 && !stale && (
        <div className="text-[10px] text-dim">
          Sources:{" "}
          {sources.map((s, i) => (
            <span key={s.n}>
              {i > 0 ? " · " : ""}
              <a href={s.url} target="_blank" rel="noreferrer" className="text-mist hover:text-fog hover:underline">
                [{s.n}] {s.title}
              </a>
            </span>
          ))}
        </div>
      )}

      {error && <div className="text-xs text-red-600">{error}</div>}
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-[10px] text-dim">
          {busy && <ThinkingIcon size={14} />}
          {busy ? "Writing" : stale ? "Updating for the new view" : stats.count ? `${events.length} records in view` : ""}
        </span>
        <button onClick={analyze} disabled={busy || empty} className="rounded-md border border-line px-3 py-1 text-xs text-mist hover:text-fog disabled:opacity-40">
          {busy ? "Analyzing" : "Analyze again"}
        </button>
      </div>
      {children}
    </div>
  );
}

function Section({
  title,
  summary,
  citations,
  path,
  flags,
  onCitation,
  withCites,
  children,
}: {
  title: string;
  summary?: string;
  citations?: DeepPartial<BriefCitation>[];
  path?: string;
  flags?: CitationFlag[];
  onCitation?: (citation: BriefCitation) => void;
  withCites: (text: string) => ReactNode;
  children?: ReactNode;
}) {
  return (
    <section className="space-y-2">
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-dim">{title}</h3>
      {summary ? <p className="text-[13px] leading-relaxed text-fog">{withCites(summary)}</p> : null}
      {citations && path && flags ? <CitationRow citations={citations} path={path} flags={flags} onCitation={onCitation} /> : null}
      {children}
    </section>
  );
}

function FindingSection({
  title,
  findings,
  path,
  flags,
  onCitation,
  empty,
  ready,
}: {
  title: string;
  findings?: DeepPartial<BriefFinding>[];
  path: string;
  flags: CitationFlag[];
  onCitation?: (citation: BriefCitation) => void;
  empty: string;
  ready: boolean;
}) {
  return (
    <section className="space-y-2">
      <h3 className="text-[11px] font-semibold uppercase tracking-wide text-dim">{title}</h3>
      {(findings ?? []).length === 0 && ready ? <p className="text-xs text-mist">{empty}</p> : null}
      <FindingList findings={findings} path={path} flags={flags} onCitation={onCitation} />
    </section>
  );
}

function FindingList({
  findings,
  path,
  flags,
  onCitation,
}: {
  findings?: DeepPartial<BriefFinding>[];
  path: string;
  flags: CitationFlag[];
  onCitation?: (citation: BriefCitation) => void;
}) {
  if (!findings?.length) return null;
  return (
    <div className="space-y-2">
      {findings.map((f, i) => (
        <article key={`${path}-${i}`} className="rounded-xl border border-line bg-ink-2 px-3.5 py-3">
          <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
            <h4 className="text-sm font-semibold text-fog">{f.title || "Finding"}</h4>
            {f.recClass ? <span title={recHint(f.recClass)} className="rounded-full bg-ink-3 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-mist">{recLabel(f.recClass)}</span> : null}
          </div>
          <div className="mt-1 text-[11px] text-mist">
            {[f.distance, f.direction, f.dates, f.database].filter(Boolean).join(" · ")}
          </div>
          {f.summary ? <p className="mt-1.5 text-[13px] leading-relaxed text-fog">{f.summary}</p> : null}
          <CitationRow citations={f.citations} path={`${path}[${i}].citations`} flags={flags} onCitation={onCitation} />
        </article>
      ))}
    </div>
  );
}

function CitationRow({
  citations,
  path,
  flags,
  onCitation,
}: {
  citations?: DeepPartial<BriefCitation>[];
  path: string;
  flags: CitationFlag[];
  onCitation?: (citation: BriefCitation) => void;
}) {
  if (!citations?.length) return null;
  return (
    <div className="mt-2 flex flex-wrap gap-1.5">
      {citations.map((c, i) => {
        const citation = {
          eventId: c.eventId ?? null,
          document: c.document ?? "",
          page: c.page ?? null,
          table: c.table ?? null,
          section: c.section ?? null,
          quote: c.quote ?? null,
        } satisfies BriefCitation;
        const failed = flags.some((f) => f.path === `${path}[${i}]`);
        const className = `rounded-full border px-2 py-0.5 text-[10px] ${failed ? "border-amber-400 bg-amber-50 text-amber-950" : "border-line bg-ink text-mist"} ${onCitation ? "hover:border-glow hover:text-fog" : ""}`;
        const title = [citation.quote, failed ? flags.find((f) => f.path === `${path}[${i}]`)?.reason : null].filter(Boolean).join(" — ");
        if (onCitation) {
          return (
            <button key={`${path}-${i}`} type="button" title={title || chipLabel(citation)} onClick={() => onCitation(citation)} className={className}>
              {chipLabel(citation)}
            </button>
          );
        }
        return (
          <span key={`${path}-${i}`} title={title || chipLabel(citation)} className={className}>
            {chipLabel(citation)}
          </span>
        );
      })}
    </div>
  );
}
