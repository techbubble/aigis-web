import { getSession } from "@/lib/tenancy";
import { ndjsonStream } from "@/lib/ndjson";
import { galleryMatch } from "@/lib/outreach/extract";
import { build, loadRun } from "@/lib/outreach/run";
import { normalizeEmail } from "@/lib/auth";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

// POST /api/outreach/build { id, market, recipients, docs: url[], gallery }
// -> NDJSON progress while it creates the organization, invites the
// recipients, builds the story from the documents and writes the briefing
// and email drafts. Operator only.
export async function POST(req: Request) {
  const s = await getSession();
  if (!s?.superAdmin) return Response.json({ error: "Not found" }, { status: 404 });
  const b = (await req.json().catch(() => null)) as { id?: string; market?: string; recipients?: string[]; docs?: string[]; gallery?: boolean } | null;
  const run = b?.id ? await loadRun(b.id) : null;
  if (!run) return Response.json({ error: "Run not found" }, { status: 404 });
  if (run.viewId) return Response.json({ error: "This run is already built." }, { status: 409 });
  const known = new Set(run.data.profile.people.map((p) => p.email));
  const recipients = (b!.recipients ?? []).map(normalizeEmail).filter((e): e is string => !!e && known.has(e));
  if (!recipients.length) return Response.json({ error: "Choose at least one person." }, { status: 400 });
  const urls = new Set(b!.docs ?? []);
  const docs = run.data.profile.docs.filter((d) => urls.has(d.url)).slice(0, 6);
  const gallery = b!.gallery ? (run.data.gallery ?? galleryMatch(run.data.profile.markets)) : null;
  if (!docs.length && !gallery && !run.storyId) return Response.json({ error: "Choose at least one document." }, { status: 400 });
  const market = (b!.market ?? "").trim().slice(0, 80) || run.data.market || run.company;
  const origin = new URL(req.url).origin;
  return ndjsonStream((emit) => build(run, { market, recipients, docs, galleryFiles: gallery }, s.user.email, origin, emit));
}
