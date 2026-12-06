import { normalizeEmail, startSession, verifyCode } from "@/lib/auth";
import { acceptInvite, touchMember } from "@/lib/tenancy";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

// POST /api/auth/verify { email, code, token }  -> starts a session when the
// code matches. An invited address joins its organization here; an address
// with no organization and no invitation gets needsOrg, and the sign-in form
// then asks for the organization's name and industry.
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { email?: unknown; code?: unknown; token?: unknown };
  const email = normalizeEmail(body.email);
  const code = typeof body.code === "string" ? body.code.replace(/\D/g, "") : "";
  const token = typeof body.token === "string" ? body.token : "";
  if (!email || code.length !== 6 || !token) return Response.json({ error: "Enter the 6-digit code" }, { status: 400 });
  const result = verifyCode(email, code, token);
  if (result === "expired") return Response.json({ error: "That code has expired. Send a new one." }, { status: 401 });
  if (result !== "ok") return Response.json({ error: "That code does not match. Use the code from the newest email; each new send replaces the previous one." }, { status: 401 });
  const user = await startSession(email);
  let member = (await sql`select org_id from members where email = ${email}`)[0];
  if (!member && (await acceptInvite(email))) member = (await sql`select org_id from members where email = ${email}`)[0];
  if (member) await touchMember(email);
  return Response.json({ ok: true, needsOrg: !member, user: { email: user.email, name: user.name } });
}
