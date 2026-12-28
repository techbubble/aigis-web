import Link from "next/link";
import { Logo } from "@/components/Logo";
import { LandingNav } from "@/components/LandingNav";
import { clientSession, getSession } from "@/lib/tenancy";

export default async function Home() {
  const user = clientSession(await getSession());
  return (
    <main className="flex-1 overflow-x-clip">
      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 grid-bg" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 hero-fade-b" />

        <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-3">
            <Logo size={56} spin />
            <span className="text-2xl font-semibold tracking-[0.2em] md:text-3xl">TELLIGIS</span>
          </div>
          <LandingNav user={user} />
        </header>

        <div className="relative z-10 mx-auto max-w-7xl px-6 pt-8 md:pt-14">
          <div className="mx-auto max-w-6xl text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">For environmental consultants</p>
            <h1 className="mt-4 text-balance text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl md:text-7xl">
              Turn a site packet into a <span className="font-serif-display font-normal italic text-glow">map of every risk</span>
            </h1>
            <p className="mx-auto mt-7 max-w-4xl text-lg leading-relaxed text-mist md:text-2xl">
              Upload hundreds of pages of spill records, underground tanks, past dry cleaners, historical maps, and prior site reports. Telligis plots every incident around the property on a timeline map and writes a risk summary. Click any finding to open the exact page and quote it came from.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/demo" className="rounded-full bg-glow px-7 py-3 text-base font-semibold text-ink hover:opacity-90">
                Try the live demo
              </Link>
              <Link href="/studio" className="rounded-full border border-fog/60 px-7 py-3 text-base font-semibold text-fog hover:bg-fog/5">
                Upload your files
              </Link>
            </div>
            <p className="mx-auto mt-5 max-w-3xl text-sm leading-relaxed text-dim">
              Built for Phase I environmental site assessments (ASTM E1527-21). Supports LightBox EDR, ERIS, and prior inspection PDFs. Telligis helps the reviewer; it does not replace the Environmental Professional or issue a signed opinion.
            </p>
          </div>
          {/* The pipeline, animated: documents in, extraction in the middle, events landing on the globe. */}
          <div className="relative -mx-6 mt-6 pb-10 md:mx-0 md:mt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/workflow-hero.svg?v=plain" alt="Site packets flow through Telligis into a map of spills, tanks, and past uses, then a cited risk summary" className="block w-full" width={1200} height={470} />
          </div>
        </div>
      </section>

      {/* Product */}
      <section id="product" className="mx-auto max-w-7xl scroll-mt-6 px-6 pb-24 pt-8">
        <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">Hours of cross-checking, done in minutes</h2>
        <p className="mt-3 max-w-3xl text-lg text-mist md:text-xl">
          A site review packet often runs 300 to 1,000+ pages. Checking every spill, tank, and old use by hand takes 8–15 hours. Telligis reads the packet, maps what happened around the property, and writes a summary you can check against the source.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-line bg-ink p-8">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">1 · Upload the packet</div>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">Spills, tanks, dry cleaners, old maps</h3>
            <p className="mt-3 text-base leading-relaxed text-mist">
              Drop in LightBox EDR or ERIS radius reports, historical maps, and prior Phase I or Phase II PDFs. Telligis pulls out every place, date, and listing and keeps the passage it came from.
            </p>
          </div>
          <div className="rounded-3xl border border-line bg-ink p-8">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">2 · See it on a map</div>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">Every incident, on a timeline</h3>
            <p className="mt-3 text-base leading-relaxed text-mist">
              The map opens on the property. Rings show how far the standard search goes. Slide the timeline to move through old uses, spill records, and neighboring sites in one view.
            </p>
          </div>
          <div className="rounded-3xl border border-line bg-ink p-8">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">3 · Check the sources</div>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">A risk summary you can click through</h3>
            <p className="mt-3 text-base leading-relaxed text-mist">
              The summary flags environmental risks (RECs): current problems, past issues that were closed, and leftover contamination under a control. Each finding opens the page and quote it came from.
            </p>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href="/demo" className="rounded-full bg-glow px-6 py-3 text-sm font-semibold text-ink hover:opacity-90">
            Try the live demo
          </Link>
          <Link href="/pricing" className="rounded-full border border-fog/60 px-6 py-3 text-sm font-semibold text-fog hover:bg-fog/5">
            Firm plans from $500/mo
          </Link>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-dim">
          <div className="flex items-center gap-2">
            <Logo size={18} /> Telligis
          </div>
          <div>Every finding links to its source page. Built for Phase I environmental site assessments.</div>
        </div>
      </footer>
    </main>
  );
}
