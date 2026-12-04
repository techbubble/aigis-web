import { Logo } from "@/components/Logo";
import { LandingNav } from "@/components/LandingNav";
import { GalleryGrid } from "@/components/GalleryGrid";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function Home() {
  const user = await currentUser();
  return (
    <main className="flex-1 overflow-x-hidden">
      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 grid-bg" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 hero-fade-b" />

        <header className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
          <div className="flex items-center gap-3">
            <Logo size={56} spin />
            <span className="text-2xl font-semibold tracking-[0.2em] md:text-3xl">TELLIGIS</span>
          </div>
          <LandingNav user={user && { email: user.email, name: user.name }} />
        </header>

        <div className="relative z-10 mx-auto max-w-7xl px-6 pt-8 md:pt-14">
          <div className="mx-auto max-w-6xl text-center">
            <h1 className="text-balance text-5xl font-semibold leading-[1.02] tracking-tight md:text-7xl">
              Maps that <span className="font-serif-display font-normal italic text-glow">think.</span>
            </h1>
            <p className="mx-auto mt-7 max-w-none text-xl leading-relaxed text-mist md:text-2xl">
              Telligis surfaces the insights hidden in your information. Drop in research, reports and spreadsheets: it puts
              every located, dated fact on a timeline map, finds the turns, clusters and contradictions no one has
              connected yet, and explains what they mean for whatever place and time you select.
            </p>
          </div>
          {/* The pipeline, animated: documents in, extraction in the middle, events landing on the globe. */}
          <div className="relative -mx-6 mt-6 pb-10 md:mx-0 md:mt-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/workflow-hero.svg?v=telligis" alt="Documents flow through extraction into events that land on an animated globe" className="block w-full" width={1200} height={470} />
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section id="gallery" className="mx-auto max-w-7xl scroll-mt-6 px-6 pb-24 pt-8">
        <h2 className="text-4xl font-semibold tracking-tight md:text-5xl">Gallery</h2>
        <p className="mt-3 text-lg text-mist md:text-xl">
          Stories we built from public government data and reports. Open one to explore the map and ask it questions.
        </p>
        <GalleryGrid />
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-dim">
          <div className="flex items-center gap-2">
            <Logo size={18} /> Telligis · geographic intelligence
          </div>
          <div>Models via Vercel AI Gateway · OpenFreeMap tiles · Photon and Nominatim geocoding (OpenStreetMap)</div>
        </div>
      </footer>
    </main>
  );
}
