import { getSession } from "@/lib/tenancy";
import { loadRun, send } from "@/lib/outreach/run";

export const dynamic = "force-dynamic";

// POST /api/outreach/send { id, email, subject, body } -> sends one email
// as edited on the page. Operator only.
export async function POST(req: Request) {
  const s = await getSession();
  if (!s?.superAdmin) return Response.json({ error: "Not found" }, { status: 404 });
  const b = (await req.json().catch(() => null)) as { id?: string; email?: string; subject?: string; body?: string } | null;
  const run = b?.id ? await loadRun(b.id) : null;
  if (!run || !b?.email || !run.data.drafts?.[b.email]) return Response.json({ error: "Draft not found" }, { status: 404 });
  const subject = (b.subject ?? "").trim().slice(0, 200);
  const body = (b.body ?? "").trim().slice(0, 10_000);
  if (!subject || !body) return Response.json({ error: "Subject and body are required." }, { status: 400 });
  const err = await send(run, b.email, { subject, body });
  if (err) return Response.json({ error: err }, { status: 409 });
  return Response.json({ ok: true, sentAt: new Date().toISOString() });
}
