import { readMultipart, runIngest } from "@/lib/ingest/pipeline";
import { ndjsonStream } from "@/lib/ndjson";
import { getSession, storyCount, storyLimit } from "@/lib/tenancy";
import { hasFeature, PLANS } from "@/lib/plans";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

// POST /api/ingest (multipart) -> a new story for the caller's organization,
// streamed as NDJSON progress. Free reads the public reports only; Solo has
// a story limit and keeps every document private.
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Sign in to build a story" }, { status: 401 });
  if (!s.org) return Response.json({ error: "Set up your organization first", code: "org" }, { status: 403 });
  if (!s.superAdmin) {
    if (!hasFeature(s.org.plan, "stories")) return Response.json({ error: "Free includes the public market reports. Upgrade to Solo or Pro to build stories from your own files.", code: "upgrade" }, { status: 403 });
    const limit = storyLimit(s.org);
    if ((await storyCount(s.org.id)) >= limit) return Response.json({ error: `${PLANS[s.org.plan].name} includes ${limit} stories. Upgrade to Pro for unlimited stories.`, code: "pro" }, { status: 403 });
  }
  const form = await req.formData();
  const { name, subtitle, files, docDate, theme, visibility } = readMultipart(form);
  // Only superusers make a document public; without sharing it stays private.
  const vis = s.superAdmin ? visibility : !hasFeature(s.org.plan, "share") ? "private" : visibility === "public" ? "organization" : visibility;
  if (!files.length) return Response.json({ error: "No files" }, { status: 400 });
  const inputs = await Promise.all(files);
  return ndjsonStream((emit) => runIngest({ name, subtitle, files: inputs, docDate, theme, owner: s.user.id, org: s.org!.id, visibility: vis, uploader: s.user.email }, emit));
}
