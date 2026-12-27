import { after } from "next/server";
import { readMultipart, runIngest } from "@/lib/ingest/pipeline";
import { advanceIngestJob, createIngestJob, estimatePdfPages, jobToken, jobView, shouldQueue } from "@/lib/ingest/jobs";
import { ndjsonStream } from "@/lib/ndjson";
import { getSession, storyCount, storyLimit } from "@/lib/tenancy";
import { hasFeature, PLANS } from "@/lib/plans";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

// POST /api/ingest (multipart) -> a new story for the caller's organization,
// streamed as NDJSON progress. Free is a limited evaluation; Solo has
// a story limit and keeps every document private. Large EDR/ERIS packets
// become a persisted job so extraction can continue across requests;
// poll GET /api/ingest/jobs/:id.
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Sign in to build a story" }, { status: 401 });
  if (!s.org) return Response.json({ error: "Set up your organization first", code: "org" }, { status: 403 });
  if (!s.superAdmin) {
    if (!hasFeature(s.org.plan, "stories")) return Response.json({ error: "Free is a limited evaluation. Upgrade to Solo or Pro to build Phase I packages from your own files.", code: "upgrade" }, { status: 403 });
    const limit = storyLimit(s.org);
    if ((await storyCount(s.org.id)) >= limit) return Response.json({ error: `${PLANS[s.org.plan].name} includes ${limit} stories. Upgrade to Pro for unlimited stories.`, code: "pro" }, { status: 403 });
  }
  const form = await req.formData();
  const { name, subtitle, files, docDate, theme, visibility } = readMultipart(form);
  // Only superusers make a document public; without sharing it stays private.
  const vis = s.superAdmin ? visibility : !hasFeature(s.org.plan, "share") ? "private" : visibility === "public" ? "organization" : visibility;
  if (!files.length) return Response.json({ error: "No files" }, { status: 400 });
  const inputs = await Promise.all(files);
  const pages = await estimatePdfPages(inputs);
  const asyncMode = new URL(req.url).searchParams.get("async") === "1" || req.headers.get("x-telligis-async") === "1";
  const large = shouldQueue(inputs) || pages > 25;

  if (asyncMode || large) {
    const job = await createIngestJob({
      name,
      subtitle,
      files: inputs,
      docDate,
      theme,
      owner: s.user.id,
      org: s.org!.id,
      visibility: vis,
      uploader: s.user.email,
    });
    if (asyncMode) {
      const origin = new URL(req.url).origin;
      after(() =>
        fetch(`${origin}/api/ingest/jobs/${job.id}/continue`, {
          method: "POST",
          headers: { "x-ingest-job-token": jobToken(job.id) },
        }).catch(() => null),
      );
      return Response.json({ job: jobView(job) });
    }
    const origin = new URL(req.url).origin;
    return ndjsonStream(async (emit) => {
      emit({ type: "job", jobId: job.id, status: "queued", pct: 1 });
      emit({ type: "status", message: `Queued ingest job ${job.id} (${pages || "?"} PDF pages)`, pct: 2 });
      const started = Date.now();
      let current = job;
      while (current.status !== "done" && current.status !== "error" && Date.now() - started < 240_000) {
        current = await advanceIngestJob(job.id, emit, 60_000);
      }
      if (current.status === "done" && current.summary && current.datasetId) {
        emit({ type: "done", datasetId: current.datasetId, summary: current.summary });
        return;
      }
      if (current.status === "error") {
        emit({ type: "error", message: current.error ?? "Ingest failed" });
        return;
      }
      emit({ type: "job", jobId: job.id, status: current.status, pct: current.pct });
      emit({ type: "status", message: `Job ${job.id} continues in the background. Poll /api/ingest/jobs/${job.id}`, pct: current.pct });
      after(() =>
        fetch(`${origin}/api/ingest/jobs/${job.id}/continue`, {
          method: "POST",
          headers: { "x-ingest-job-token": jobToken(job.id) },
        }).catch(() => null),
      );
    });
  }

  return ndjsonStream((emit) => runIngest({ name, subtitle, files: inputs, docDate, theme, owner: s.user.id, org: s.org!.id, visibility: vis, uploader: s.user.email }, emit));
}
