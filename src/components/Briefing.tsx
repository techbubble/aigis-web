"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { ContextTopic, Dataset } from "@/lib/types";
import type { Brief, BriefSource } from "@/lib/ai/brief";
import { windowStats } from "@/lib/analysis/window";
import { inBounds, type Filter } from "./explorer-state";
import { ThinkingIcon } from "./ThinkingIcon";

const month = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

type Partial<T> = { [K in keyof T]?: T[K] extends (infer U)[] ? Partial<U>[] : T[K] extends object ? Partial<T[K]> : T[K] };
type PartialBrief = Partial<Brief>;

// The analysis of the map: a streamed headline and narrative about what
// happened in the area on the map during the selected window.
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
  // none), so the view can be shared with it.
  onBrief?: (b: { brief: Brief; sources: BriefSource[]; sig: string } | null) => void;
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
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // The window, region and context set the current briefing was written for.
  const [writtenFor, setWrittenFor] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  const enabled = useMemo(() => (researchAllowed ? contexts.filter((t) => t.enabled).map((t) => t.id) : []), [contexts, researchAllowed]);
  // Bounds rounded so a sub-pixel drift does not count as a new region.
  const bb = useMemo(() => (viewBounds ? (viewBounds.map((v) => Math.round(v * 100) / 100) as [number, number, number, number]) : null), [viewBounds]);
  const events = useMemo(() => {
    const pc = filter.placeContains?.toLowerCase() ?? null;
    const cats = filter.categories ? new Set(filter.categories.map((c) => c.toLowerCase())) : null;
    return inBounds(dataset.events, bb).filter((e) => (!cats || cats.has(e.category)) && (!pc || e.place.toLowerCase().includes(pc)));
  }, [dataset, bb, filter.categories, filter.placeContains]);
  const stats = useMemo(() => windowStats(dataset, win[0], win[1], events, bb), [dataset, win, events, bb]);
  const key = `${win[0]}:${win[1]}:${bb?.join(",") ?? ""}:${filter.categories?.join(",") ?? ""}:${filter.placeContains ?? ""}:${enabled.join(",")}`;
  // A shared briefing counts as written for the view it was shared from.
  const [seedKey] = useState(() => (initial ? key : null));
  const written = writtenFor ?? seedKey;
  const stale = written !== null && written !== key;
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
    setWrittenFor(key);
    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ datasetId: dataset.id, from: win[0], to: win[1], bbox: bb, filter: { categories: filter.categories, placeContains: filter.placeContains }, contexts: enabled, via }),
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
          const msg = JSON.parse(l) as { sources?: BriefSource[]; brief?: PartialBrief; sig?: string; error?: string };
          if (msg.sources) {
            setSources(msg.sources);
            got = msg.sources;
          }
          if (msg.brief) setBrief(msg.brief);
          if (msg.brief && msg.sig) onBriefRef.current?.({ brief: msg.brief as Brief, sources: got, sig: msg.sig });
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
  const empty = stats.count === 0;
  useEffect(() => {
    if (frozen || key === written) return;
    onBriefRef.current?.(null);
    if (empty) {
      // Nothing in view: drop the old briefing rather than leave it standing
      // over a region and window it does not describe.
      abort.current?.abort();
      const t = setTimeout(() => {
        setBrief(null);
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

  const toggle = (id: string) => onContexts(enabled.includes(id) ? enabled.filter((x) => x !== id) : [...enabled, id]);
  const shown = stale ? null : brief;
  const paragraphs = (typeof shown?.narrative === "string" ? shown.narrative : "").split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  const cite = (n: number) => sources.find((s) => s.n === n);
  // Citation markers like [2] become links to the source.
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
        The area on the map from <b className="text-fog">{month(win[0])}</b> to <b className="text-fog">{month(win[1])}</b>. Pan, zoom or move the window to change it.
      </div>

      {/* The verdict */}
      {shown?.headline ? (
        <div className="tile-verdict rounded-xl px-4 py-3.5 text-base font-semibold leading-snug text-ink">{shown.headline}</div>
      ) : empty ? (
        <div className="tile rounded-xl px-4 py-3 text-xs text-mist">Nothing on the map is dated inside this window.</div>
      ) : (
        <div className="tile flex items-center gap-3 rounded-xl px-4 py-3 text-xs text-mist">
          <ThinkingIcon size={24} />
          <span>
            <span className="font-medium text-fog">Thinking</span>
            <span className="mx-1.5 text-dim">·</span>
            {enabled.length ? "researching the web and reading the reports" : "reading the reports"}
          </span>
        </div>
      )}

      {paragraphs.length > 0 && (
        <div className="space-y-3 text-[14px] leading-relaxed text-fog">
          {paragraphs.map((p, i) => (
            <p key={i}>{withCites(p)}</p>
          ))}
        </div>
      )}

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
          {busy ? "Writing" : stale ? "Updating for the new view" : ""}
        </span>
        <button onClick={analyze} disabled={busy || empty} className="rounded-md border border-line px-3 py-1 text-xs text-mist hover:text-fog disabled:opacity-40">
          {busy ? "Analyzing" : "Analyze again"}
        </button>
      </div>
      {children}
    </div>
  );
}
