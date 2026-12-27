import { canSeeDoc, getDocument, readDocumentFile } from "@/lib/documents";
import { sql } from "@/lib/db";
import { getSession, viewerOf } from "@/lib/tenancy";
import { loadView, viewGrants } from "@/lib/views";

export const dynamic = "force-dynamic";

const STORY_PATH = /^\/(?:view|studio|explore)\/([a-zA-Z0-9_-]+)/;
const SHARED_PATH = /^\/s\/([a-zA-Z0-9]{6,20})$/;

function fromReferer(req: Request): { via: string | null; story: string | null } {
  const raw = req.headers.get("referer");
  if (!raw) return { via: null, story: null };
  try {
    const u = new URL(raw);
    const shared = SHARED_PATH.exec(u.pathname);
    const story = STORY_PATH.exec(u.pathname);
    return { via: u.searchParams.get("via") || shared?.[1] || null, story: story?.[1] ?? null };
  } catch {
    return { via: null, story: null };
  }
}

async function storyOrgOf(storyId: string): Promise<string | null> {
  const row = (await sql`select org_id from stories where id = ${storyId}`.catch(() => []))[0];
  return row ? ((row.org_id as string) ?? null) : null;
}

// Shared links open organization documents of the story they point to.
async function grantContext(req: Request): Promise<{ grant: boolean; storyOrg: string | null }> {
  const q = new URL(req.url).searchParams;
  const ref = fromReferer(req);
  const via = q.get("via") || ref.via;
  let storyId = q.get("story") || ref.story;
  if (via && !storyId) storyId = (await loadView(via))?.datasetId ?? null;
  if (!via || !storyId) return { grant: false, storyOrg: null };
  const grant = await viewGrants(via, storyId);
  if (!grant) return { grant: false, storyOrg: null };
  return { grant: true, storyOrg: await storyOrgOf(storyId) };
}

function fileHeaders(docName: string, contentType: string, bytes: number): HeadersInit {
  const safe = docName.replace(/[\r\n"]/g, "_") || "document";
  return {
    "content-type": contentType,
    "content-length": String(bytes),
    "content-disposition": `inline; filename="${safe}"`,
    "cache-control": "private, no-store",
    "x-content-type-options": "nosniff",
  };
}

async function serve(req: Request, ctx: { params: Promise<{ id: string }> }, body: boolean) {
  const { id } = await ctx.params;
  const doc = await getDocument(id);
  if (!doc) return Response.json({ error: "Not found" }, { status: 404 });
  const session = await getSession().catch(() => null);
  const { grant, storyOrg } = await grantContext(req);
  if (!canSeeDoc(doc, viewerOf(session, grant), storyOrg ?? doc.orgId)) return Response.json({ error: "Not found" }, { status: 404 });
  const file = await readDocumentFile(id, doc.name);
  if (!file) return Response.json({ error: "Original file not stored" }, { status: 404 });
  return new Response(body ? new Uint8Array(file.bytes) : null, { headers: fileHeaders(doc.name, file.contentType, file.bytes.length) });
}

// GET /api/documents/:id/file -> the stored original, if the reader may see the document.
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return serve(req, ctx, true);
}

export async function HEAD(req: Request, ctx: { params: Promise<{ id: string }> }) {
  return serve(req, ctx, false);
}
