import { normalizeEmail } from "@/lib/auth";
import { getSession, invite, listInvites, listMembers, removeMember, seatsFor, seatsUsed, setRole, type Role } from "@/lib/tenancy";
import { sendMail } from "@/lib/mail";

export const dynamic = "force-dynamic";
const role = (v: unknown): Role | null => (v === "admin" || v === "member" ? v : null);

// GET /api/org/members -> members, pending invitations and seats.
export async function GET() {
  const s = await getSession();
  if (!s?.org) return Response.json({ error: "No organization" }, { status: 403 });
  const [members, invites, used] = await Promise.all([listMembers(s.org.id), listInvites(s.org.id), seatsUsed(s.org.id)]);
  return Response.json({ members, invites, seats: { used, limit: seatsFor(s.org) } });
}

// POST /api/org/members { email, role } -> admins invite someone; they join on first sign-in.
export async function POST(req: Request) {
  const s = await getSession();
  if (!s?.org || s.role !== "admin") return Response.json({ error: "Only admins can invite" }, { status: 403 });
  const b = (await req.json().catch(() => ({}))) as { email?: unknown; role?: unknown };
  const email = normalizeEmail(b.email);
  const r = role(b.role) ?? "member";
  if (!email) return Response.json({ error: "Enter a valid email address" }, { status: 400 });
  const err = await invite(s.org, email, r, s.user.email);
  if (err) return Response.json({ error: err }, { status: 409 });
  const origin = new URL(req.url).origin;
  try {
    await sendMail(
      email,
      `${s.user.name} invited you to ${s.org.name} on Telligis`,
      `${s.user.name} (${s.user.email}) invited you to join ${s.org.name} on Telligis as ${r === "admin" ? "an admin" : "a member"}.\n\nSign in with this email address to join: ${origin}/signin\n\nTelligis maps property insurance data and reports, from loss runs to catastrophe reports, by place and date, with a briefing for any area and period.`,
    );
  } catch (e) {
    console.error("[org] invite mail failed", e);
    return Response.json({ ok: true, mailed: false });
  }
  return Response.json({ ok: true, mailed: true });
}

// PATCH /api/org/members { email, role } -> admins make someone an admin or a member.
export async function PATCH(req: Request) {
  const s = await getSession();
  if (!s?.org || s.role !== "admin") return Response.json({ error: "Only admins can change roles" }, { status: 403 });
  const b = (await req.json().catch(() => ({}))) as { email?: unknown; role?: unknown };
  const email = normalizeEmail(b.email);
  const r = role(b.role);
  if (!email || !r) return Response.json({ error: "email and role required" }, { status: 400 });
  const err = await setRole(s.org.id, email, r);
  return err ? Response.json({ error: err }, { status: 409 }) : Response.json({ ok: true });
}

// DELETE /api/org/members?email= -> admins remove a member or cancel an
// invitation; anyone may remove themselves.
export async function DELETE(req: Request) {
  const s = await getSession();
  if (!s?.org) return Response.json({ error: "No organization" }, { status: 403 });
  const email = normalizeEmail(new URL(req.url).searchParams.get("email"));
  if (!email) return Response.json({ error: "email required" }, { status: 400 });
  if (s.role !== "admin" && email !== s.user.email) return Response.json({ error: "Only admins can remove people" }, { status: 403 });
  const err = await removeMember(s.org.id, email);
  return err ? Response.json({ error: err }, { status: 409 }) : Response.json({ ok: true });
}
