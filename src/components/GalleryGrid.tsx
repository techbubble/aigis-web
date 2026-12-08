"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import type { PublicStory } from "@/lib/store";

const byName = (a: PublicStory, b: PublicStory) => a.name.localeCompare(b.name);

// Report tiles in one alphabetical grid, under a row of category pills that
// filter it. The row stays at the top of the screen while the list scrolls.
export function GalleryGrid({ stories }: { stories: PublicStory[] }) {
  const [topic, setTopic] = useState<string | null>(null);
  const sorted = [...stories].sort(byName);
  const topics = [...new Set(sorted.map((s) => s.region))].sort((a, b) => a.localeCompare(b));
  const items = topic ? sorted.filter((s) => s.region === topic) : sorted;
  const pill = (active: boolean) =>
    `shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-semibold transition ${active ? "border-glow bg-glow text-ink" : "border-line bg-ink text-fog hover:border-glow hover:text-glow"}`;

  return (
    <>
      <nav aria-label="Filter by category" className="sticky top-0 z-20 -mx-6 mt-6 bg-ink/90 px-6 py-3 backdrop-blur">
        <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
          <button type="button" aria-pressed={!topic} onClick={() => setTopic(null)} className={pill(!topic)}>
            All
            <span className={`ml-1.5 font-normal ${!topic ? "text-ink/70" : "text-dim"}`}>{stories.length}</span>
          </button>
          {topics.map((t) => (
            <button key={t} type="button" aria-pressed={topic === t} onClick={() => setTopic(topic === t ? null : t)} className={pill(topic === t)}>
              {t}
              <span className={`ml-1.5 font-normal ${topic === t ? "text-ink/70" : "text-dim"}`}>{stories.filter((s) => s.region === t).length}</span>
            </button>
          ))}
        </div>
      </nav>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((s) => {
          const report = s.href.startsWith("/gallery/");
          return (
            <div
              key={s.id}
              className="group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-ink shadow-[0_1px_2px_rgba(15,23,42,0.06)] transition duration-200 hover:-translate-y-1 hover:border-glow/40 hover:shadow-[0_24px_48px_-24px_rgba(15,23,42,0.35)]"
            >
              <div className="relative aspect-[16/9] overflow-hidden border-b border-line bg-ink-3">
                {s.cover && (
                  <Image
                    src={s.cover}
                    alt={`${s.name} map`}
                    fill
                    sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                )}
                <span
                  className="absolute left-3 top-3 rounded-full bg-ink/90 px-3 py-1 text-xs font-semibold text-fog shadow-sm backdrop-blur"
                  style={{ boxShadow: `inset 0 0 0 1px color-mix(in srgb, ${s.accent} 35%, transparent)` }}
                >
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full align-middle" style={{ background: s.accent }} />
                  {s.region}
                </span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-xl font-semibold leading-snug tracking-tight text-fog">
                  <Link href={s.href} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-glow">
                    {s.name}
                  </Link>
                </h3>
                <p className="mt-1 text-xs font-medium uppercase tracking-[0.12em] text-dim">{s.subtitle}</p>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-mist">{s.blurb}</p>
                <p className="mt-3 text-xs text-dim">
                  {s.sources} {s.sources === 1 ? "source" : "sources"}
                </p>
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5 text-sm">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-glow px-4 py-1.5 font-semibold text-ink">
                    {report ? "Read the report" : "Open the map"}
                    <span className="inline-block transition group-hover:translate-x-0.5">&rarr;</span>
                  </span>
                  {report && (
                    <Link
                      href={`/view/${s.id}`}
                      aria-label={`Open the ${s.name} map`}
                      className="relative z-10 inline-flex items-center gap-1.5 font-medium text-mist transition hover:text-glow"
                    >
                      <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M9 4 3 6.5v13.5l6-2.5 6 2.5 6-2.5V4l-6 2.5L9 4Z" />
                        <path d="M9 4v13.5M15 6.5V20" />
                      </svg>
                      Open map
                    </Link>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
