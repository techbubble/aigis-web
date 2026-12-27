import { canSeeDoc, getDocument, loadDocPages, readDocumentFile } from "@/lib/documents";
import { DEMO_DOC_ID, DEMO_PAGES, DEMO_PDF_NAME, demoPdfBytes } from "@/lib/demo/package";
import { sql } from "@/lib/db";
import { readOriginal } from "@/lib/media";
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

async function loadOriginal(id: string, storageKey: string | null, name: string) {
  if (storageKey) {
    const file = await readOriginal(storageKey);
    if (file) return file;
  }
  const fallback = await readDocumentFile(id, name);
  return fallback ? { bytes: fallback.bytes, contentType: fallback.contentType } : null;
}

// Combined audit merge of PR2 (private originals, ?meta=1, ?page=N) and PR4 (HEAD, shared-link grants).
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  if (id === DEMO_DOC_ID) {
    const url = new URL(req.url);
    if (url.searchParams.get("meta") === "1") {
      return Response.json({ id, name: DEMO_PDF_NAME, kind: "pdf", mimeType: "application/pdf", pageCount: DEMO_PAGES.length, vendor: "edr", bytes: demoPdfBytes().byteLength, pages: DEMO_PAGES.map((_, i) => ({ page: i + 1, section: null, table: null, database: null, imageOnly: false })) });
    }
    const pageRaw = url.searchParams.get("page");
    if (pageRaw) {
      const n = Number(pageRaw);
      const text = DEMO_PAGES[n - 1];
      if (!text) return Response.json({ error: "Page not found" }, { status: 404 });
      return Response.json({ id, name: DEMO_PDF_NAME, pageCount: DEMO_PAGES.length, page: n, text });
    }
    const bytes = demoPdfBytes();
    return new Response(Buffer.from(bytes), {
      headers: { "content-type": "application/pdf", "content-disposition": `inline; filename="${DEMO_PDF_NAME}"`, "cache-control": "private, no-store", "x-content-type-options": "nosniff" },
    });
  }
  const doc = await getDocument(id);
  const session = await getSession().catch(() => null);
  const { grant, storyOrg } = await grantContext(req);
  if (!doc || !canSeeDoc(doc, viewerOf(session, grant), storyOrg ?? doc.orgId)) return Response.json({ error: "Not found" }, { status: 404 });

  const url = new URL(req.url);
  const pages = await loadDocPages(id);

  if (url.searchParams.get("meta") === "1") {
    return Response.json({
      id: doc.id,
      name: doc.name,
      kind: doc.kind,
      mimeType: doc.mimeType,
      pageCount: doc.pageCount ?? pages.length,
      vendor: doc.vendor,
      bytes: doc.bytes,
      pages: pages.map((p) => ({ page: p.page, section: p.section ?? null, table: p.table ?? null, database: p.database ?? null, imageOnly: !!p.imageOnly })),
    });
  }

  const pageRaw = url.searchParams.get("page");
  if (pageRaw) {
    const n = Number(pageRaw);
    if (!Number.isInteger(n) || n < 1) return Response.json({ error: "page must be a 1-based integer" }, { status: 400 });
    const page = pages.find((p) => p.page === n);
    if (!page) return Response.json({ error: "Page not found" }, { status: 404 });
    return Response.json({ id: doc.id, name: doc.name, pageCount: doc.pageCount ?? pages.length, ...page });
  }

  const file = await loadOriginal(id, doc.storageKey, doc.name);
  if (!file) return Response.json({ error: "Original file is not stored for this document" }, { status: 404 });
  const mime = doc.mimeType || file.contentType || "application/octet-stream";
  const download = url.searchParams.get("download") === "1";
  return new Response(new Uint8Array(file.bytes), {
    headers: {
      "content-type": mime,
      "content-disposition": `${download ? "attachment" : "inline"}; filename="${doc.name.replace(/"/g, "")}"`,
      "cache-control": "private, no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

export async function HEAD(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const res = await GET(req, ctx);
  return new Response(null, { status: res.status, headers: res.headers });
}
