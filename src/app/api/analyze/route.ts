import { Output, streamText } from "ai";
import { MODELS } from "@/lib/ai/models";
import { BriefSchema, briefSystem, describeEsaEvents, finalizeBrief, type BriefSource } from "@/lib/ai/brief";
import { research, researchQuestion, type ResearchNote } from "@/lib/ai/research";
import { describeForNarrative, windowStats } from "@/lib/analysis/window";
import { parcelFromDataset } from "@/lib/esa/astm";
import { validateBrief, verifyBriefCitations } from "@/lib/esa/verify";
import { loadDataset } from "@/lib/store";
import { signData } from "@/lib/auth";
import { canView, getSession, viewerOf } from "@/lib/tenancy";
import { hasFeature } from "@/lib/plans";
import { viewGrants } from "@/lib/views";
import { loadNotes } from "@/lib/notes";
import { noteVisible } from "@/lib/share-types";
import { applyFilter, EMPTY_FILTER, inBounds, type Filter } from "@/components/explorer-state";

export const maxDuration = 120;
export const dynamic = "force-dynamic";

const day = (t: number) => new Date(t).toISOString().slice(0, 10);

// POST /api/analyze { datasetId, from, to, bbox?, filter?, contexts? } -> an
// ASTM E1527-21 Phase I ESA briefing on the events in the map region,
// streamed as NDJSON: first {"sources": [...]} for outside-research
// citations, then {"brief": <partial Brief>} lines as the object grows, then
// {"brief", "sig", "citationFlags"} on the finished line, and {"error": "..."}
// if it stops. citationFlags lists claims whose citation does not resolve to
// an event or page in the project.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { datasetId?: string; from?: number; to?: number; bbox?: number[] | null; filter?: Partial<Filter>; contexts?: string[]; via?: string } | null;
  if (!body?.datasetId || typeof body.from !== "number" || typeof body.to !== "number") return Response.json({ error: "datasetId, from and to required" }, { status: 400 });
  const session = await getSession().catch(() => null);
  const grant = await viewGrants(body.via, body.datasetId);
  const ds = await loadDataset(body.datasetId, viewerOf(session, grant));
  if (!ds) return Response.json({ error: "Dataset not found" }, { status: 404 });
  if (ds.id === "demo-phase-i") {
    const { demoBrief } = await import("@/lib/demo/package");
    const brief = demoBrief();
    const stream = new ReadableStream<Uint8Array>({
      start(ctl) {
        const line = (o: unknown) => ctl.enqueue(new TextEncoder().encode(JSON.stringify(o) + "\n"));
        line({ sources: [] });
        line({ brief, citationFlags: [], sig: "demo" });
        ctl.close();
      },
    });
    return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
  }
  if (!canView(ds, session) && !grant) return Response.json({ error: "Dataset not found" }, { status: 404 });
  const pro = hasFeature(session?.org?.plan, "research");

  const filter: Filter = { ...EMPTY_FILTER, ...(body.filter ?? {}), timeRange: null };
  const bbox = Array.isArray(body.bbox) && body.bbox.length === 4 && body.bbox.every((n) => typeof n === "number") ? (body.bbox as [number, number, number, number]) : null;
  const events = inBounds(applyFilter(ds, filter), bbox);
  const stats = windowStats(ds, body.from, body.to, events, bbox);
  const parcel = parcelFromDataset(ds);
  // Outside research costs a model call per topic: a Pro feature.
  const enabled = new Set(pro ? body.contexts ?? [] : []);
  const topics = (ds.contexts ?? []).filter((t) => enabled.has(t.id)).slice(0, 3);

  // The reader's own notes on this window and region: their observations,
  // which the briefing may connect to the data but never treats as data.
  const org = session?.org && hasFeature(session.org.plan, "notes") ? session.org : null;
  const inBox = (n: { lng: number; lat: number }) => !bbox || (n.lng >= bbox[0] && n.lng <= bbox[2] && n.lat >= bbox[1] && n.lat <= bbox[3]);
  const mine = org ? (await loadNotes(ds.id, org.id, session!.user.email).catch(() => [])).filter((n) => n.text.trim() && noteVisible(n, body.from!, body.to!) && inBox(n)).slice(0, 20) : [];
  const mineText = mine.map((n) => `- (${n.lat.toFixed(3)}, ${n.lng.toFixed(3)}; ${day(n.from)} to ${day(n.to)}) ${n.text.trim().replace(/\s+/g, " ").slice(0, 400)}`).join("\n");

  let notes: ResearchNote[] = [];
  if (topics.length && events.length > 0) {
    const ctx = {
      name: ds.name,
      from: day(stats.from),
      to: day(stats.to),
      places: stats.byPlace.map((p) => p.name),
      categories: stats.byCategory.map((c) => c.name),
    };
    notes = (await Promise.allSettled(topics.map((t) => research(t, researchQuestion(t, ctx))))).flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
  }

  const cites: BriefSource[] = [];
  const notesText = notes
    .map((n) => {
      const refs = n.sources.slice(0, 4).map((s) => {
        cites.push({ n: cites.length + 1, ...s });
        return `[${cites.length}]`;
      });
      return `### ${n.topic} ${refs.join("")}\n${n.text}`;
    })
    .join("\n\n");

  const parcelName = parcel?.address || parcel?.parcelId || null;
  const system = briefSystem({ name: ds.name, area: !!bbox, notes: !!notesText, mine: !!mineText, parcel: parcelName });

  const prompt = [
    describeEsaEvents(events, ds),
    `\nSupporting window statistics (counts only; the briefing itself follows ASTM E1527-21):\n${describeForNarrative(events, body.from, body.to)}`,
    mineText ? `\nThe reader's notes:\n${mineText}` : "",
    notesText ? `\nResearch notes from outside sources (${topics.map((t) => t.label).join("; ")}):\n${notesText}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const result = streamText({ model: MODELS.chat, system, prompt, reasoning: "medium", output: Output.object({ schema: BriefSchema }) });
  const stream = new ReadableStream<Uint8Array>({
    async start(ctl) {
      const enc = new TextEncoder();
      const line = (o: unknown) => ctl.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      line({ sources: cites });
      try {
        for await (const partial of result.partialOutputStream) line({ brief: partial });
        const raw = await result.output;
        const checked = validateBrief(raw);
        if (!checked.ok) {
          line({ error: checked.error });
        } else {
          const brief = finalizeBrief(checked.brief);
          const { flags } = verifyBriefCitations(brief, ds);
          line({
            brief,
            citationFlags: flags,
            sig: signData("brief", JSON.stringify({ d: ds.id, b: brief, s: cites })),
          });
        }
      } catch (err) {
        line({ error: (err as Error).message });
      }
      ctl.close();
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}
