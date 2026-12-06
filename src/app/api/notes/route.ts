import { loadNotes, saveNotes } from "@/lib/notes";
import { canView, getSession } from "@/lib/tenancy";
import { hasFeature } from "@/lib/plans";
import { loadDataset } from "@/lib/store";

export const dynamic = "force-dynamic";
const idOk = (id: unknown): id is string => typeof id === "string" && /^[a-zA-Z0-9_-]+$/.test(id);

// GET /api/notes?dataset=<id> -> { notes, allowed }: the reader's notes and
// their team's shared notes on a story. Notes are a Pro feature.
export async function GET(req: Request) {
  const s = await getSession();
  if (!s?.org) return Response.json({ notes: [], allowed: false });
  const id = new URL(req.url).searchParams.get("dataset");
  if (!idOk(id)) return Response.json({ error: "dataset required" }, { status: 400 });
  const allowed = hasFeature(s.org.plan, "notes");
  return Response.json({ notes: allowed ? await loadNotes(id, s.org.id, s.user.email) : [], allowed }, { headers: { "cache-control": "no-store" } });
}

// PUT /api/notes { datasetId, notes } replaces the reader's own notes on a story.
export async function PUT(req: Request) {
  const s = await getSession();
  if (!s?.org) return Response.json({ error: "Sign in to keep notes" }, { status: 401 });
  if (!hasFeature(s.org.plan, "notes")) return Response.json({ error: "Notes are part of Pro.", code: "pro" }, { status: 403 });
  const body = (await req.json().catch(() => null)) as { datasetId?: unknown; notes?: unknown } | null;
  if (!idOk(body?.datasetId) || !Array.isArray(body.notes)) return Response.json({ error: "datasetId and notes required" }, { status: 400 });
  const ds = await loadDataset(body.datasetId);
  if (!ds || !canView(ds, s)) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ notes: await saveNotes(body.datasetId, s.org.id, s.user.email, body.notes) });
}
