"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AccountMenu, type SessionUser } from "./AccountMenu";

// The landing header's navigation: inline links on wide screens, a
// hamburger that drops a panel on phones.
export function LandingNav({ user }: { user: SessionUser }) {
  const [open, setOpen] = useState(false);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);
  return (
    <>
      <nav className="hidden items-center gap-8 text-lg text-mist md:flex md:text-xl">
        <Link href="/pricing" className="text-base font-medium hover:text-fog">
          Pricing
        </Link>
        <Link href="/faq" className="text-base font-medium hover:text-fog">
          FAQ
        </Link>
        <Link href="/contact" className="text-base font-medium hover:text-fog">
          Contact
        </Link>
        <Link href="/studio" className="rounded-full bg-glow px-6 py-2 text-base font-semibold text-ink shadow-[0_8px_24px_-10px_rgba(23,105,255,0.45)] transition hover:opacity-90">
          New package
        </Link>
        <AccountMenu user={user} />
      </nav>
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex h-11 w-11 items-center justify-center rounded-lg border border-line text-fog md:hidden"
        aria-label={open ? "Close menu" : "Open menu"}
        aria-expanded={open}
      >
        <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          {open ? <path d="M5 5l12 12M17 5L5 17" /> : <path d="M3 6h16M3 11h16M3 16h16" />}
        </svg>
      </button>
      {open && (
        <div className="absolute inset-x-0 top-full z-40 px-6 pb-4 md:hidden">
          <div className="flex flex-col overflow-hidden rounded-2xl border border-line bg-ink-2 text-lg shadow-2xl">
            <Link href="/pricing" onClick={() => setOpen(false)} className="border-b border-line px-5 py-4 text-fog">
              Pricing
            </Link>
            <Link href="/faq" onClick={() => setOpen(false)} className="border-b border-line px-5 py-4 text-fog">
              FAQ
            </Link>
            <Link href="/contact" onClick={() => setOpen(false)} className="border-b border-line px-5 py-4 text-fog">
              Contact
            </Link>
            <div className="flex items-center justify-between px-5 py-4">
              <Link href="/studio" onClick={() => setOpen(false)} className="rounded-full bg-glow px-6 py-2 text-base font-semibold text-ink hover:opacity-90">
                New package
              </Link>
              <AccountMenu user={user} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
