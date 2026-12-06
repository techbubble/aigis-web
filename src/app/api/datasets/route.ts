import { listStories, loadDataset, saveDataset } from "@/lib/store";
import { canEdit, getSession } from "@/lib/tenancy";

export const dynamic = "force-dynamic";

// GET /api/datasets  -> the caller's organization's stories.
export async function GET() {
  const s = await getSession();
  if (!s?.org) return Response.json([]);
  return Response.json(await listStories(s.org.id));
}

// PATCH /api/datasets  { order: string[] }  -> sets the order of appearance of the organization's stories.
export async function PATCH(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { order?: unknown };
  if (!Array.isArray(body.order) || !body.order.every((x) => typeof x === "string")) return Response.json({ error: "order must be a list of ids" }, { status: 400 });
  const s = await getSession();
  if (!s) return Response.json({ error: "Sign in" }, { status: 401 });
  let i = 0;
  for (const id of body.order as string[]) {
    const ds = await loadDataset(id);
    if (!ds || !canEdit(ds, s)) continue;
    ds.position = i++;
    await saveDataset(ds);
  }
  return Response.json({ ok: true, count: i });
}
