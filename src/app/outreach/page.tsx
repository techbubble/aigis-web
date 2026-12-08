import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { clientSession, getSession } from "@/lib/tenancy";
import { listRuns } from "@/lib/outreach/run";
import { Outreach } from "./Outreach";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Outreach · Telligis", robots: { index: false, follow: false } };

// The operator's outreach console: a company website in; its organization,
// people, a story of its region's losses, a shared briefing and the
// emails out. Anyone else gets a 404.
export default async function OutreachPage() {
  const s = await getSession();
  if (!s?.superAdmin) notFound();
  const runs = await listRuns();
  return (
    <main className="flex-1">
      <SiteHeader user={clientSession(s)} />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-6">
        <h1 className="text-3xl font-semibold tracking-tight">Outreach</h1>
        <p className="mt-2 text-mist">An insurance company's website in: its people, a map of its region's property losses from public data, a briefing link and an email to each person.</p>
        <Outreach initial={runs} postal={!!process.env.OUTREACH_POSTAL_ADDRESS?.trim()} />
      </div>
    </main>
  );
}
