import { getSession } from "@/lib/tenancy";
import { loadRun } from "@/lib/outreach/run";

export const dynamic = "force-dynamic";

// GET /api/outreach/run?id= -> one run. Operator only.
export async function GET(req: Request) {
  const s = await getSession();
  if (!s?.superAdmin) return Response.json({ error: "Not found" }, { status: 404 });
  const run = await loadRun(new URL(req.url).searchParams.get("id") ?? "");
  return run ? Response.json({ run }) : Response.json({ error: "Not found" }, { status: 404 });
}
