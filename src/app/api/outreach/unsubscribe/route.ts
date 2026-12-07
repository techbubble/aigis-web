import { sql } from "@/lib/db";
import { normalizeEmail, verifyData } from "@/lib/auth";

export const dynamic = "force-dynamic";

// GET (the link in the email) and POST (one-click List-Unsubscribe) add the
// address to the suppression list. The signature proves the link came from
// an email Telligis sent to that address.
async function handle(req: Request) {
  const u = new URL(req.url);
  const email = normalizeEmail(u.searchParams.get("e"));
  if (!email || !verifyData("unsubscribe", email, u.searchParams.get("s"))) return new Response("Invalid link.", { status: 400, headers: { "content-type": "text/plain" } });
  await sql`insert into suppressions (email) values (${email}) on conflict (email) do nothing`;
  return new Response(
    `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unsubscribed · Telligis</title><meta name="robots" content="noindex"></head><body style="font-family:system-ui,sans-serif;max-width:560px;margin:80px auto;padding:0 24px;color:#0f172a"><h1 style="font-size:24px">Unsubscribed</h1><p>${email} will receive no further email from Telligis.</p></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8" } },
  );
}
export const GET = handle;
export const POST = handle;
