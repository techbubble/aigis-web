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
      <h1 className="mt-3 text-balance text-4xl font-semibold leading-tight tracking-tight md:text-5xl">Telligis turns commercial real estate reports and data into a timeline map with computed briefings.</h1>
      <p className="mt-6 text-xl leading-relaxed text-mist">
        Telligis reads research reports, filings, spreadsheets and market data. It places every located, dated fact on a timeline map. For the area and period on screen, it computes what changed and where, and writes a briefing with the numbers behind each finding. Telligis sells to commercial real estate organizations on Free and Pro plans.
      </p>

      <Section title="The problem">
        <p>Geographic information systems are built for trained specialists. ArcGIS is priced for enterprises and requires training. QGIS is free and requires training and plugins to produce a map. Neither reads a PDF report. Analysts extract the figures from reports and build maps by hand.</p>
        <p>Chat assistants answer questions about uploaded files. They do not count events on a map by area and period, compare a period with the one before, or pull in outside data with citations.</p>
      </Section>

      <Section title="What Telligis does">
        <ul>
          <li><b>Ingest.</b> PDF, CSV, XLSX, Markdown, scans, photos and charts. Tables are column-mapped once by a model and converted row by row. Prose is read for every event with a place and a time. Each event gets coordinates, a time, a value, a category, a confidence score and the source quote.</li>
          <li><b>Find patterns.</b> A deterministic pattern engine scores bursts, hotspots and outliers. A discovery pass then reads the full set for turning points, divergences, leaders and laggards, and for differences between what the reports claimed and what the numbers did.</li>
          <li><b>Brief the window.</b> For the region on the map and the span on the timeline, Telligis computes the statistics and writes a briefing. The briefing has a summary and findings as cards ranked by priority, each with its dates, places and number.</li>
          <li><b>Outside sources.</b> At ingest Telligis proposes outside sources related to the data, such as a rate series, a jobs index or a weather record. When a source is switched on, the briefing queries it live and cites it.</li>
          <li><b>Shared views.</b> A link opens on the same map, window and briefing the sender saw, with a preview image of that view. The reader can then explore the map.</li>
          <li><b>Notes.</b> Signed-in members pin notes to a place and a span of time. Notes travel with shared links, and the briefing checks each note against the numbers.</li>
          <li><b>Questions.</b> A chat answers questions with evidence and moves the map to show it.</li>
        </ul>
      </Section>

      <Section title="Why now">
        <p>Language models extract located, dated facts from documents. Search-grounded models return answers with cited sources, so outside data can be retrieved live. Web map rendering runs on open, free components such as MapLibre, OpenStreetMap and OpenFreeMap tiles.</p>
      </Section>

      <Section title="Who it is for">
        <p>Telligis sells to commercial real estate organizations. Target customers are brokers and leasing teams, investment and asset managers, REITs, lenders and CMBS analysts, developers, appraisers and corporate real estate teams.</p>
        <p>Telligis covers office, industrial, R&amp;D, life science and retail property. Telligis publishes {SAMPLES.length} market reports built from public data and market reports, nationwide and by county. Sources include quarterly brokerage reports for submarket vacancy, rents and absorption, FDIC call reports for bank exposure, and county assessor rolls. Each story combines thousands of readings and several reports on one map.</p>
        <p>Everyone starts on the Free plan, with the public market reports. Solo is $49 a month for one person with up to 3 private stories from their own files. Pro is $499 a month with 5 seats, plus $99 per extra seat per month, and adds sharing with the team, notes, map design, live research and unlimited stories.</p>
      </Section>

      <Section title="Plan">
        <p>The following work is planned.</p>
        <ul>
          <li><b>Team features.</b> Standing sources, scheduled re-ingest, and alerts when a saved window&apos;s briefing changes.</li>
          <li><b>Connectors.</b> Email, drives, data rooms and feeds, so documents arrive without manual upload.</li>
          <li><b>Counties.</b> Eleven counties are built. They are Santa Clara, San Mateo, San Francisco, Alameda, Manhattan, Middlesex, Loudoun, Los Angeles, King, Dallas and Maricopa. Next are Cook, Harris, Travis, Fulton, Miami-Dade, Mecklenburg and Denver. Each county joins submarket vacancy, rents and absorption, assessor rolls and local reports into one refreshed dataset.</li>
          <li><b>Data refresh.</b> Update each county dataset as new quarterly reports are published.</li>
        </ul>
      </Section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/#gallery" className="rounded-full bg-glow px-6 py-3 text-sm font-semibold text-ink hover:opacity-90">
          Browse market reports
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
