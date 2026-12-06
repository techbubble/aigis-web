import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LandingNav } from "@/components/LandingNav";
import type { SessionUser } from "@/components/AccountMenu";

// The landing header for plain pages: wordmark home, navigation on the right.
export function SiteHeader({ user }: { user: SessionUser }) {
  return (
    <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
      <Link href="/" className="flex items-center gap-3">
        <Logo size={48} />
        <span className="text-2xl font-semibold tracking-[0.2em]">TELLIGIS</span>
      </Link>
      <LandingNav user={user} />
    </header>
  );
}
