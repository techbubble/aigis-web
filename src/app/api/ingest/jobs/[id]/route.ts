import { after } from "next/server";
import { advanceIngestJob, checkJobToken, jobView, loadJob } from "@/lib/ingest/jobs";
import { getSession } from "@/lib/tenancy";

export const maxDuration = 300;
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

// GET /api/ingest/jobs/:id -> status. Also advances the next slice so a
// poller both reads progress and drives a 300–1,000 page packet forward.
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const auth = await authorize(req, id);
  if ("error" in auth && auth.error) return auth.error;
  const job = auth.job!;
  if (job.status === "queued" || job.status === "running") {
    const advanced = await advanceIngestJob(id);
    if (advanced.status === "queued") {
      const origin = new URL(req.url).origin;
      const { jobToken } = await import("@/lib/ingest/jobs");
      after(() =>
        fetch(`${origin}/api/ingest/jobs/${id}/continue`, {
          method: "POST",
          headers: { "x-ingest-job-token": jobToken(id) },
        }).catch(() => null),
      );
    }
    return Response.json({ job: jobView(advanced) });
  }
  return Response.json({ job: jobView(job) });
}
