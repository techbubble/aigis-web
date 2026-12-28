"use client";

import { useEffect, useMemo, useState } from "react";

type Citation = { documentId: string | null; documentName: string | null; page: number | null; quote: string | null };
type Alias = { id: string; aliasKind: string; rawValue: string; validFrom: string | null; confidence: number };
type Entity = { id: string; canonicalName: string; entityKind: string };
type Site = { id: string; canonicalName: string; rawAddress: string | null; parcelId: string | null };
type Finding = {
  finding: {
    id: string;
    title: string;
    summary: string;
    findingType: string;
    contaminant: string | null;
    media: string | null;
    dateFrom: string | null;
    sourceDocumentName: string | null;
  };
  distanceMeters: number;
  distanceMiles: number;
  site: Site | null;
  entities: Entity[];
  aliases: Alias[];
  citation: Citation;
};
type NearbyResponse = { radiusMiles: number; findings: Finding[]; error?: string };

const TYPE_LABEL: Record<string, string> = {
  phase_i: "Phase I",
  phase_ii: "Phase II",
  soil_boring: "Soil boring",
  groundwater: "Groundwater",
  plume: "Plume",
  rec: "REC",
  ust: "UST",
  other: "Finding",
};

// Prior work this firm already holds near a target parcel. Self-contained:
// it asks the org-scoped nearby API and cites each hit back to the report.
export function PriorFirmFindingsPanel({
  lat,
  lng,
  place,
  storyId,
  enabled = true,
  demo = false,
  onCitation,
}: {
  lat: number;
  lng: number;
  place?: string;
  storyId?: string;
  enabled?: boolean;
  demo?: boolean;
  onCitation?: (citation: { document: string; page?: number | null; quote?: string | null; docId?: string | null }) => void;
}) {
  const [radiusMiles, setRadiusMiles] = useState(1);
  const [result, setResult] = useState<{ query: string; data: NearbyResponse | null; error: string | null } | null>(null);
  const [openId, setOpenId] = useState<string | null>(null);
  const [indexing, setIndexing] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [reload, setReload] = useState(0);

  const query = useMemo(() => {
    const p = new URLSearchParams({ lat: String(lat), lng: String(lng), radiusMiles: String(radiusMiles) });
    if (demo) p.set("demo", "1");
    return `/api/graph/nearby?${p}`;
  }, [lat, lng, radiusMiles, demo]);
  const requestKey = `${query}#${reload}`;
  const loading = enabled && result?.query !== requestKey;
  const data = result?.query === requestKey ? result.data : null;
  const error = result?.query === requestKey ? result.error : null;

  useEffect(() => {
    if (!enabled) return;
    let live = true;
    fetch(query)
      .then(async (r) => {
        const j = (await r.json().catch(() => ({}))) as NearbyResponse;
        if (!live) return;
        if (!r.ok) {
          setResult({ query: requestKey, data: { radiusMiles, findings: [] }, error: j.error || (r.status === 401 ? "Sign in to see prior firm findings" : "Could not load prior findings") });
          return;
        }
        setResult({ query: requestKey, data: j, error: null });
      })
      .catch(() => {
        if (live) setResult({ query: requestKey, data: null, error: "Could not load prior findings" });
      });
    return () => {
      live = false;
    };
  }, [enabled, query, requestKey, radiusMiles]);

  const indexStory = async () => {
    if (!storyId || indexing) return;
    setIndexing(true);
    try {
      const res = await fetch("/api/graph/index", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ storyId }) });
      if (res.ok) setReload((n) => n + 1);
    } finally {
      setIndexing(false);
    }
  };

  if (!enabled) return null;

  const findings = data?.findings ?? [];
  const aliases = uniqueAliases(findings);

  return (
    <aside
      className="pointer-events-auto absolute top-28 right-3 z-30 flex max-h-[min(38vh,340px)] w-[min(300px,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-xl border border-line bg-ink/95 shadow-2xl backdrop-blur md:top-16 md:right-[468px]"
      aria-label="Prior firm findings"
    >
      <div className="flex items-start gap-2 border-b border-line px-3 py-2.5">
        <div className="min-w-0 flex-1">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-dim">Prior firm findings</div>
          <div className="truncate text-sm font-medium text-fog">{place || `${lat.toFixed(4)}, ${lng.toFixed(4)}`}</div>
        </div>
        <label className="flex items-center gap-1 text-[11px] text-mist">
          <span className="sr-only">Search radius</span>
          <select
            value={radiusMiles}
            onChange={(e) => setRadiusMiles(Number(e.target.value))}
            className="rounded border border-line bg-ink-2 px-1.5 py-0.5 text-[11px] text-fog"
          >
            <option value={0.5}>0.5 mi</option>
            <option value={1}>1.0 mi</option>
            <option value={2}>2.0 mi</option>
          </select>
        </label>
        <button onClick={() => setCollapsed((v) => !v)} className="rounded px-1.5 py-0.5 text-xs text-mist hover:bg-ink-3 hover:text-fog" aria-expanded={!collapsed}>
          {collapsed ? "Show" : "Hide"}
        </button>
      </div>

      {!collapsed && (
        <div className="scroll-thin min-h-0 flex-1 overflow-auto px-3 py-2 text-sm">
          {loading && <p className="text-xs text-dim">Searching this firm&apos;s prior reports…</p>}
          {error && <p className="text-xs text-mist">{error}</p>}
          {!loading && !error && findings.length === 0 && (
            <div className="space-y-2">
              <p className="text-xs leading-relaxed text-mist">No earlier findings from this firm within {radiusMiles.toFixed(1)} mi. Index this organization&apos;s reports to search prior site reviews, soil borings, and groundwater hits.</p>
              {storyId && (
                <button onClick={() => void indexStory()} disabled={indexing} className="rounded-md border border-line bg-ink-2 px-2.5 py-1.5 text-xs text-fog hover:bg-ink-3 disabled:opacity-60">
                  {indexing ? "Indexing…" : "Index this story"}
                </button>
              )}
            </div>
          )}

          {aliases.length > 0 && (
            <div className="mb-3">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-dim">Resolved aliases</div>
              <div className="mt-1.5 flex flex-wrap gap-1">
                {aliases.map((a) => (
                  <span key={a} className="rounded border border-line bg-ink-2 px-1.5 py-0.5 text-[11px] text-mist">
                    {a}
                  </span>
                ))}
              </div>
            </div>
          )}

          <ul className="space-y-2">
            {findings.map((hit) => {
              const open = openId === hit.finding.id;
              return (
                <li key={hit.finding.id} className="rounded-lg border border-line bg-ink-2 p-2.5">
                  <button onClick={() => setOpenId(open ? null : hit.finding.id)} className="block w-full text-left">
                    <div className="flex items-center gap-2">
                      <span className="rounded bg-glow/10 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-glow">
                        {TYPE_LABEL[hit.finding.findingType] ?? hit.finding.findingType}
                      </span>
                      <span className="ml-auto font-mono text-[10px] text-dim">{hit.distanceMiles < 0.1 ? `${Math.round(hit.distanceMeters)} m` : `${hit.distanceMiles.toFixed(2)} mi`}</span>
                    </div>
                    <div className="mt-1 text-sm font-medium text-fog">{hit.finding.title}</div>
                    <div className="mt-0.5 text-[11px] text-mist">
                      {[hit.finding.contaminant, hit.finding.media, hit.finding.dateFrom, hit.site?.rawAddress || hit.site?.canonicalName].filter(Boolean).join(" · ")}
                    </div>
                  </button>
                  {open && (
                    <div className="mt-2 space-y-1.5 border-t border-line pt-2 text-xs text-mist">
                      {hit.finding.summary && <p className="leading-relaxed">{hit.finding.summary}</p>}
                      {hit.entities.length > 0 && (
                        <p>
                          Entities: {hit.entities.map((e) => e.canonicalName).join(", ")}
                        </p>
                      )}
                      {hit.aliases.length > 0 && (
                        <p>
                          Also known as: {hit.aliases.map((a) => a.rawValue).join("; ")}
                        </p>
                      )}
                      <CitationLine citation={hit.citation} fallbackName={hit.finding.sourceDocumentName} onCitation={onCitation} />
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </aside>
  );
}

function CitationLine({
  citation,
  fallbackName,
  onCitation,
}: {
  citation: Citation;
  fallbackName: string | null;
  onCitation?: (citation: { document: string; page?: number | null; quote?: string | null; docId?: string | null }) => void;
}) {
  const name = citation.documentName || fallbackName || "Prior report";
  const page = citation.page != null ? `, p. ${citation.page}` : "";
  return (
    <button
      type="button"
      className="block w-full text-left"
      onClick={() => onCitation?.({ document: name, page: citation.page, quote: citation.quote, docId: citation.documentId })}
    >
      <div className="font-medium text-fog">
        {name}
        {page}
      </div>
      {citation.quote && <blockquote className="mt-1 border-l-2 border-line pl-2 italic leading-relaxed">{citation.quote}</blockquote>}
    </button>
  );
}

function uniqueAliases(findings: Finding[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const hit of findings) {
    for (const a of hit.aliases) {
      const key = a.rawValue.trim();
      if (!key || seen.has(key.toLowerCase())) continue;
      seen.add(key.toLowerCase());
      out.push(key);
    }
  }
  return out.slice(0, 12);
}
