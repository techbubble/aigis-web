import { getSession, seatsFor, seatsUsed } from "@/lib/tenancy";
import { sendMail } from "@/lib/mail";
import { superusers } from "@/lib/auth";
import { PLANS } from "@/lib/plans";

export const dynamic = "force-dynamic";

// POST /api/org/upgrade { plan?, seats?, note? } -> asks Telligis to move
// the organization to Solo or Pro. There is no billing yet: the request is emailed to the
// Telligis admin, who sets the plan in /admin.
export async function POST(req: Request) {
  const s = await getSession();
  if (!s?.org) return Response.json({ error: "Sign in first" }, { status: 401 });
  if (s.role !== "admin") return Response.json({ error: "Ask an admin of your organization to upgrade." }, { status: 403 });
  const to = superusers()[0] ?? "";
  if (!to) return Response.json({ error: "Upgrades are not available yet." }, { status: 503 });
  const b = (await req.json().catch(() => ({}))) as { plan?: unknown; seats?: unknown; note?: unknown };
  const plan = b.plan === "solo" ? "solo" : "pro";
  const name = PLANS[plan].name;
  const seats = typeof b.seats === "number" && Number.isInteger(b.seats) && b.seats > 0 && b.seats < 10000 ? b.seats : null;
  const note = typeof b.note === "string" ? b.note.slice(0, 1000) : "";
  await sendMail(
    to,
    `${name} request: ${s.org.name}`,
    `${s.user.email} asked to move ${s.org.name} (${s.org.industry}) to ${name}.\n\nOrganization id: ${s.org.id}\nCurrent plan: ${s.org.plan}\nSeats in use: ${await seatsUsed(s.org.id)} of ${seatsFor(s.org)}\nSeats wanted: ${seats ?? "not given"}\n${note ? `\nNote: ${note}\n` : ""}\nSet the plan at /admin.`,
  );
  return Response.json({ ok: true });
}
