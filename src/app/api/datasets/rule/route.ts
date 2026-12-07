import { nanoid } from "nanoid";
import { saveDataset } from "@/lib/store";
import { getSession } from "@/lib/tenancy";
import { hasFeature } from "@/lib/plans";
import type { Dataset } from "@/lib/types";

export const dynamic = "force-dynamic";

// POST /api/datasets/rule { name } -> a story of every organization and
// public document of the caller's organization, gathered each time it is
// opened. Everyone in the organization can open it.
export async function POST(req: Request) {
  const s = await getSession();
  if (!s?.org) return Response.json({ error: "Set up your organization first" }, { status: 403 });
  if (!s.superAdmin && !hasFeature(s.org.plan, "share")) return Response.json({ error: "The organization story is part of Pro.", code: "pro" }, { status: 403 });
  const b = (await req.json().catch(() => ({}))) as { name?: unknown };
  const name = (typeof b.name === "string" && b.name.trim().slice(0, 120)) || "Organization documents";
  const ds: Dataset = {
    id: nanoid(10),
    name,
    createdAt: new Date().toISOString(),
    sources: [],
    events: [],
    summary: { count: 0, tMin: null, tMax: null, categories: [], topPlaces: [], bbox: null, dropped: { noTime: 0, noLocation: 0, lowConfidence: 0 } },
    org: s.org.id,
    owner: s.user.id,
    composed: true,
    rule: "organization",
    discoveryKey: "",
  };
  await saveDataset(ds);
  return Response.json({ id: ds.id });
}
