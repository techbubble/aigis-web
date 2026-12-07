import { canManageDoc, getDocument, setVisibility, VISIBILITIES } from "@/lib/documents";
import { getSession } from "@/lib/tenancy";
import { hasFeature } from "@/lib/plans";
import type { Visibility } from "@/lib/types";

export const dynamic = "force-dynamic";

// PATCH /api/documents/:id { visibility } -> who may see the document:
// "private" (the person who added it), "organization" or "public"
// (superusers only). Changes every story the document is in.
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const s = await getSession();
  const doc = await getDocument(id);
  if (!doc || !canManageDoc(doc, s)) return Response.json({ error: "Not found" }, { status: 404 });
  const b = (await req.json().catch(() => ({}))) as { visibility?: unknown };
  const v = b.visibility as Visibility;
  if (!VISIBILITIES.includes(v)) return Response.json({ error: "visibility must be private, organization or public" }, { status: 400 });
  if (v === "public" && !s!.superAdmin) return Response.json({ error: "Only Telligis can make a document public." }, { status: 403 });
  if (v === "organization" && !s!.superAdmin && !hasFeature(s!.org?.plan, "share")) return Response.json({ error: "Sharing documents with your team is part of Pro.", code: "pro" }, { status: 403 });
  if (v === "organization" && !doc.orgId) return Response.json({ error: "This document has no organization." }, { status: 400 });
  if (v === "private" && doc.uploadedBy !== s!.user.email) return Response.json({ error: "Only the person who added it can make it private." }, { status: 403 });
  await setVisibility(id, v);
  return Response.json({ ok: true, visibility: v });
}
