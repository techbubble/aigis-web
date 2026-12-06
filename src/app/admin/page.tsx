import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { clientSession, getSession, listOrgs } from "@/lib/tenancy";
import { AdminOrgs } from "./AdminOrgs";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin · Telligis", robots: { index: false } };

// The Telligis operator's console: every organization, with its plan and
// extra seats. Until billing exists, this is where Pro is turned on.
export default async function AdminPage() {
  const s = await getSession();
  if (!s?.superAdmin) notFound();
  const orgs = await listOrgs();
  return (
    <main className="flex-1">
      <SiteHeader user={clientSession(s)} />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-6">
        <h1 className="text-3xl font-semibold tracking-tight">Organizations</h1>
        <p className="mt-2 text-mist">{orgs.length} organizations. Set a plan and extra seats; changes apply on the next page load.</p>
        <AdminOrgs initial={orgs} />
      </div>
    </main>
  );
}
