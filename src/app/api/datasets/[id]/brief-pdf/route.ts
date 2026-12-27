import { validateBrief, verifyBriefCitations } from "@/lib/esa/verify";
import { briefPdfFilename, renderBriefPdf } from "@/lib/esa/pdf";
import { loadDataset } from "@/lib/store";
import { canView, getSession, viewerOf } from "@/lib/tenancy";
import { viewGrants } from "@/lib/views";
import type { BriefCitation, CitationFlag } from "@/lib/ai/brief";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function asCitation(raw: unknown): BriefCitation | null {
  if (!raw || typeof raw !== "object") return null;
  const c = raw as Record<string, unknown>;
  if (typeof c.document !== "string") return null;
  return {
    eventId: typeof c.eventId === "string" ? c.eventId : null,
    document: c.document,
    page: typeof c.page === "number" && Number.isFinite(c.page) ? c.page : null,
    table: typeof c.table === "string" ? c.table : null,
    section: typeof c.section === "string" ? c.section : null,
    quote: typeof c.quote === "string" ? c.quote : null,
  };
}

function parseClientFlags(raw: unknown): CitationFlag[] {
  if (!Array.isArray(raw)) return [];
  const out: CitationFlag[] = [];
  for (const item of raw) {
    if (!item || typeof item !== "object") continue;
    const f = item as Record<string, unknown>;
    const citation = asCitation(f.citation);
    if (typeof f.path !== "string" || typeof f.reason !== "string" || !citation) continue;
    out.push({ path: f.path, citation, reason: f.reason });
  }
  return out;
}

function flagKey(f: CitationFlag): string {
  return `${f.path}|${f.reason}|${f.citation.document}|${f.citation.page ?? ""}|${f.citation.eventId ?? ""}`;
}

function mergeFlags(server: CitationFlag[], client: CitationFlag[]): CitationFlag[] {
  const seen = new Set<string>();
  const out: CitationFlag[] = [];
  for (const f of [...server, ...client]) {
    const k = flagKey(f);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(f);
  }
  return out;
}

// POST /api/datasets/:id/brief-pdf  { brief, citationFlags?, via? }
// -> application/pdf of the Phase I ESA briefing the consultant is viewing.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const body = (await req.json().catch(() => null)) as { brief?: unknown; citationFlags?: unknown; via?: unknown } | null;
  if (!body || body.brief == null) return Response.json({ error: "brief required" }, { status: 400 });

  const parsed = validateBrief(body.brief);
  if (!parsed.ok) return Response.json({ error: parsed.error }, { status: 400 });

  const session = await getSession().catch(() => null);
  const via = typeof body.via === "string" ? body.via : new URL(req.url).searchParams.get("via");
  const grant = await viewGrants(via, id);
  const ds = await loadDataset(id, viewerOf(session, grant));
  if (!ds) return Response.json({ error: "Not found" }, { status: 404 });
  if (ds.id !== "demo-phase-i" && !canView(ds, session) && !grant) return Response.json({ error: "Not found" }, { status: 404 });

  const verified = verifyBriefCitations(parsed.brief, ds);
  const citationFlags = mergeFlags(verified.flags, parseClientFlags(body.citationFlags));
  const pdf = await renderBriefPdf({ dataset: ds, brief: parsed.brief, citationFlags });
  const filename = briefPdfFilename(ds.name);

  return new Response(new Uint8Array(pdf), {
    headers: {
      "content-type": "application/pdf",
      "content-disposition": `attachment; filename="${filename}"`,
      "cache-control": "no-store",
    },
  });
}
