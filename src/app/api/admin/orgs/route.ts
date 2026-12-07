import { PLAN_IDS, type Plan } from "@/lib/plans";
import { getSession, listOrgs } from "@/lib/tenancy";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

// The Telligis operator's view of every organization; plans are set here
// until billing exists.
export async function GET() {
  const s = await getSession();
  if (!s?.superAdmin) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(await listOrgs());
}

// PATCH /api/admin/orgs { id, plan?, extraSeats? }
export async function PATCH(req: Request) {
  const s = await getSession();
  if (!s?.superAdmin) return Response.json({ error: "Not found" }, { status: 404 });
  const b = (await req.json().catch(() => ({}))) as { id?: unknown; plan?: unknown; extraSeats?: unknown };
  if (typeof b.id !== "string") return Response.json({ error: "id required" }, { status: 400 });
  if (PLAN_IDS.includes(b.plan as Plan)) await sql`update organizations set plan = ${b.plan} where id = ${b.id}`;
  if (typeof b.extraSeats === "number" && Number.isInteger(b.extraSeats) && b.extraSeats >= 0 && b.extraSeats <= 1000) await sql`update organizations set extra_seats = ${b.extraSeats} where id = ${b.id}`;
  return Response.json({ ok: true });
}
