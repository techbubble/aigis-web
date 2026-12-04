import Link from "next/link";
import { sectionColor } from "@/app/investor/sections";
import { SAMPLES } from "@/lib/samples";

// The memo behind the product. Written to be read in ten minutes.
export default function VisionPage() {
  return (
    <article className="mx-auto max-w-3xl px-6 pb-20 pt-10">
      <div className="text-xs font-medium uppercase tracking-[0.2em]" style={{ color: sectionColor("Vision") }}>
        Vision
      </div>
      <h1 className="mt-3 text-balance text-4xl font-semibold leading-tight tracking-tight md:text-5xl">Every document holds an insight nobody has found yet.</h1>
      <p className="mt-6 text-xl leading-relaxed text-mist">
        Research reports, filings, spreadsheets and news hold more than any reader takes from them: the market that turned before the report said so, the cluster no one connected, the claim the numbers contradict. Telligis exists to surface those insights. It reads the files, places every located, dated fact on a timeline map, and finds what changed, where and why, before you think to ask. The map is how you see the insight; the insight is the product.
      </p>

      <Section title="The problem">
        <p>Geographic information systems are forty years old and still built for specialists. ArcGIS is priced for enterprises and takes training to use. QGIS is free and takes a course plus a day of plugins to produce one map. Neither reads a PDF, and neither draws a conclusion. So the analyst who reads everything is the bottleneck, and the map that would make the pattern obvious almost never gets built.</p>
        <p>Asking a map questions is now routine; every chat product can do it. Getting an answer that counts the evidence, checks the outside world and states a hypothesis is not. That gap is the product.</p>
      </Section>

      <Section title="What Telligis does">
        <ul>
          <li><b>Ingest anything.</b> PDF, CSV, XLSX, Markdown, scans, photos and charts. Tables are column-mapped once by a model and converted row by row; prose is read for every event with a place and a time. Every event gets coordinates, a time, a value, a category and a confidence score, with the source quote attached.</li>
          <li><b>Surface what is new.</b> A deterministic pattern engine scores bursts, hotspots and outliers. A discovery pass then reads the whole set for turning points, divergences, leaders and laggards, and connections between what the documents claimed and what the numbers did.</li>
          <li><b>Brief the window.</b> Whatever region the map shows and whatever span the timeline selects, Telligis computes the statistics and writes a briefing: a verdict, findings as cards ranked by priority, each with its dates, its places and the number that proves it.</li>
          <li><b>Go deeper.</b> At ingest Telligis proposes the outside sources that would explain the data: a rate series, a jobs index, a weather record. Switch one on and the briefing researches it live, with citations.</li>
          <li><b>Ask.</b> A conversation that answers with evidence and moves the map to show it. Secondary by design: the product surfaces the insight before the question is asked.</li>
        </ul>
      </Section>

      <Section title="Why now">
        <p>Three things changed in the last two years. Models read documents well enough to extract located, dated facts at scale and at a cost measured in fractions of a cent per page. Search-grounded models return cited answers, so outside context can be pulled in live instead of curated by hand. And web map rendering is open and free: MapLibre, OpenStreetMap, OpenFreeMap tiles. The expensive parts of GIS are now commodities; the valuable part is the intelligence layer on top, and nobody owns it yet.</p>
      </Section>

      <Section title="Who it is for">
        <p>Geospatial analytics is roughly a hundred-billion-dollar market growing eleven to thirteen percent a year, nearly all of it sold to trained GIS users. Telligis moves the starting line to anyone with a folder of documents and a question that begins with where and when: housing and mortgage analysts, insurers, supply chain teams, public health, newsrooms, researchers, policy staff.</p>
        <p>The first wedge is financial and economic research. The public gallery shows it on {SAMPLES.length} stories built from government data and reports across AI, housing, energy and trade: Freddie Mac and FHFA house prices, EIA power data, Census trade flows, state AI legislation. Each turns thousands of readings and a handful of reports into one intelligent map. Every analyst desk that reads these sources is a seat.</p>
      </Section>

      <Section title="Where it goes">
        <ul>
          <li><b>Teams.</b> Shared stories, standing sources, scheduled re-ingest, alerts when a window&apos;s briefing changes.</li>
          <li><b>Connectors.</b> Email, drives, data rooms and feeds, so documents arrive on their own.</li>
          <li><b>Verticals.</b> The gallery&apos;s four topics first, AI, housing, energy and trade, then insurance, logistics and public health, each with its own proposed outside sources.</li>
          <li><b>The model of the world.</b> Every story adds located, dated facts and the relationships between them. That accumulating map is the moat.</li>
        </ul>
      </Section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/#gallery" className="rounded-full bg-glow px-6 py-3 text-sm font-semibold text-ink hover:opacity-90">
          Browse the gallery
        </Link>
        <Link href="/investor/deck" className="rounded-full border border-fog/60 px-6 py-3 text-sm font-semibold text-fog hover:bg-fog/10">
          See the deck
        </Link>
      </div>
    </article>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-12">
      <h2 className="text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-4 space-y-4 text-lg leading-relaxed text-mist [&_b]:text-fog [&_li]:relative [&_li]:pl-6 [&_li]:before:absolute [&_li]:before:left-0 [&_li]:before:top-[0.65em] [&_li]:before:h-2 [&_li]:before:w-2 [&_li]:before:rounded-full [&_li]:before:bg-glow [&_ul]:space-y-3">{children}</div>
    </section>
  );
}
