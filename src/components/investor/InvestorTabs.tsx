"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { INVESTOR_SECTIONS } from "@/app/investor/sections";

// Section tabs under the site header, so every investor page shows where it
// sits in the folder.
export function InvestorTabs() {
  const path = usePathname();
  const tabs = [{ href: "/investor", title: "Overview", color: "var(--fog)" }, ...INVESTOR_SECTIONS];
  return (
    <nav className="border-b border-line">
      <div className="mx-auto flex max-w-7xl items-center gap-1 overflow-x-auto px-6">
        <span className="mr-4 shrink-0 text-xs font-semibold uppercase tracking-[0.2em] text-dim">Investor</span>
        {tabs.map((t) => {
          const active = path === t.href;
          return (
            <Link
              key={t.href}
              href={t.href}
              className={`shrink-0 border-b-2 px-3 py-3 text-sm font-medium transition ${active ? "text-fog" : "border-transparent text-mist hover:text-fog"}`}
              style={active ? { borderColor: t.color } : undefined}
            >
              {t.title}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
