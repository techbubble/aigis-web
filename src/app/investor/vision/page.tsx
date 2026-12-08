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
      <h1 className="mt-3 text-balance text-4xl font-semibold leading-tight tracking-tight md:text-5xl">Telligis turns property insurance documents and data into a timeline map with computed briefings.</h1>
      <p className="mt-6 text-xl leading-relaxed text-mist">
        Telligis reads statements of values, loss runs, claims files, inspection reports and field photos, catastrophe reports, and NOAA and FEMA hazard data. It places every located, dated fact on a timeline map. For the area and period on screen, it computes what changed and where, and writes a briefing with the numbers behind each finding. Telligis sells to commercial property insurance organizations on Free, Solo, Pro and Enterprise plans.
      </p>

      <Section title="The problem">
        <p>Commercial property insurance runs on documents and spreadsheets. A submission arrives as a statement of values with a row per location, several years of loss runs as PDF tables, and inspection reports with photos. Claims files, catastrophe reports and hazard data arrive separately. None of them comes with a map or a timeline.</p>
        <p>To see a schedule&apos;s loss history against hail, wind, flood or wildfire, an analyst extracts the figures, geocodes the locations and joins them to hazard data by hand. GIS tools and catastrophe models need that structured input and trained users. Chat assistants answer questions about an uploaded file. They do not count losses on a map by area and period, compare a period with the one before, or pull in outside data with citations.</p>
      </Section>

      <Section title="What Telligis does">
        <ul>
          <li><b>Ingest.</b> PDF, CSV, XLSX, scans, photos and charts: statements of values, loss runs, claims files, inspection reports and catastrophe reports. Tables are column-mapped once by a model and converted row by row. Prose is read for every event with a place and a time. Each event gets coordinates, a time, a value, a category, a confidence score and the source quote.</li>
          <li><b>Find patterns.</b> A deterministic pattern engine scores bursts, hotspots and outliers. A discovery pass then reads the full set for turning points, divergences, leaders and laggards, and for differences between what a report states and what the data shows.</li>
          <li><b>Brief the window.</b> For the region on the map and the span on the timeline, Telligis computes the statistics and writes a briefing. The briefing has a summary and findings as cards ranked by priority, each with its dates, places and number.</li>
          <li><b>Outside sources.</b> At ingest Telligis proposes outside sources related to the data, such as storm reports, flood insurance claims or disaster declarations. When a source is switched on, the briefing queries it live and cites it.</li>
          <li><b>Shared views.</b> A link opens on the same map, window and briefing the sender saw, with a preview image of that view. The reader can then explore the map.</li>
          <li><b>Notes.</b> Signed-in members pin notes to a place and a span of time. Notes travel with shared links, and the briefing checks each note against the numbers.</li>
          <li><b>Questions.</b> A chat answers questions with evidence and moves the map to show it.</li>
        </ul>
      </Section>

      <Section title="Why now">
        <p>Language models extract located, dated facts from documents, including tables in loss runs and text in adjuster reports. Search-grounded models return answers with cited sources, so outside data can be retrieved live. NOAA and FEMA publish storm events, flood insurance claims and disaster declarations as open data. Web map rendering runs on open, free components such as MapLibre, OpenStreetMap and OpenFreeMap tiles.</p>
      </Section>

      <Section title="Who it is for">
        <p>Telligis sells to commercial property insurance organizations. The first customers are underwriters at MGAs, program administrators and carriers, wholesale and retail brokers, and carrier portfolio and catastrophe teams. Claims teams and independent adjusting firms are the second segment.</p>
        <p>Telligis publishes {SAMPLES.length} loss reports built from public data, covering hurricane claims in Florida and Louisiana, hail in Dallas-Fort Worth and on the Colorado Front Range, California wildfire losses, Houston flood claims, tornadoes from Oklahoma to Kentucky, and U.S. insured catastrophe losses. Sources include NOAA storm event data, OpenFEMA flood insurance claims, state insurance regulator claims data and published catastrophe reports.</p>
        <p>Everyone starts on the Free plan, with the public loss reports and one seat. Solo is $49 a month for one person with up to 3 private stories from their own files. Pro is $499 a month with 5 seats, plus $99 per extra seat per month, and adds sharing with the team, notes, map design, outside research and unlimited stories. Enterprise is priced by contract for more seats, custom features and integration.</p>
      </Section>

      <Section title="Market">
        <p>Each figure below is from the named public source.</p>
        <ul>
          <li>
            <b>U.S. property and casualty.</b> Direct premiums written rose 4.6% in 2025 to $1.1 trillion. <Src href="https://content.naic.org/sites/default/files/2025-annual-property-and-casualty-and-title-insurance-industries-analysis-report.pdf">NAIC, U.S. Property &amp; Casualty and Title Insurance Industries, 2025 Full Year Results</Src>
          </li>
          <li>
            <b>Commercial property.</b> Fire, allied lines and commercial multiple peril (non-liability) totaled $103.97 billion in U.S. direct premiums written in 2024. <Src href="https://piawest.com/news-releases-and-bulletins/annual-pc-direct-premiums-hit-1-trillion">S&amp;P Global Market Intelligence, reported by PIA West</Src>
          </li>
          <li>
            <b>Excess and surplus lines.</b> E&amp;S insurers wrote $105.31 billion in direct premiums in 2025, of which commercial property lines were $27.69 billion. <Src href="https://riskandinsurance.com/us-excess-and-surplus-market-growth-slows-to-single-digits-as-commercial-property-premiums-decline/">S&amp;P Global Market Intelligence, reported by Risk &amp; Insurance</Src>
          </li>
          <li>
            <b>MGAs.</b> Statutory filings reported $102.6 billion in MGA direct premiums written in 2025, up 12% from 2024. Conning estimates total U.S. MGA premium at approximately $128 billion. <Src href="https://www.conning.com/about-us/news/ir-pr---mga-2026">Conning, July 2026</Src>
          </li>
          <li>
            <b>Wholesale brokers.</b> The Wholesale &amp; Specialty Insurance Association has approximately 750 member firms. <Src href="https://www.wsia.org/about">WSIA</Src>
          </li>
          <li>
            <b>Catastrophe losses.</b> U.S. insured losses from natural catastrophes were $103 billion in 2025, 81% of the $127 billion global total. <Src href="https://aon.mediaroom.com/2026-01-20-Severe-Convective-Storms-Now-the-Costliest-Insured-Peril-of-the-21st-Century,-Aon-Reports">Aon, 2026 Climate and Catastrophe Insight</Src> Insured losses from severe convective storms in the U.S. totaled roughly $50 billion for the third year in a row. <Src href="https://content.naic.org/sites/default/files/2025-annual-property-and-casualty-and-title-insurance-industries-analysis-report.pdf">NAIC</Src>
          </li>
        </ul>
      </Section>

      <Section title="Plan">
        <p>The following work is planned.</p>
        <ul>
          <li><b>Submissions.</b> Read a statement of values and its loss runs together and place each location and loss on the map, with the hazard history of the same area.</li>
          <li><b>Team features.</b> Standing sources, scheduled re-ingest, and alerts when a saved window&apos;s briefing changes.</li>
          <li><b>Connectors.</b> Email, drives and data rooms, so submissions, loss runs and claims files arrive without manual upload.</li>
          <li><b>Loss reports.</b> Add perils and regions, and refresh each report as NOAA, FEMA and state regulators publish new data.</li>
        </ul>
      </Section>

      <div className="mt-12 flex flex-wrap gap-3">
        <Link href="/#gallery" className="rounded-full bg-glow px-6 py-3 text-sm font-semibold text-ink hover:opacity-90">
          Browse loss reports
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

// A named source, linked, set smaller than the figure it supports.
function Src({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="text-base text-dim underline decoration-line underline-offset-2 hover:text-glow">
      Source: {children}.
    </a>
  );
}
