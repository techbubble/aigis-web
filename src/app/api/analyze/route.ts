import { Output, streamText } from "ai";
import { MODELS } from "@/lib/ai/models";
import { BriefSchema, type BriefSource } from "@/lib/ai/brief";
import { research, researchQuestion, type ResearchNote } from "@/lib/ai/research";
import { describeForNarrative, windowStats } from "@/lib/analysis/window";
import { loadDataset } from "@/lib/store";
import { signData } from "@/lib/auth";
import { canView, getSession } from "@/lib/tenancy";
import { hasFeature } from "@/lib/plans";
import { viewGrants } from "@/lib/views";
import { loadNotes } from "@/lib/notes";
import { noteVisible } from "@/lib/share-types";
import { applyFilter, EMPTY_FILTER, inBounds, type Filter } from "@/components/explorer-state";

export const maxDuration = 120;
export const dynamic = "force-dynamic";

const day = (t: number) => new Date(t).toISOString().slice(0, 10);

// POST /api/analyze { datasetId, from, to, bbox?, filter?, contexts? } -> a
// briefing on the events inside the time window and the map region (bbox is
// what the map shows), streamed as NDJSON: first {"sources": [...]} for the
// citations, then {"brief": <partial Brief>} lines as the object grows, and
// {"error": "..."} if it stops. The briefing is a headline and a narrative
// written from each place's readings over the window and the statements the
// reports make about it.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { datasetId?: string; from?: number; to?: number; bbox?: number[] | null; filter?: Partial<Filter>; contexts?: string[]; via?: string } | null;
  if (!body?.datasetId || typeof body.from !== "number" || typeof body.to !== "number") return Response.json({ error: "datasetId, from and to required" }, { status: 400 });
  const ds = await loadDataset(body.datasetId);
  if (!ds) return Response.json({ error: "Dataset not found" }, { status: 404 });
  const session = await getSession().catch(() => null);
  if (!canView(ds, session) && !(await viewGrants(body.via, ds.id))) return Response.json({ error: "Dataset not found" }, { status: 404 });
  const pro = hasFeature(session?.org?.plan, "research");

  const filter: Filter = { ...EMPTY_FILTER, ...(body.filter ?? {}), timeRange: null };
  const bbox = Array.isArray(body.bbox) && body.bbox.length === 4 && body.bbox.every((n) => typeof n === "number") ? (body.bbox as [number, number, number, number]) : null;
  const events = inBounds(applyFilter(ds, filter), bbox);
  const stats = windowStats(ds, body.from, body.to, events, bbox);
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
  if (topics.length && stats.count > 0) {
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

  const system = `You are a commercial real estate research analyst writing for brokers, investors and lenders. The reader has selected a time window on a map of "${ds.name}"${bbox ? " and is looking at one area of it" : ""}. Write what happened in that area during that window.

The data below gives, for each place and metric (vacancy, asking rent, absorption, construction and so on), where it stood when the window opened, where it ended, and its high and low inside the window, followed by statements from market reports dated in the window.

Write a headline and a narrative of three or four paragraphs. The first paragraph states the main development across the area with its figures. The next paragraphs cover how the places differed: which submarkets moved most in each direction, by how much, and between which dates; how property types compared; and what the reports state about leasing, sales, construction and the reasons they give. Use the actual readings (percentages, dollars per square foot, square feet), with place names and dates. Medians describe the typical place. Never mention events, data points, counts of records or the dataset itself. A cause may be stated only when a report in the data states it; attribute it to that report. ${notesText ? "Where research notes are given, use their facts and cite them inline as [n]. " : ""}${mineText ? "The reader's own notes are given; where the data confirms or contradicts a note, say which, briefly. " : ""}

Write dates as quarters (3Q 2026) or months (September 2026), never as numeric dates. Never write that something is not stated or not known. The headline must agree with the narrative's figures. Describe movement only with figures: no words such as sharply, significantly, notably, dramatically, comparatively, contained, strong, weak, healthy, improved or deteriorated. Rules: every figure must come from the data or the notes. No speculation, opinions, adjectives of judgment, recommendations, suggestions or questions. No lists, headings or markdown. American spelling. No preamble.`;

  const prompt = `Area and window data:\n${describeForNarrative(events, body.from, body.to)}${mineText ? `\n\nThe reader's notes:\n${mineText}` : ""}${notesText ? `\n\nResearch notes from outside sources (${topics.map((t) => t.label).join("; ")}):\n${notesText}` : ""}`;

  const result = streamText({ model: MODELS.chat, system, prompt, reasoning: "medium", output: Output.object({ schema: BriefSchema }) });
  const stream = new ReadableStream<Uint8Array>({
    async start(ctl) {
      const enc = new TextEncoder();
      const line = (o: unknown) => ctl.enqueue(enc.encode(JSON.stringify(o) + "\n"));
      line({ sources: cites });
      try {
        for await (const partial of result.partialOutputStream) line({ brief: partial });
        // The finished briefing, signed so it can be shared as written.
        const final = await result.output;
        line({ brief: final, sig: signData("brief", JSON.stringify({ d: ds.id, b: final, s: cites })) });
      } catch (err) {
        line({ error: (err as Error).message });
      }
      ctl.close();
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-store" } });
}
