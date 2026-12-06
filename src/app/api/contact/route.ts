import { sendMail } from "@/lib/mail";
import { getSession } from "@/lib/tenancy";
import { CONTACT_TOPICS as TOPICS } from "@/lib/contact";

export const dynamic = "force-dynamic";

// Where inquiries go. Read on the server only; the address never reaches
// the page.
const TO = () => (process.env.CONTACT_EMAIL ?? "").trim() || "nik@kalyani.com";

// A few messages per address per hour, per server instance.
const recent = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now(),
    hour = 3600_000;
  const list = (recent.get(ip) ?? []).filter((t) => now - t < hour);
  list.push(now);
  recent.set(ip, list);
  if (recent.size > 5000) recent.clear();
  return list.length > 5;
}

const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// POST /api/contact { name, email, company, topic, message, website }
// Emails the inquiry to Telligis with Reply-To set to the sender.
// `website` is a hidden field people never fill; bots do.
export async function POST(req: Request) {
  const b = (await req.json().catch(() => null)) as Record<string, unknown> | null;
  if (!b) return Response.json({ error: "Invalid request" }, { status: 400 });
  if (str(b.website, 200)) return Response.json({ ok: true });

  const name = str(b.name, 120),
    email = str(b.email, 200).toLowerCase(),
    company = str(b.company, 160),
    message = str(b.message, 5000);
  const topic = (TOPICS as readonly string[]).includes(str(b.topic, 40)) ? str(b.topic, 40) : "Other";
  if (!name) return Response.json({ error: "Enter your name." }, { status: 400 });
  if (!EMAIL.test(email)) return Response.json({ error: "Enter a valid email address." }, { status: 400 });
  if (message.length < 10) return Response.json({ error: "Enter a message of at least 10 characters." }, { status: 400 });

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (limited(ip)) return Response.json({ error: "Too many messages. Try again in an hour." }, { status: 429 });

  const s = await getSession().catch(() => null);
  const lines = [
    `Name: ${name}`,
    `Email: ${email}`,
    `Company: ${company || "not given"}`,
    `Topic: ${topic}`,
    s ? `Signed in as: ${s.user.email}${s.org ? ` (${s.org.name}, ${s.org.plan})` : ""}` : "Signed in: no",
    "",
    message,
  ];
  try {
    await sendMail(TO(), `Telligis inquiry: ${topic} from ${name}${company ? `, ${company}` : ""}`.replace(/[\r\n]+/g, " "), lines.join("\n"), { replyTo: email });
  } catch (err) {
    console.error("[contact] send failed", err);
    return Response.json({ error: "The message could not be sent. Try again later." }, { status: 502 });
  }
  return Response.json({ ok: true });
}
