import { promises as fs } from "node:fs";
import path from "node:path";
import { nanoid } from "nanoid";
import { sql } from "./db";
import { deleteMedia } from "./media";
import type { GeoEvent, SourceFile, Visibility } from "./types";

// The document library. Each file anyone adds is read once into a document:
// its events are kept in Blob (the local filesystem in development) and a
// row records its organization, who added it and who may see it. Stories
// are made of documents; a document's events reach a reader only if the
// reader may see the document.
const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN || (!!process.env.BLOB_STORE_ID && !!process.env.VERCEL);
const DIR = path.join(process.cwd(), ".data", "documents");
const PREFIX = "aigis/documents";

export const VISIBILITIES: Visibility[] = ["private", "organization", "public"];
type Dropped = { noTime: number; noLocation: number; lowConfidence: number };
export type DocMeta = {
  id: string;
  orgId: string | null;
  uploadedBy: string;
  name: string;
  kind: SourceFile["kind"];
  bytes: number;
  rows?: number;
  chunks?: number;
  dropped: Dropped;
  visibility: Visibility;
  eventCount: number;
  mediaKey: string | null;
  createdAt: string;
};

// Who is reading. `grant` is a shared link: it opens the organization's
// documents of the story it points to, never anyone's private ones.
export type Viewer = { email: string | null; orgId: string | null; superuser: boolean; grant: boolean };

export function canSeeDoc(d: Pick<DocMeta, "visibility" | "orgId" | "uploadedBy">, v: Viewer | null, storyOrg: string | null | undefined): boolean {
  if (!v) return true; // the server itself: building, saving, analyzing for an editor
  if (d.visibility === "public") return true;
  if (d.visibility === "private") return !!v.email && v.email === d.uploadedBy;
  if (v.superuser) return true;
  if (v.orgId && v.orgId === d.orgId) return true;
  return v.grant && !!storyOrg && storyOrg === d.orgId;
}

// Changing a document: the person who added it, an admin of its
// organization, or a superuser. Only superusers make a document public.
export function canManageDoc(d: Pick<DocMeta, "orgId" | "uploadedBy" | "visibility">, s: { user: { email: string }; org: { id: string } | null; role: string | null; superAdmin: boolean } | null): boolean {
  if (!s) return false;
  if (s.superAdmin) return true;
  if (d.uploadedBy === s.user.email) return true;
  return d.visibility !== "private" && !!s.org && s.org.id === d.orgId && s.role === "admin";
}

const toMeta = (r: Record<string, unknown>): DocMeta => ({
  id: r.id as string,
  orgId: (r.org_id as string) ?? null,
  uploadedBy: (r.uploaded_by as string) ?? "",
  name: r.name as string,
  kind: r.kind as SourceFile["kind"],
  bytes: Number(r.bytes),
  rows: r.rows == null ? undefined : Number(r.rows),
  chunks: r.chunks == null ? undefined : Number(r.chunks),
  dropped: (r.dropped as Dropped) ?? { noTime: 0, noLocation: 0, lowConfidence: 0 },
  visibility: r.visibility as Visibility,
  eventCount: Number(r.event_count),
  mediaKey: (r.media_key as string) ?? null,
  createdAt: new Date(r.created_at as string).toISOString(),
});

export function sourceOf(d: DocMeta): SourceFile {
  return { name: d.name, kind: d.kind, bytes: d.bytes, rows: d.rows, chunks: d.chunks, dropped: d.dropped, docId: d.id, visibility: d.visibility, uploadedBy: d.uploadedBy };
}

async function writeEvents(id: string, events: GeoEvent[]) {
  const body = JSON.stringify({ events });
  if (useBlob) {
    const { put } = await import("@vercel/blob");
    await put(`${PREFIX}/${id}.json`, body, { access: "public", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
    return;
  }
  await fs.mkdir(DIR, { recursive: true });
  await fs.writeFile(path.join(DIR, `${id}.json`), body);
}

export async function loadDocEvents(id: string): Promise<GeoEvent[]> {
  try {
    if (useBlob) {
      const { head } = await import("@vercel/blob");
      const info = await head(`${PREFIX}/${id}.json`);
      const res = await fetch(info.url, { cache: "no-store" });
      return res.ok ? ((await res.json()) as { events: GeoEvent[] }).events : [];
    }
    return (JSON.parse(await fs.readFile(path.join(DIR, `${id}.json`), "utf8")) as { events: GeoEvent[] }).events;
  } catch {
    return [];
  }
}

export async function createDocument(o: { orgId: string | null; uploadedBy: string; source: SourceFile; visibility: Visibility; events: GeoEvent[]; mediaKey: string | null }): Promise<DocMeta> {
  const id = nanoid(12);
  await writeEvents(id, o.events);
  const s = o.source;
  const rows = await sql`insert into documents (id, org_id, uploaded_by, name, kind, bytes, rows, chunks, dropped, visibility, event_count, media_key)
    values (${id}, ${o.orgId}, ${o.uploadedBy}, ${s.name}, ${s.kind}, ${s.bytes ?? 0}, ${s.rows ?? null}, ${s.chunks ?? null}, ${JSON.stringify(s.dropped ?? { noTime: 0, noLocation: 0, lowConfidence: 0 })}::jsonb, ${o.visibility}, ${o.events.length}, ${o.mediaKey})
    returning *`;
  return toMeta(rows[0]);
}

export async function saveDocEvents(id: string, events: GeoEvent[]) {
  await writeEvents(id, events);
  await sql`update documents set event_count = ${events.length} where id = ${id}`;
}

export async function getDocument(id: string): Promise<DocMeta | null> {
  const r = (await sql`select * from documents where id = ${id}`)[0];
  return r ? toMeta(r) : null;
}

export async function setVisibility(id: string, v: Visibility) {
  await sql`update documents set visibility = ${v} where id = ${id}`;
}

// Removes the document from the library and from every story, with its
// events and photos.
export async function deleteDocument(d: DocMeta) {
  const events = await loadDocEvents(d.id);
  const media = events.filter((e) => e.media).flatMap((e) => [e.media!.thumb, e.media!.full]);
  if (d.mediaKey) await deleteMedia(d.mediaKey, media);
  await sql`delete from documents where id = ${d.id}`;
  if (useBlob) {
    const { del, head } = await import("@vercel/blob");
    try {
      await del((await head(`${PREFIX}/${d.id}.json`)).url);
    } catch {
      /* gone */
    }
  } else await fs.rm(path.join(DIR, `${d.id}.json`), { force: true });
}

// The documents of a story: its list, or for a rule story every
// organization and public document of its organization.
export async function storyDocs(storyId: string, rule: string | undefined, orgId: string | null | undefined): Promise<DocMeta[]> {
  if (rule === "organization") {
    if (!orgId) return [];
    const rows = await sql`select * from documents where org_id = ${orgId} and visibility in ('organization', 'public') order by created_at`;
    return rows.map(toMeta);
  }
  const rows = await sql`select d.* from story_documents sd join documents d on d.id = sd.doc_id where sd.story_id = ${storyId} order by sd.position, d.created_at`;
  return rows.map(toMeta);
}

export async function attachDocs(storyId: string, ids: string[]) {
  const start = Number((await sql`select coalesce(max(position), -1) + 1 as n from story_documents where story_id = ${storyId}`)[0].n);
  let i = start;
  for (const id of ids) await sql`insert into story_documents (story_id, doc_id, position) values (${storyId}, ${id}, ${i++}) on conflict do nothing`;
}

// Documents no other story lists, for deleting a story with its documents.
export async function exclusiveDocs(storyId: string): Promise<DocMeta[]> {
  const rows = await sql`select d.* from story_documents sd join documents d on d.id = sd.doc_id
    where sd.story_id = ${storyId} and not exists (select 1 from story_documents o where o.doc_id = sd.doc_id and o.story_id <> ${storyId})`;
  return rows.map(toMeta);
}

export const docKey = (ids: string[]) => [...ids].sort().join(",");

export type StoredDocumentFile = { bytes: Buffer; contentType: string; filename: string };

const DOC_ID = /^[a-zA-Z0-9_-]+$/;

function contentTypeOf(bytes: Buffer, hint: string): string {
  if (bytes.subarray(0, 4).toString("latin1") === "%PDF") return "application/pdf";
  const lower = hint.toLowerCase();
  if (lower.endsWith(".pdf")) return "application/pdf";
  if (lower.endsWith(".png")) return "image/png";
  if (lower.endsWith(".jpg") || lower.endsWith(".jpeg")) return "image/jpeg";
  if (lower.endsWith(".webp")) return "image/webp";
  if (lower.endsWith(".gif")) return "image/gif";
  if (lower.endsWith(".txt") || lower.endsWith(".csv") || lower.endsWith(".json")) return "text/plain; charset=utf-8";
  return "application/octet-stream";
}

async function readLocalOriginal(file: string): Promise<Buffer | null> {
  try {
    return await fs.readFile(file);
  } catch {
    return null;
  }
}

async function readBlobOriginal(key: string): Promise<Buffer | null> {
  try {
    const { head } = await import("@vercel/blob");
    const info = await head(key);
    const res = await fetch(info.url, { cache: "no-store" });
    if (!res.ok) return null;
    return Buffer.from(await res.arrayBuffer());
  } catch {
    return null;
  }
}

// Original bytes kept at ingest, if the ingest path stored them. Looks in the
// conventional local and Blob locations without writing anything.
export async function readDocumentFile(id: string, hint = ""): Promise<StoredDocumentFile | null> {
  if (!DOC_ID.test(id)) return null;
  const locals = [path.join(DIR, `${id}.pdf`), path.join(DIR, `${id}.bin`), path.join(DIR, "files", id)];
  for (const file of locals) {
    const bytes = await readLocalOriginal(file);
    if (bytes) return { bytes, contentType: contentTypeOf(bytes, hint || file), filename: hint || path.basename(file) };
  }
  if (useBlob) {
    for (const key of [`${PREFIX}/${id}.pdf`, `${PREFIX}/${id}.bin`]) {
      const bytes = await readBlobOriginal(key);
      if (bytes) return { bytes, contentType: contentTypeOf(bytes, hint || key), filename: hint || path.basename(key) };
    }
  }
  return null;
}
