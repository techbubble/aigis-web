import { after } from "next/server";
import { checkJobToken, jobToken, jobView, loadJob } from "@/lib/ingest/jobs";
import { getSession } from "@/lib/tenancy";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

async function authorize(req: Request, jobId: string) {
  const job = await loadJob(jobId);
  if (!job) return { error: Response.json({ error: "Not found" }, { status: 404 }) };
  const token = req.headers.get("x-ingest-job-token");
  if (checkJobToken(jobId, token)) return { job };
  const s = await getSession();
  if (!s) return { error: Response.json({ error: "Sign in" }, { status: 401 }) };
  if (!s.superAdmin && job.orgId && s.org?.id !== job.orgId) return { error: Response.json({ error: "Not found" }, { status: 404 }) };
  if (!s.superAdmin && job.createdBy && job.createdBy !== s.user.email && s.role !== "admin") return { error: Response.json({ error: "Not found" }, { status: 404 }) };
  return { job };
}

// GET /api/ingest/jobs/:id -> status only. Continuation is driven by
// POST /continue and the drain worker, not by the browser tab.
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const auth = await authorize(req, id);
  if ("error" in auth && auth.error) return auth.error;
  const job = auth.job!;
  if (job.status === "queued") {
    const origin = new URL(req.url).origin;
    after(() =>
      fetch(`${origin}/api/ingest/jobs/${id}/continue`, {
        method: "POST",
        headers: { "x-ingest-job-token": jobToken(id) },
      }).catch(() => null),
    );
  }
  return Response.json({ job: jobView(job) });
}
