import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { sampleById } from "@/lib/samples";
import { storyById, type Block, type Rank } from "@/lib/stories";
import { Logo } from "@/components/Logo";
import { LandingNav } from "@/components/LandingNav";
import { SeriesChart } from "@/components/story/SeriesChart";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const story = storyById(id);
  if (!story) return {};
  const title = `${story.headline} · Telligis`;
  const image = { url: `/samples/${id}/og.jpg`, width: 1200, height: 630, alt: story.headline };
  return {
    title,
    description: story.dek,
    openGraph: { type: "article", siteName: "Telligis", title, description: story.dek, url: `/gallery/${id}`, images: [image] },
    twitter: { card: "summary_large_image", title, description: story.dek, images: [image] },
  };
}

export default async function StoryLanding({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const story = storyById(id);
  const sample = sampleById(id);
  if (!story || !sample) notFound();
  const user = await currentUser();
  const href = `/view/sample-${id}`;

  return (
    <main className="flex-1 overflow-x-hidden bg-ink">
      {/* Hero: the story's own map behind the headline */}
      <section className="relative isolate overflow-hidden border-b border-line">
        <Image src={sample.cover} alt="" fill priority sizes="100vw" className="-z-20 object-cover object-right" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ink from-30% via-ink/85 via-55% to-ink/0" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-ink to-transparent" />

        <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
          <Link href="/" className="flex items-center gap-3">
            <Logo size={56} />
            <span className="text-2xl font-semibold tracking-[0.2em] md:text-3xl">TELLIGIS</span>
          </Link>
          <LandingNav user={user && { email: user.email, name: user.name }} />
        </header>

        <div className="mx-auto max-w-7xl px-6 pb-32 pt-10 md:pb-40 md:pt-16">
          <Link href="/#gallery" className="text-sm font-medium text-mist hover:text-fog">
            &larr; Gallery
          </Link>
          <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-line bg-ink/90 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-fog shadow-sm backdrop-blur">
            <span className="h-2 w-2 rounded-full" style={{ background: sample.accent }} />
            {story.kicker}
          </div>
          <h1 className="mt-6 max-w-4xl text-balance text-5xl font-semibold leading-[1.02] tracking-tight text-fog md:text-7xl lg:text-8xl">{story.headline}</h1>
          <p className="mt-7 max-w-3xl text-xl leading-relaxed text-mist md:text-2xl">{story.dek}</p>
          <div className="mt-10 flex flex-wrap items-center gap-6">
            <ViewStory href={href} />
            <div className="text-sm leading-relaxed text-dim">
              Data through {story.dataThrough}
              <br />
              {story.readMinutes} min read · {story.sources.length} public sources
            </div>
          </div>
        </div>
      </section>

      {/* Highlights */}
      <section className="relative z-10 mx-auto -mt-20 max-w-7xl px-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {story.highlights.map((h) => (
            <div key={h.label} className="rounded-2xl border border-line bg-ink p-6 shadow-[0_24px_48px_-28px_rgba(15,23,42,0.35)]">
              <div className="text-xs font-semibold uppercase tracking-[0.16em]" style={{ color: sample.accent }}>
                {h.label}
              </div>
              <div className="mt-3 text-4xl font-semibold tracking-tight text-fog md:text-5xl">{h.value}</div>
              <p className="mt-3 text-sm leading-relaxed text-mist">{h.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Article */}
      <article className="mx-auto max-w-3xl px-6 pb-12 pt-20">
        {story.sections.map((s, si) => (
          <section key={s.heading} className={si ? "mt-16" : ""}>
            <h2 className="text-balance text-3xl font-semibold tracking-tight text-fog md:text-4xl">{s.heading}</h2>
            <div className="mt-6">
              {s.blocks.map((b, bi) => (
                <StoryBlock key={bi} block={b} first={si === 0 && bi === 0} chart={<SeriesChart series={story.series} note={story.seriesNote} lineLabel={story.lineLabel} barLabel={story.barLabel} unit={story.unit} />} accent={sample.accent} />
              ))}
            </div>
          </section>
        ))}

        {/* What to do next */}
        <section className="mt-20 overflow-hidden rounded-3xl border border-line bg-ink-2">
          <div className="p-8 md:p-10">
            <div className="text-xs font-semibold uppercase tracking-[0.16em] text-dim">Explore it yourself</div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight text-fog">Every number above is on the map.</h2>
            <ul className="mt-6 space-y-3">
              {story.explore.map((e) => (
                <li key={e} className="flex gap-3 text-lg leading-snug text-mist">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full" style={{ background: sample.accent }} />
                  {e}
                </li>
              ))}
            </ul>
            <div className="mt-10">
              <ViewStory href={href} />
            </div>
          </div>
        </section>

        {/* Sources */}
        <section className="mt-16 border-t border-line pt-8">
          <div className="text-xs font-semibold uppercase tracking-[0.16em] text-dim">Sources</div>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {story.sources.map((src) => (
              <li key={src.label} className="text-sm leading-snug">
                <div className="font-medium text-fog">{src.label}</div>
                <div className="text-dim">{src.detail}</div>
              </li>
            ))}
          </ul>
          <p className="mt-6 text-xs leading-relaxed text-dim">Figures are computed from the story&apos;s files by Telligis; quotations are verbatim from the reports.</p>
        </section>
      </article>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-8 text-sm text-dim">
          <div className="flex items-center gap-2">
            <Logo size={18} /> Telligis · geographic intelligence
          </div>
          <Link href="/#gallery" className="hover:text-fog">
            More stories in the Gallery &rarr;
          </Link>
        </div>
      </footer>
    </main>
  );
}

function ViewStory({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex h-20 items-center gap-4 rounded-full bg-glow px-12 text-2xl font-semibold text-ink shadow-[0_18px_40px_-14px_rgba(23,105,255,0.6)] transition hover:-translate-y-0.5 hover:shadow-[0_24px_48px_-14px_rgba(23,105,255,0.7)] md:h-24 md:px-16 md:text-3xl"
    >
      View Story
      <span className="inline-block transition group-hover:translate-x-1">&rarr;</span>
    </Link>
  );
}

function StoryBlock({ block, first, chart, accent }: { block: Block; first: boolean; chart: ReactNode; accent: string }) {
  switch (block.kind) {
    case "p":
      return (
        <p className={`mb-6 leading-relaxed text-fog/90 ${first ? "text-2xl leading-snug text-fog first-letter:float-left first-letter:mr-3 first-letter:font-[family-name:var(--font-serif)] first-letter:text-7xl first-letter:leading-[0.85]" : "text-lg"}`}>
          {block.text}
        </p>
      );
    case "quote":
      return (
        <blockquote className="my-8 border-l-4 pl-6" style={{ borderColor: accent }}>
          <p className="font-serif-display text-2xl italic leading-snug text-fog">&ldquo;{block.text}&rdquo;</p>
          <footer className="mt-3 text-sm font-medium text-dim">{block.source}</footer>
        </blockquote>
      );
    case "chart":
      return <>{chart}</>;
    case "ranks":
      return (
        <figure className="my-10 rounded-2xl border border-line bg-ink p-6 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
          <div className="text-sm font-semibold text-fog">{block.title}</div>
          <div className="mt-5 grid gap-8 sm:grid-cols-2">
            <RankList title="Leading" ranks={block.leaders} color="#10b981" />
            <RankList title="Lagging" ranks={block.laggards} color="#f43f5e" />
          </div>
          <figcaption className="mt-5 text-xs text-dim">{block.note}</figcaption>
        </figure>
      );
  }
}

function RankList({ title, ranks, color }: { title: string; ranks: Rank[]; color: string }) {
  const max = Math.max(...ranks.map((r) => Math.abs(r.value)));
  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-[0.16em]" style={{ color }}>
        {title}
      </div>
      <ul className="mt-3 space-y-3">
        {ranks.map((r) => (
          <li key={r.place}>
            <div className="flex items-baseline justify-between text-sm">
              <span className="text-fog">{r.place}</span>
              <span className="font-mono font-semibold" style={{ color }}>
                {r.value > 0 ? "+" : ""}
                {r.value.toFixed(1)}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 rounded-full bg-ink-3">
              <div className="h-full rounded-full" style={{ width: `${(Math.abs(r.value) / max) * 100}%`, background: color }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
