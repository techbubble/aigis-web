import Image from "next/image";
import Link from "next/link";
import { SAMPLES } from "@/lib/samples";

// County stories first, then the rest in the order their first story appears.
const TOPICS = [...new Set(["Bay Area", ...SAMPLES.map((s) => s.topic)])].filter((t) => SAMPLES.some((s) => s.topic === t));

const slug = (t: string) => `region-${t.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

// Report tiles, grouped by region, under a row of pills that jump to each
// region. The row stays at the top of the screen while the list scrolls.
export function GalleryGrid() {
  return (
    <>
      <nav aria-label="Regions" className="sticky top-0 z-20 -mx-6 mt-6 bg-ink/90 px-6 py-3 backdrop-blur">
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
          {TOPICS.map((t) => (
            <a key={t} href={`#${slug(t)}`} className="shrink-0 whitespace-nowrap rounded-full border border-line bg-ink px-4 py-1.5 text-sm font-semibold text-fog transition hover:border-glow hover:text-glow">
              {t}
              <span className="ml-1.5 font-normal text-dim">{SAMPLES.filter((s) => s.topic === t).length}</span>
            </a>
          ))}
        </div>
      </nav>
      {TOPICS.map((topic) => {
        const items = SAMPLES.filter((s) => s.topic === topic);
        return (
          <div key={topic} id={slug(topic)} className="mt-14 scroll-mt-20 first-of-type:mt-6">
            <div className="flex items-baseline gap-3 border-b border-line pb-3">
              <h2 className="text-2xl font-semibold tracking-tight text-fog">
                {topic}
              </h2>
              <span className="text-sm text-dim">
                {items.length} {items.length === 1 ? "report" : "reports"}
              </span>
            </div>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((s) => (
                <Link
                  key={s.id}
                  href={`/gallery/${s.id}`}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-ink shadow-[0_1px_2px_rgba(15,23,42,0.06)] transition duration-200 hover:-translate-y-1 hover:border-glow/40 hover:shadow-[0_24px_48px_-24px_rgba(15,23,42,0.35)]"
                >
                  <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-ink-3">
                    <Image
                      src={s.cover}
                      alt={`${s.title} map`}
                      fill
                      sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.03]"
                    />
                    <span
                      className="absolute left-3 top-3 rounded-full bg-ink/90 px-3 py-1 text-xs font-semibold text-fog shadow-sm backdrop-blur"
                      style={{
                        boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${s.accent} 35%, transparent)`,
                      }}
                    >
                      <span
                        className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle"
                        style={{ background: s.accent }}
                      />
                      {s.topic}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-xl font-semibold leading-snug tracking-tight text-fog">
                      {s.title}
                    </h3>
                    <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-dim">
                      {s.tagline}
                    </p>
                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-mist">
                      {s.blurb}
                    </p>
                    <div className="mt-auto flex items-center justify-between pt-5 text-sm">
                      <span className="text-dim">
                        {s.sources.length} public sources
                      </span>
                      <span className="font-semibold text-glow">
                        Read the report{" "}
                        <span className="inline-block transition group-hover:translate-x-0.5">
                          &rarr;
                        </span>
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        );
      })}
    </>
  );
}
