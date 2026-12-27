import { createIngestJob, jobView, shouldQueue, estimatePdfPages } from "@/lib/ingest/jobs";
import { readMultipart } from "@/lib/ingest/pipeline";
import { getSession, storyCount, storyLimit } from "@/lib/tenancy";
import { hasFeature, PLANS } from "@/lib/plans";

export const maxDuration = 60;
export const dynamic = "force-dynamic";

// POST /api/ingest/jobs (multipart) -> { job } without waiting for extraction.
// GET is not used; poll /api/ingest/jobs/:id.
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Sign in to build a story" }, { status: 401 });
  if (!s.org) return Response.json({ error: "Set up your organization first", code: "org" }, { status: 403 });
  if (!s.superAdmin) {
    if (!hasFeature(s.org.plan, "stories")) return Response.json({ error: "Free includes the public loss reports. Upgrade to Solo or Pro to build stories from your own files.", code: "upgrade" }, { status: 403 });
    const limit = storyLimit(s.org);
    if ((await storyCount(s.org.id)) >= limit) return Response.json({ error: `${PLANS[s.org.plan].name} includes ${limit} stories. Upgrade to Pro for unlimited stories.`, code: "pro" }, { status: 403 });
  }
  const form = await req.formData();
  const { name, subtitle, files, docDate, theme, visibility } = readMultipart(form);
  const vis = s.superAdmin ? visibility : !hasFeature(s.org.plan, "share") ? "private" : visibility === "public" ? "organization" : visibility;
  if (!files.length) return Response.json({ error: "No files" }, { status: 400 });
  const inputs = await Promise.all(files);
  const intoId = form.get("into") ? String(form.get("into")) : undefined;
  const job = await createIngestJob({
    name,
    subtitle,
    files: inputs,
    docDate,
    theme,
    owner: s.user.id,
    org: s.org.id,
    intoId,
    visibility: vis,
    uploader: s.user.email,
  });
  const pages = await estimatePdfPages(inputs);
  return Response.json({ job: jobView(job), queued: shouldQueue(inputs) || pages > 25, pages });
}
