import { after } from "next/server";
import { createIngestJob, jobToken, jobView, shouldQueue, estimatePdfPages } from "@/lib/ingest/jobs";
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
    if (!hasFeature(s.org.plan, "stories")) return Response.json({ error: "Free is a limited evaluation. Upgrade to Solo or Pro to build Phase I packages from your own files.", code: "upgrade" }, { status: 403 });
    const limit = storyLimit(s.org);
    if ((await storyCount(s.org.id)) >= limit) return Response.json({ error: `${PLANS[s.org.plan].name} includes ${limit} stories. Upgrade to Pro for unlimited stories.`, code: "pro" }, { status: 403 });
  }
  const ctype = req.headers.get("content-type") || "";
  let name = "";
  let subtitle: string | undefined;
  let docDate: string | undefined;
  let theme: string | undefined;
  let visibility: import("@/lib/types").Visibility | undefined;
  let inputs: { name: string; bytes: Uint8Array; mediaType: string }[] = [];
  let intoId: string | undefined;
  if (ctype.includes("application/json")) {
    const body = (await req.json().catch(() => ({}))) as { name?: string; subtitle?: string; theme?: string; visibility?: string; into?: string; files?: { name: string; url: string; mediaType?: string }[] };
    name = body.name ?? "";
    subtitle = body.subtitle;
    theme = body.theme;
    visibility = body.visibility === "private" || body.visibility === "organization" || body.visibility === "public" ? body.visibility : undefined;
    intoId = body.into;
    for (const f of body.files ?? []) {
      const res = await fetch(f.url);
      if (!res.ok) return Response.json({ error: `Could not read uploaded file ${f.name}` }, { status: 400 });
      inputs.push({ name: f.name, bytes: new Uint8Array(await res.arrayBuffer()), mediaType: f.mediaType || "application/octet-stream" });
    }
  } else {
    const form = await req.formData();
    const parsed = readMultipart(form);
    name = parsed.name;
    subtitle = parsed.subtitle;
    docDate = parsed.docDate;
    theme = parsed.theme;
    visibility = parsed.visibility;
    intoId = form.get("into") ? String(form.get("into")) : undefined;
    inputs = await Promise.all(parsed.files);
  }
  const vis = s.superAdmin ? visibility : !hasFeature(s.org.plan, "share") ? "private" : visibility === "public" ? "organization" : visibility;
  if (!inputs.length) return Response.json({ error: "No files" }, { status: 400 });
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
  const origin = new URL(req.url).origin;
  after(() =>
    fetch(`${origin}/api/ingest/jobs/${job.id}/continue`, {
      method: "POST",
      headers: { "x-ingest-job-token": jobToken(job.id) },
    }).catch(() => null),
  );
  return Response.json({ job: jobView(job), queued: shouldQueue(inputs) || pages > 25, pages });
}
