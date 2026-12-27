import { getSession } from "@/lib/tenancy";
import { GraphAccessError, nearbyPriorFindings, nearbyQueryFromParams } from "@/lib/graph";

export const dynamic = "force-dynamic";

// GET /api/graph/nearby?lat=&lng=&radiusMiles=1
// Prior firm findings within the ASTM search radius, scoped to the caller's
// organization and cited back to the source document and page.
export async function GET(req: Request) {
  if (new URL(req.url).searchParams.get("demo") === "1") {
    const { demoPriorFindings } = await import("@/lib/demo/package");
    return Response.json(demoPriorFindings(), { headers: { "cache-control": "no-store" } });
  }
  const s = await getSession();
  if (!s) return Response.json({ error: "Sign in to search prior firm findings" }, { status: 401 });
  if (!s.org) return Response.json({ error: "Set up your organization first" }, { status: 403 });
  try {
    const query = nearbyQueryFromParams(new URL(req.url).searchParams);
    const result = await nearbyPriorFindings(s.org.id, query, { email: s.user.email, orgId: s.org.id, superuser: s.superAdmin });
    return Response.json(result, { headers: { "cache-control": "no-store" } });
  } catch (err) {
    if (err instanceof GraphAccessError) return Response.json({ error: err.message }, { status: err.status });
    const message = (err as Error).message || "Nearby search failed";
    if (/relation .* does not exist/i.test(message)) return Response.json({ error: "Firm graph tables are not migrated yet", findings: [] }, { status: 503 });
    return Response.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Sign in to search prior firm findings" }, { status: 401 });
  if (!s.org) return Response.json({ error: "Set up your organization first" }, { status: 403 });
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  try {
    const query = nearbyQueryFromParams(body);
    const result = await nearbyPriorFindings(s.org.id, query, { email: s.user.email, orgId: s.org.id, superuser: s.superAdmin });
    return Response.json(result, { headers: { "cache-control": "no-store" } });
  } catch (err) {
    if (err instanceof GraphAccessError) return Response.json({ error: err.message }, { status: err.status });
    const message = (err as Error).message || "Nearby search failed";
    if (/relation .* does not exist/i.test(message)) return Response.json({ error: "Firm graph tables are not migrated yet", findings: [] }, { status: 503 });
    return Response.json({ error: message }, { status: 500 });
  }
}
