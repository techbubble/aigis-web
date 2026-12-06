import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { clientSession, getSession, listInvites, listMembers, seatsFor } from "@/lib/tenancy";
import { OrgSettings } from "./OrgSettings";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Organization · Telligis", robots: { index: false } };

export default async function SettingsPage() {
  const s = await getSession();
  if (!s?.org) redirect("/signin?next=%2Fsettings");
  const [members, invites] = await Promise.all([listMembers(s.org.id), listInvites(s.org.id)]);
  return (
    <main className="flex-1">
      <SiteHeader user={clientSession(s)} />
      <div className="mx-auto max-w-4xl px-6 pb-24 pt-6">
        <OrgSettings
          me={s.user.email}
          admin={s.role === "admin"}
          org={{ name: s.org.name, industry: s.org.industry, plan: s.org.plan }}
          seatLimit={seatsFor(s.org)}
          initialMembers={members}
          initialInvites={invites}
        />
      </div>
    </main>
  );
}
