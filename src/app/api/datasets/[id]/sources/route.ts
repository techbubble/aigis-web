import { after } from "next/server";
import { readMultipart, runIngest } from "@/lib/ingest/pipeline";
import { advanceIngestJob, createIngestJob, estimatePdfPages, jobToken, shouldQueue } from "@/lib/ingest/jobs";
import { ndjsonStream } from "@/lib/ndjson";
import { loadDataset, saveDataset } from "@/lib/store";
import { canEdit, getSession } from "@/lib/tenancy";
import { hasFeature } from "@/lib/plans";
import { canManageDoc, deleteDocument, docKey, getDocument, loadDocEvents } from "@/lib/documents";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

// POST /api/datasets/:id/sources  (multipart: files, meta?, docDate?)
// Adds documents to an existing story. Streams progress; "done" when merged.
export async function POST(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const ds = await loadDataset(id);
  if (!ds) return Response.json({ error: "Not found" }, { status: 404 });
  const user = await getSession();
  if (!user) return Response.json({ error: "Sign in" }, { status: 401 });
  if (!canEdit(ds, user)) return Response.json({ error: "Not allowed" }, { status: 403 });
  if (!user.superAdmin && !hasFeature(user.org?.plan, "stories")) return Response.json({ error: "Free includes the public loss reports. Upgrade to Solo or Pro to add your own files.", code: "upgrade" }, { status: 403 });
  const form = await req.formData();
  const { files, docDate, visibility } = readMultipart(form);
  if (!files.length) return Response.json({ error: "No files" }, { status: 400 });
  const inputs = await Promise.all(files);
  const vis = user.superAdmin ? visibility : !hasFeature(user.org?.plan, "share") ? "private" : visibility === "public" ? "organization" : visibility;
  // A public story without an organization (a gallery story) takes public documents by default.
  const fallback = !ds.org ? "public" : undefined;
  const pages = await estimatePdfPages(inputs);
  if (shouldQueue(inputs) || pages > 25) {
    const job = await createIngestJob({ name: ds.name, files: inputs, docDate, intoId: ds.id, visibility: vis ?? fallback, uploader: user.user.email, org: ds.org, owner: ds.owner });
    const origin = new URL(req.url).origin;
    return ndjsonStream(async (emit) => {
      emit({ type: "job", jobId: job.id, status: "queued", pct: 1 });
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
      after(() => fetch(`${origin}/api/ingest/jobs/${job.id}/continue`, { method: "POST", headers: { "x-ingest-job-token": jobToken(job.id) } }).catch(() => null));
    });
  }
  return ndjsonStream((emit) => runIngest({ name: ds.name, files: inputs, docDate, into: ds, visibility: vis ?? fallback, uploader: user.user.email }, emit));
}

// DELETE /api/datasets/:id/sources?name=<file>[&doc=<id>]  Deletes the
// document from the library and every story, with everything derived from
// it: its events and photos, its dropped-row counts, and the findings that
// cite its events. A story still holding its own events moves them into the
// library first.
export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  let ds = await loadDataset(id);
  if (!ds) return Response.json({ error: "Not found" }, { status: 404 });
  const user = await getSession();
  if (!user) return Response.json({ error: "Sign in" }, { status: 401 });
  if (!canEdit(ds, user)) return Response.json({ error: "Not allowed" }, { status: 403 });
  if (!ds.composed) {
    await saveDataset(ds);
    ds = (await loadDataset(id))!;
  }
  const q = new URL(req.url).searchParams;
  const src = ds.sources.find((s) => (q.get("doc") ? s.docId === q.get("doc") : s.name === q.get("name")));
  const doc = src?.docId ? await getDocument(src.docId) : null;
  if (!doc) return Response.json({ error: "No such source" }, { status: 404 });
  if (!canManageDoc(doc, user)) return Response.json({ error: "Only the person who added it or an admin can delete it." }, { status: 403 });
  const gone = new Set((await loadDocEvents(doc.id)).map((e) => e.id));
  await deleteDocument(doc);
  ds.discoveries = (ds.discoveries ?? []).filter((x) => !x.eventIds.some((e) => gone.has(e)));
  ds.discoveryKey = docKey(ds.sources.filter((s) => s.docId && s.docId !== doc.id).map((s) => s.docId!));
  ds.savedAt = new Date().toISOString();
  ds.events = ds.events.filter((e) => !gone.has(e.id));
  ds.sources = ds.sources.filter((s) => s.docId !== doc.id);
  await saveDataset(ds);
  return Response.json({ ok: true, removed: gone.size, count: ds.events.length });
}
