import { after } from "next/server";
import { advanceIngestJob, checkJobToken, jobToken, jobView, loadJob } from "@/lib/ingest/jobs";
import { getSession } from "@/lib/tenancy";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

// POST /api/ingest/jobs/:id/continue -> process the next slice.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const job = await loadJob(id);
  if (!job) return Response.json({ error: "Not found" }, { status: 404 });
  const token = req.headers.get("x-ingest-job-token");
  if (!checkJobToken(id, token)) {
    const s = await getSession();
    if (!s) return Response.json({ error: "Sign in" }, { status: 401 });
    if (!s.superAdmin && job.orgId && s.org?.id !== job.orgId) return Response.json({ error: "Not found" }, { status: 404 });
  }
  const advanced = await advanceIngestJob(id);
  if (advanced.status === "queued") {
    const origin = new URL(req.url).origin;
    after(() =>
      fetch(`${origin}/api/ingest/jobs/${id}/continue`, {
        method: "POST",
        headers: { "x-ingest-job-token": jobToken(id) },
      }).catch(() => null),
    );
  }
  return Response.json({ job: jobView(advanced) });
}
