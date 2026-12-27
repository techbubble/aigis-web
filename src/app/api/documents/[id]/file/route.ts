import { canSeeDoc, getDocument, loadDocPages } from "@/lib/documents";
import { readOriginal } from "@/lib/media";
import { getSession, viewerOf } from "@/lib/tenancy";

export const dynamic = "force-dynamic";

// GET /api/documents/:id/file
//   default: original bytes (PDF, DOCX, …) for click-to-source viewing
//   ?meta=1: page count, mime type, vendor, storage metadata
//   ?page=N: that page's extracted text and section/table context
// Auth: same visibility rules as the document library.
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const doc = await getDocument(id);
  const session = await getSession().catch(() => null);
  if (!doc || !canSeeDoc(doc, viewerOf(session), doc.orgId)) return Response.json({ error: "Not found" }, { status: 404 });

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

  if (!doc.storageKey) return Response.json({ error: "Original file is not stored for this document" }, { status: 404 });
  const file = await readOriginal(doc.storageKey);
  if (!file) return Response.json({ error: "Original file is missing" }, { status: 404 });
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
