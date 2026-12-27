import type { Metadata } from "next";
import Link from "next/link";
import { Logo } from "@/components/Logo";

export const metadata: Metadata = { title: "Page not found · Telligis" };

export default function NotFound() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
      <Logo size={48} />
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">This page is not in the package</h1>
      <p className="mt-3 max-w-md text-mist">The link may be outdated. Open the live Phase I demo or return to the Telligis home page.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/demo" className="rounded-full bg-glow px-6 py-2.5 text-sm font-semibold text-ink hover:opacity-90">
          Explore live Phase I demo
        </Link>
        <Link href="/" className="rounded-full border border-fog/60 px-6 py-2.5 text-sm font-semibold text-fog hover:bg-fog/5">
          Home
        </Link>
      </div>
    </main>
  );
}
