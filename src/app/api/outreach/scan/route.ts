import { getSession } from "@/lib/tenancy";
import { sql } from "@/lib/db";
import { scanSite } from "@/lib/outreach/scrape";
import { findWebReports, galleryMatch, profileSite } from "@/lib/outreach/extract";
import { createRun } from "@/lib/outreach/run";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

// POST /api/outreach/scan { url } -> the run: company, markets, people with
// their email addresses, documents from the site and the web, and the
// gallery Market Report for the same county if there is one. Operator only.
export async function POST(req: Request) {
  const s = await getSession();
  if (!s?.superAdmin) return Response.json({ error: "Not found" }, { status: 404 });
  const b = (await req.json().catch(() => null)) as { url?: string } | null;
  if (!b?.url?.trim()) return Response.json({ error: "Enter a company website." }, { status: 400 });
  try {
    const scan = await scanSite(b.url.trim());
    if (!scan.pages.length) return Response.json({ error: "The site returned no pages that robots.txt allows." }, { status: 422 });
    const profile = await profileSite(scan);
    const reports = profile.docs.filter((d) => d.kind === "market-report");
    if (reports.length < 2 && profile.markets[0]) profile.docs.push(...(await findWebReports(profile.markets[0]).catch(() => [])));
    const gallery = galleryMatch(profile.markets);
    const run = await createRun(scan.origin, new URL(scan.origin).hostname.replace(/^www\./, ""), profile, gallery);
    const emails = profile.people.map((p) => p.email);
    const [sent, suppressed, members] = await Promise.all([
      sql`select email from outreach_sent where email = any(${emails})`,
      sql`select email from suppressions where email = any(${emails})`,
      sql`select email from members where email = any(${emails})`,
    ]);
    return Response.json({
      run,
      pages: scan.pages.map((p) => p.url),
      blocked: Object.fromEntries([
        ...members.map((r) => [r.email, "already a Telligis user"]),
        ...sent.map((r) => [r.email, "already emailed"]),
        ...suppressed.map((r) => [r.email, "unsubscribed"]),
      ]),
    });
  } catch (err) {
    return Response.json({ error: (err as Error).message }, { status: 422 });
  }
}
