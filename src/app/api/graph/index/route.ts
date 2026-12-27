import { getSession } from "@/lib/tenancy";
import { GraphAccessError, indexDocument, indexRecords, indexStory, type ExtractedGraphRecord } from "@/lib/graph";
import type { GeoEvent } from "@/lib/types";

export const dynamic = "force-dynamic";

// POST /api/graph/index
// { documentId } | { storyId } | { events, documentId?, documentName? } | { records }
// Indexes the caller's organization documents into its private regional graph.
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Sign in to index firm findings" }, { status: 401 });
  if (!s.org) return Response.json({ error: "Set up your organization first" }, { status: 403 });
  const body = (await req.json().catch(() => ({}))) as {
    documentId?: unknown;
    storyId?: unknown;
    documentName?: unknown;
    events?: unknown;
    records?: unknown;
  };
  const viewer = { email: s.user.email, orgId: s.org.id, superuser: s.superAdmin };
  try {
    if (typeof body.documentId === "string" && body.documentId && !Array.isArray(body.events)) {
      return Response.json(await indexDocument(s.org.id, body.documentId, viewer));
    }
    if (typeof body.storyId === "string" && body.storyId) {
      return Response.json(await indexStory(s.org.id, body.storyId, viewer));
    }
    if (Array.isArray(body.records)) {
      return Response.json(await indexRecords(s.org.id, body.records as ExtractedGraphRecord[]));
    }
    if (Array.isArray(body.events)) {
      const { indexEvents } = await import("@/lib/graph");
      const docId = typeof body.documentId === "string" ? body.documentId : null;
      const docName = typeof body.documentName === "string" ? body.documentName : null;
      return Response.json(await indexEvents(s.org.id, body.events as GeoEvent[], { id: docId, name: docName }));
    }
    return Response.json({ error: "documentId, storyId, events or records required" }, { status: 400 });
  } catch (err) {
    if (err instanceof GraphAccessError) return Response.json({ error: err.message }, { status: err.status });
    const message = (err as Error).message || "Index failed";
    if (/relation .* does not exist/i.test(message)) return Response.json({ error: "Firm graph tables are not migrated yet" }, { status: 503 });
    return Response.json({ error: message }, { status: 500 });
  }
}
