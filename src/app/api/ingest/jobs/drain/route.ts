import { after } from "next/server";
import { promises as fs } from "node:fs";
import path from "node:path";
import { advanceIngestJob, jobToken, loadJob } from "@/lib/ingest/jobs";

export const maxDuration = 300;
export const dynamic = "force-dynamic";

function authorized(req: Request): boolean {
  const secret = process.env.CRON_SECRET || process.env.AUTH_SECRET;
  if (!secret) return false;
  const header = req.headers.get("authorization") || "";
  return header === `Bearer ${secret}`;
}

async function queuedIds(): Promise<string[]> {
  const dir = path.join(process.cwd(), ".data", "jobs");
  try {
    const names = await fs.readdir(dir);
    return names.filter((n) => n.endsWith(".json") && !n.endsWith(".work.json")).map((n) => n.replace(/\.json$/, ""));
  } catch {
    return [];
  }
}

// POST /api/ingest/jobs/drain -> advance queued jobs without a browser tab.
export async function POST(req: Request) {
  if (!authorized(req)) return Response.json({ error: "Not allowed" }, { status: 401 });
  const origin = new URL(req.url).origin;
  const ids = await queuedIds();
  const advanced: string[] = [];
  for (const id of ids.slice(0, 4)) {
    const job = await loadJob(id);
    if (!job || (job.status !== "queued" && job.status !== "running")) continue;
    const next = await advanceIngestJob(id);
    advanced.push(id);
    if (next.status === "queued") {
      after(() =>
        fetch(`${origin}/api/ingest/jobs/${id}/continue`, {
          method: "POST",
          headers: { "x-ingest-job-token": jobToken(id) },
        }).catch(() => null),
      );
    }
  }
  return Response.json({ ok: true, advanced });
}

export async function GET(req: Request) {
  return POST(req);
}
