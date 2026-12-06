import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LandingNav } from "@/components/LandingNav";
import { InvestorTabs } from "@/components/investor/InvestorTabs";
import { clientSession, getSession } from "@/lib/tenancy";

export const metadata: Metadata = {
  title: "Telligis for investors",
  robots: { index: false, follow: false, nocache: true, googleBot: { index: false, follow: false } },
};

// Linked from the nav, kept out of search indexes. Same header and footer as
// the rest of the site, plus the folder's section tabs.
export default async function InvestorsLayout({ children }: { children: React.ReactNode }) {
  const user = clientSession(await getSession());
  return (
    <main className="flex-1 overflow-x-hidden">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <Link href="/" className="flex items-center gap-3" aria-label="Telligis home">
          <Logo size={56} />
          <span className="text-2xl font-semibold tracking-[0.2em] md:text-3xl">TELLIGIS</span>
        </Link>
        <LandingNav user={user} />
      </header>
      <InvestorTabs />
      {children}
      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-dim">
          <div className="flex items-center gap-2">
            <Logo size={18} /> Telligis · commercial real estate maps and briefings
          </div>
          <div>For investors. Not indexed by search engines.</div>
        </div>
      </footer>
    </main>
  );
}
