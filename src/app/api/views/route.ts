import { verifyData } from "@/lib/auth";
import { canView, getSession, orgPlan } from "@/lib/tenancy";
import { hasFeature } from "@/lib/plans";
import { loadDataset } from "@/lib/store";
import { loadNotes } from "@/lib/notes";
import { newViewId, saveView, viewGrants } from "@/lib/views";
import { noteVisible, type SharedView } from "@/lib/share-types";
import type { Brief, BriefSource } from "@/lib/ai/brief";
import { PERIODS, type Period } from "@/lib/period";

export const dynamic = "force-dynamic";

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);
const nums = (v: unknown, n: number): v is number[] => Array.isArray(v) && v.length === n && v.every(num);
const strs = (v: unknown, max: number): string[] | null => (Array.isArray(v) ? v.filter((s): s is string => typeof s === "string").slice(0, max).map((s) => s.slice(0, 200)) : null);

// POST /api/views { datasetId, camera, bbox, window, ... , brief?, sources?, sig? }
// -> { id, url }. Stores the view someone is looking at so a link opens it
// exactly. The briefing is kept only with the signature /api/analyze gave it,
// so a link can never carry text Telligis did not write. The sharer's notes
// in view are copied from their saved notes, not from the request.
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b || typeof b.datasetId !== "string") return Response.json({ error: "datasetId required" }, { status: 400 });
  const ds = await loadDataset(b.datasetId);
  if (!ds) return Response.json({ error: "Story not found" }, { status: 404 });
  const cam = b.camera as Record<string, unknown> | undefined;
  if (!cam || !num(cam.longitude) || !num(cam.latitude) || !num(cam.zoom) || !nums(b.bbox, 4) || !nums(b.window, 2)) return Response.json({ error: "camera, bbox and window required" }, { status: 400 });
  const f = (b.filter ?? {}) as Record<string, unknown>;
  const bbox = b.bbox as [number, number, number, number];
  const win = b.window as [number, number];
  const session = await getSession();
  // Anyone who can see the story may share it; so may someone exploring a
  // shared link to it.
  if (!canView(ds, session) && !(await viewGrants(typeof b.via === "string" ? b.via : null, ds.id))) return Response.json({ error: "Story not found" }, { status: 404 });
  // Links to an organization's own stories are part of Pro; the public
  // loss reports can be shared by anyone.
  if (!ds.public && ds.org && !session?.superAdmin && !hasFeature(await orgPlan(ds.org), "share")) return Response.json({ error: "Sharing your stories is part of Pro.", code: "pro" }, { status: 403 });
  const user = session?.user ?? null;

  const brief = b.brief as Brief | undefined;
  const sources = Array.isArray(b.sources) ? (b.sources as BriefSource[]) : [];
  const signed = brief && verifyData("brief", JSON.stringify({ d: ds.id, b: brief, s: sources }), b.sig);

  const inView = (n: { lng: number; lat: number }) => n.lng >= bbox[0] && n.lng <= bbox[2] && n.lat >= bbox[1] && n.lat <= bbox[3];
  const notes = session?.org ? (await loadNotes(ds.id, session.org.id, session.user.email)).filter((n) => noteVisible(n, win[0], win[1]) && inView(n)).map((n) => ({ ...n, author: n.author ?? session!.user.name })) : [];

  const view: SharedView = {
    id: newViewId(),
    datasetId: ds.id,
    createdAt: new Date().toISOString(),
    ...(user ? { by: user.name } : {}),
    camera: { longitude: cam.longitude as number, latitude: cam.latitude as number, zoom: cam.zoom as number },
    bbox,
    window: win,
    period: PERIODS.includes(b.period as Period) ? (b.period as Period) : undefined,
    selectedId: typeof b.selectedId === "string" ? b.selectedId.slice(0, 100) : null,
    filter: {
      timeRange: nums(f.timeRange, 2) ? (f.timeRange as [number, number]) : null,
      categories: strs(f.categories, 50),
      placeContains: typeof f.placeContains === "string" ? f.placeContains.slice(0, 200) : null,
      eventIds: strs(f.eventIds, 500),
      recClasses: strs(f.recClasses, 20),
      databases: strs(f.databases, 50),
    },
    caption: typeof b.caption === "string" ? b.caption.slice(0, 200) : null,
    contexts: strs(b.contexts, 10) ?? [],
    ...(signed ? { brief, sources } : {}),
    notes,
  };
  await saveView(view, session?.org?.id ?? null, user?.email ?? null);
  return Response.json({ id: view.id, url: `/s/${view.id}` });
}
