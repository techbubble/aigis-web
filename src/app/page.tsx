import { Logo } from "@/components/Logo";
import { LandingNav } from "@/components/LandingNav";
import { GalleryGrid } from "@/components/GalleryGrid";
import { listPublicStories } from "@/lib/store";
import { clientSession, getSession } from "@/lib/tenancy";

export const dynamic = "force-dynamic";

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
            <h1 className="text-balance text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl">
              Geographic intelligence for <span className="font-serif-display font-normal italic text-glow">property insurance</span>
            </h1>
            <p className="mx-auto mt-7 max-w-none text-xl leading-relaxed text-mist md:text-2xl">
              Telligis reads statements of values, loss runs, claims files, inspection reports and catastrophe data, places every
              fact with a location and a date on a timeline map, and writes a briefing for the area and period you select.
            </p>
          </div>
          {/* The pipeline, animated: documents in, extraction in the middle, events landing on the globe. */}
          <div className="relative -mx-6 mt-6 pb-10 md:mx-0 md:mt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/workflow-hero.svg?v=insurance" alt="Documents flow through extraction into events that land on an animated globe" className="block w-full" width={1200} height={470} />
          </div>
        </div>
      </section>

      {/* Loss reports */}
      <section id="gallery" className="mx-auto max-w-7xl scroll-mt-6 px-6 pb-24 pt-8">
        <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">Loss Reports</h2>
        <p className="mt-3 text-lg text-mist md:text-xl">
          Insured losses, claims and hazard history by peril, built from public catastrophe, claims and weather data. Each opens as a map with a timeline, a briefing and a question box.
        </p>
        <GalleryGrid stories={await listPublicStories()} />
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
