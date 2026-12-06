import { createOrg, getSession } from "@/lib/tenancy";
import { INDUSTRIES } from "@/lib/plans";

export const dynamic = "force-dynamic";

const clean = (v: unknown, max: number) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ").slice(0, max) : "");
const industryOk = (v: string) => (INDUSTRIES as readonly string[]).includes(v);

// POST /api/org { name, industry } -> creates the signed-in person's
// organization, with them as its first admin.
export async function POST(req: Request) {
  const s = await getSession();
  if (!s) return Response.json({ error: "Sign in first" }, { status: 401 });
  if (s.org) return Response.json({ error: `You already belong to ${s.org.name}.` }, { status: 409 });
  const b = (await req.json().catch(() => ({}))) as { name?: unknown; industry?: unknown };
  const name = clean(b.name, 120);
  const industry = clean(b.industry, 80);
  if (name.length < 2) return Response.json({ error: "Enter your organization's name" }, { status: 400 });
  if (!industryOk(industry)) return Response.json({ error: "Choose an industry" }, { status: 400 });
  const id = await createOrg(s.user.email, name, industry);
  return Response.json({ ok: true, id });
}

// PATCH /api/org { name?, industry? } -> admins rename or reclassify their organization.
export async function PATCH(req: Request) {
  const s = await getSession();
  if (!s?.org || s.role !== "admin") return Response.json({ error: "Only admins can change the organization" }, { status: 403 });
  const b = (await req.json().catch(() => ({}))) as { name?: unknown; industry?: unknown };
  const name = clean(b.name, 120);
  const industry = clean(b.industry, 80);
  const { sql } = await import("@/lib/db");
  if (name.length >= 2) await sql`update organizations set name = ${name} where id = ${s.org.id}`;
  if (industry && industryOk(industry)) await sql`update organizations set industry = ${industry} where id = ${s.org.id}`;
  return Response.json({ ok: true });
}
