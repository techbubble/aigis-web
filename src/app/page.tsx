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
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">ASTM E1527-21 · Phase I ESA</p>
            <h1 className="mt-4 text-balance text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl">
              Workpapers for <span className="font-serif-display font-normal italic text-glow">Phase I site assessments</span>
            </h1>
            <p className="mx-auto mt-7 max-w-none text-xl leading-relaxed text-mist md:text-2xl">
              Telligis is built for environmental and engineering consultancies. Drop in LightBox EDR or ERIS radius reports and prior Phase I/II PDFs. It places every located, dated finding on a timeline map centered on the target parcel, with ASTM search radii, and writes a structured REC briefing with click-to-source page and table citations.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link href="/demo" className="rounded-full bg-glow px-7 py-3 text-base font-semibold text-ink hover:opacity-90">
                Explore live Phase I demo
              </Link>
              <Link href="/studio" className="rounded-full border border-fog/60 px-7 py-3 text-base font-semibold text-fog hover:bg-fog/5">
                Open Studio
              </Link>
            </div>
            <p className="mx-auto mt-5 max-w-3xl text-sm leading-relaxed text-dim">
              Telligis is an analyst workpaper. It does not replace the Environmental Professional and does not issue a signed ASTM opinion.
            </p>
          </div>
          {/* The pipeline, animated: documents in, extraction in the middle, events landing on the globe. */}
          <div className="relative -mx-6 mt-6 pb-10 md:mx-0 md:mt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/workflow-hero.svg?v=esa" alt="EDR and ERIS reports and Phase I PDFs flow through extraction into findings that land on an animated globe" className="block w-full" width={1200} height={470} />
          </div>
        </div>
      </section>

      {/* Product */}
      <section id="product" className="mx-auto max-w-7xl scroll-mt-6 px-6 pb-24 pt-8">
        <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">From data dump to cited REC briefing</h2>
        <p className="mt-3 max-w-3xl text-lg text-mist md:text-xl">
          Fixed-fee Phase I packages arrive as hundreds to thousands of pages. Telligis turns that package into a map and a briefing the Environmental Professional can check against the source.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-line bg-ink p-8">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">Drop in the package</div>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">EDR, ERIS, and prior reports</h3>
            <p className="mt-3 text-base leading-relaxed text-mist">
              Upload 300–1,000+ page LightBox EDR or ERIS radius reports, historicals, and prior Phase I/II PDFs. Places, dates, listings, and table rows are read from the files and kept with the passage they came from.
            </p>
          </div>
          <div className="rounded-3xl border border-line bg-ink p-8">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">See the search</div>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">Timeline map on the target parcel</h3>
            <p className="mt-3 text-base leading-relaxed text-mist">
              The map opens on the subject property with ASTM search radii. Findings sit on a timeline so the analyst can move through historical uses, regulatory listings, and adjoining-property records in one view.
            </p>
          </div>
          <div className="rounded-3xl border border-line bg-ink p-8">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">Brief with sources</div>
            <h3 className="mt-3 text-2xl font-semibold tracking-tight">ASTM E1527-21 REC briefing</h3>
            <p className="mt-3 text-base leading-relaxed text-mist">
              The briefing is structured for Phase I review: recognized environmental conditions, historical RECs, controlled RECs, and de minimis conditions, each with click-to-source page and table citations.
            </p>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
              <Link href="/demo" className="rounded-full bg-glow px-6 py-3 text-sm font-semibold text-ink hover:opacity-90">
                Explore live Phase I demo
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
          <div>Models via Vercel AI Gateway · OpenFreeMap tiles · Photon and Nominatim geocoding (OpenStreetMap)</div>
        </div>
      </footer>
    </main>
  );
}
