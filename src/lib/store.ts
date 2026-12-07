import { promises as fs } from "node:fs";
import path from "node:path";
import type { Dataset } from "./types";
import { DEFAULT_MARKER } from "./types";
import { LOOKS } from "./gallery/looks";
import { SAMPLES, sampleById } from "./samples";
import { sql } from "./db";
import { superusers } from "./auth";
import { detectInsights, summarize } from "./analysis/insights";
import { attachDocs, canSeeDoc, createDocument, deleteDocument, docKey, exclusiveDocs, loadDocEvents, sourceOf, storyDocs, type Viewer } from "./documents";

// Blob in production (BLOB_READ_WRITE_TOKEN or BLOB_STORE_ID set), local filesystem otherwise.
// A token (classic store) anywhere, or an OIDC store id when running on Vercel, means Blob is
// connected. Locally an OIDC store cannot authenticate, so development stays on the filesystem.
const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN || (!!process.env.BLOB_STORE_ID && !!process.env.VERCEL);
const DATA_DIR = path.join(process.cwd(), ".data", "datasets");
const PREFIX = "aigis/datasets";

type Meta = Pick<Dataset, "id" | "name" | "createdAt" | "savedAt" | "owner" | "position" | "org"> & { count: number };

// A story from before the document library holds its events itself. The first
// time it is saved, each of its files becomes a library document (its
// organization's, or public for a public story without one, or private to its
// owner) and the story keeps only the list. `embed` keeps the events inside
// the story: the gallery build script writes a bundled dataset.json that way.
async function moveToDocuments(ds: Dataset): Promise<Dataset> {
  const visibility = ds.public && !ds.org ? "public" : ds.org ? "organization" : "private";
  const names = [...new Set([...ds.sources.map((s) => s.name), ...ds.events.map((e) => e.sourceFile)])];
  const ids: string[] = [];
  const sources = [];
  for (const name of names) {
    const source = ds.sources.find((s) => s.name === name) ?? { name, kind: "text" as const, bytes: 0 };
    const doc = await createDocument({ orgId: ds.org ?? null, uploadedBy: ds.owner && ds.owner !== "owner" ? ds.owner : superusers()[0] ?? "", source, visibility, events: ds.events.filter((e) => e.sourceFile === name), mediaKey: ds.id });
    ids.push(doc.id);
    sources.push(sourceOf(doc));
  }
  await attachDocs(ds.id, ids);
  return { ...ds, sources, composed: true, discoveryKey: docKey(ids) };
}

export async function saveDataset(input: Dataset, opts: { embed?: boolean } = {}): Promise<void> {
  const ds = !opts.embed && !input.composed ? await moveToDocuments(input) : input;
  // The index of stories lives in Postgres: an organization's list, and the
  // public stories Market Reports shows.
  if (ds.org || ds.public !== undefined) {
    const accent = ds.marker?.color ?? null;
    await sql`insert into stories (id, org_id, created_by, name, event_count, position, created_at, updated_at, public, subtitle, region, blurb, cover, accent, source_count, deleted)
      values (${ds.id}, ${ds.org ?? null}, ${ds.owner ?? ""}, ${ds.name}, ${ds.events.length}, ${ds.position ?? null}, ${ds.createdAt}, now(), ${!!ds.public}, ${ds.subtitle ?? null}, ${ds.region ?? null}, ${ds.blurb ?? null}, ${ds.cover ?? null}, ${accent}, ${ds.sources.length}, false)
      on conflict (id) do update set org_id = excluded.org_id, name = excluded.name, event_count = excluded.event_count, position = excluded.position, updated_at = now(),
        public = excluded.public, subtitle = excluded.subtitle, region = excluded.region, blurb = excluded.blurb, cover = excluded.cover, accent = excluded.accent, source_count = excluded.source_count, deleted = false`;
  }
  // A story made of documents stores only itself; events come from the documents.
  const body = JSON.stringify(ds.composed ? { ...ds, sources: [], events: [], insights: undefined, stale: undefined } : ds);
  if (useBlob) {
    const { put } = await import("@vercel/blob");
    await put(`${PREFIX}/${ds.id}.json`, body, {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
    });
    return;
  }
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(path.join(DATA_DIR, `${ds.id}.json`), body);
}

// Pre-baked sample datasets ship in the repo so demos open instantly.
async function loadBundledSample(id: string): Promise<Dataset | null> {
  if (!id.startsWith("sample-")) return null;
  try {
    const raw = await fs.readFile(path.join(process.cwd(), "public", "samples", id.slice(7), "dataset.json"), "utf8");
    const ds = JSON.parse(raw) as Dataset;
    const look = LOOKS[id.slice(7)];
    const sample = sampleById(id.slice(7));
    const seeded: Dataset = { ...ds, public: true, region: sample?.topic, blurb: sample?.blurb, cover: sample?.cover, subtitle: ds.subtitle ?? sample?.tagline };
    return look ? { ...seeded, theme: look.theme, marker: { ...DEFAULT_MARKER, ...ds.marker, ...look.marker } } : seeded;
  } catch {
    return null;
  }
}

// Gallery stories are ordinary stories seeded from the repo. Until one is
// saved, the copy bundled in public/samples is served; once saved, the stored
// copy is the story, edited like any other. A stored copy from before public
// stories existed (no `public` field) only carried look and title changes, so
// it is laid over the bundled events. A deleted gallery story leaves a
// tombstone row so the bundled copy does not come back.
// `viewer` is who is reading: a story made of documents shows them only the
// events of documents they may see. Without one (the server building,
// saving or analyzing for an editor) every document is included.
export async function loadDataset(id: string, viewer: Viewer | null = null): Promise<Dataset | null> {
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) return null;
  const stored = await loadStoredDataset(id);
  if (stored?.composed) return compose(stored, viewer);
  if (stored && stored.public !== undefined) return stored;
  const bundled = await loadBundledSample(id);
  if (bundled && stored) {
    const { theme, marker, name, subtitle, position, savedAt, owner, editors } = stored;
    return { ...bundled, theme: theme ?? bundled.theme, marker: marker ?? bundled.marker, name: name ?? bundled.name, subtitle: subtitle ?? bundled.subtitle, position, savedAt: savedAt ?? bundled.savedAt, owner: owner ?? bundled.owner, editors: editors ?? bundled.editors };
  }
  if (bundled) {
    const row = (await sql`select deleted from stories where id = ${id}`.catch(() => []))[0];
    if (row?.deleted) return null;
  }
  return stored ?? bundled;
}

async function compose(story: Dataset, viewer: Viewer | null): Promise<Dataset> {
  const docs = await storyDocs(story.id, story.rule, story.org);
  const visible = docs.filter((d) => canSeeDoc(d, viewer, story.org));
  const events = (await Promise.all(visible.map((d) => loadDocEvents(d.id)))).flat();
  const dropped = { noTime: 0, noLocation: 0, lowConfidence: 0 };
  for (const d of visible) for (const k of ["noTime", "noLocation", "lowConfidence"] as const) dropped[k] += d.dropped[k] ?? 0;
  const summary = summarize(events, dropped);
  const ids = new Set(events.map((e) => e.id));
  return {
    ...story,
    sources: visible.map(sourceOf),
    events,
    summary,
    insights: detectInsights({ events, summary }),
    // Findings a reader cannot see every piece of are left out for them.
    discoveries: (story.discoveries ?? []).filter((d) => d.eventIds.every((x) => ids.has(x))),
    stale: docKey(docs.map((d) => d.id)) !== (story.discoveryKey ?? ""),
  };
}

export type PublicStory = { id: string; name: string; subtitle: string; region: string; blurb: string; cover: string | null; accent: string; sources: number; events: number; href: string };

// Market Reports: every public story, gallery stories first in gallery order,
// then the others newest first. A gallery story nobody has saved is listed
// from its bundled card.
export async function listPublicStories(): Promise<PublicStory[]> {
  const rows = await sql`select id, name, subtitle, region, blurb, cover, accent, source_count, event_count, public, deleted, created_at from stories where public or id like 'sample-%' order by created_at desc`.catch(() => []);
  const byId = new Map(rows.map((r) => [r.id as string, r]));
  const out: PublicStory[] = [];
  for (const s of SAMPLES) {
    const r = byId.get(`sample-${s.id}`);
    if (r && (!r.public || r.deleted)) continue;
    out.push({
      id: `sample-${s.id}`,
      name: (r?.name as string) || s.title,
      subtitle: (r?.subtitle as string) || s.tagline,
      region: (r?.region as string) || s.topic,
      blurb: (r?.blurb as string) || s.blurb,
      cover: (r?.cover as string) || s.cover,
      accent: s.accent,
      sources: r ? Number(r.source_count) || s.sources.length : s.sources.length,
      events: r ? Number(r.event_count) : 0,
      href: `/gallery/${s.id}`,
    });
  }
  for (const r of rows) {
    const id = r.id as string;
    // A card needs a cover image; until it has one the story is public but not listed.
    if (id.startsWith("sample-") || !r.public || r.deleted || !r.cover) continue;
    out.push({ id, name: r.name as string, subtitle: (r.subtitle as string) ?? "", region: (r.region as string) || "National", blurb: (r.blurb as string) ?? "", cover: (r.cover as string) ?? null, accent: (r.accent as string) || "#1769ff", sources: Number(r.source_count), events: Number(r.event_count), href: `/view/${id}` });
  }
  return out;
}

async function loadStoredDataset(id: string): Promise<Dataset | null> {
  if (useBlob) {
    const { head } = await import("@vercel/blob");
    try {
      const info = await head(`${PREFIX}/${id}.json`);
      const res = await fetch(info.url, { cache: "no-store" });
      if (!res.ok) return null;
      return (await res.json()) as Dataset;
    } catch {
      return null;
    }
  }
  try {
    const raw = await fs.readFile(path.join(DATA_DIR, `${id}.json`), "utf8");
    return JSON.parse(raw) as Dataset;
  } catch {
    return null;
  }
}

// An organization's stories, in the order its people arranged them.
export async function listStories(orgId: string): Promise<Meta[]> {
  const rows = await sql`select id, name, created_by, event_count, position, created_at, updated_at from stories where org_id = ${orgId}
    order by position nulls last, created_at desc`;
  return rows.map((r) => ({ id: r.id as string, name: r.name as string, org: orgId, owner: r.created_by as string, count: Number(r.event_count), position: (r.position as number | null) ?? undefined, createdAt: new Date(r.created_at as string).toISOString(), savedAt: new Date(r.updated_at as string).toISOString() }));
}

// Every stored story, read from Blob: only for stories from before
// organizations, which the Telligis admin still owns.
export async function listDatasets(): Promise<Meta[]> {
  const out: Meta[] = [];
  // Samples are listed from their own cards, not here.
  if (useBlob) {
    const { list } = await import("@vercel/blob");
    const { blobs } = await list({ prefix: `${PREFIX}/` });
    for (const b of blobs) {
      const id = b.pathname.slice(PREFIX.length + 1).replace(/\.json$/, "");
      const ds = await loadDataset(id);
      if (ds) out.push({ id: ds.id, name: ds.name, createdAt: ds.createdAt, savedAt: ds.savedAt, owner: ds.owner, org: ds.org, position: ds.position, count: ds.events.length });
    }
  } else {
    try {
      const files = await fs.readdir(DATA_DIR);
      for (const f of files.filter((f) => f.endsWith(".json"))) {
        const ds = await loadDataset(f.replace(/\.json$/, ""));
        if (ds) out.push({ id: ds.id, name: ds.name, createdAt: ds.createdAt, savedAt: ds.savedAt, owner: ds.owner, org: ds.org, position: ds.position, count: ds.events.length });
      }
    } catch {
      /* no data dir yet */
    }
  }
  // Explicit positions first (as set in Studio), then newest first.
  return out.sort((a, b) => (a.position ?? Infinity) - (b.position ?? Infinity) || b.createdAt.localeCompare(a.createdAt));
}

// Deleting a story deletes the documents no other story lists, with their
// events and photos; documents other stories list stay in the library.
export async function deleteDataset(id: string): Promise<void> {
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) return;
  for (const d of await exclusiveDocs(id)) await deleteDocument(d);
  await sql`delete from story_documents where story_id = ${id}`;
  if (id.startsWith("sample-")) {
    await sql`insert into stories (id, created_by, name, public, deleted) values (${id}, '', ${id}, false, true)
      on conflict (id) do update set public = false, deleted = true, updated_at = now()`;
  } else await sql`delete from stories where id = ${id}`;
  await sql`delete from notes where story_id = ${id}`;
  if (useBlob) {
    const { del, head } = await import("@vercel/blob");
    try {
      const info = await head(`${PREFIX}/${id}.json`);
      await del(info.url);
    } catch {
      /* missing */
    }
    // Photo derivatives for this story.
    try {
      const { list } = await import("@vercel/blob");
      const media = await list({ prefix: `aigis/media/${id}/` });
      if (media.blobs.length) await del(media.blobs.map((b) => b.url));
    } catch {
      /* none */
    }
    return;
  }
  await fs.rm(path.join(DATA_DIR, `${id}.json`), { force: true });
  await fs.rm(path.join(process.cwd(), ".data", "media", id), { recursive: true, force: true });
}

// Rewrites a story's discoveries over all of its documents, once their set
// has changed (a document added to the organization for a rule story, or
// one deleted). Runs after a response, never while a reader waits.
const refreshing = new Set<string>();
export async function refreshDiscoveries(id: string): Promise<void> {
  if (refreshing.has(id)) return;
  refreshing.add(id);
  try {
    const ds = await loadDataset(id);
    if (!ds?.composed || !ds.stale) return;
    const { discover } = await import("./ai/discover");
    ds.discoveries = await discover({ name: ds.name, events: ds.events, summary: ds.summary, insights: ds.insights ?? [], sources: ds.sources });
    ds.discoveryKey = docKey(ds.sources.map((s) => s.docId ?? ""));
    await saveDataset(ds);
  } finally {
    refreshing.delete(id);
  }
}
