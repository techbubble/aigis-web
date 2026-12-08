import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { clientSession, getSession } from "@/lib/tenancy";
import { PLANS, PRICE } from "@/lib/plans";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "FAQ · Telligis",
  description: "Telligis FAQ: product, briefings, sources, sharing, privacy, teams, plans and pricing.",
};

type QA = { q: string; a: React.ReactNode; text: string };
type Group = { title: string; items: QA[] };

// Each answer is kept twice: as rendered copy and as plain text for the
// structured data search engines read.
const qa = (q: string, text: string, a?: React.ReactNode): QA => ({ q, text, a: a ?? text });

const GROUPS: Group[] = [
  {
    title: "Product",
    items: [
      qa(
        "What is Telligis?",
        "Telligis reads property insurance documents and data, such as statements of values, loss runs, claims files, inspection reports, field photos and catastrophe reports, places every fact that has a location and a date on a timeline map, and writes a briefing for the area and period on screen. A briefing lists what happened, where, by how much, and the reasons the source reports give.",
      ),
      qa(
        "Who uses it?",
        "Commercial property underwriters, retail and wholesale brokers, managing general agents, carrier catastrophe and portfolio teams, and claims and adjusting teams.",
      ),
      qa(
        "Is it a catastrophe model?",
        "No. Telligis does not model or price risk. It maps what your files and public data record: locations and values, past claims and losses, and the events that caused them.",
      ),
      qa(
        "What file types can I upload?",
        "PDF, CSV, Excel, Markdown and plain text, scanned pages and photos. Spreadsheets such as statements of values and loss runs are mapped column by column. Text is read for every event with a place and a date. Photos with GPS and time stamps are placed where and when they were taken. Each event stores the passage it came from.",
      ),
      qa(
        "What do the loss reports cover?",
        "Hurricane, flood, hail, tornado and wildfire claims and losses in the United States, from public sources such as FEMA, NOAA, state insurance regulators and published catastrophe reports. Each report names its sources.",
      ),
      qa("Does it work on a phone?", "Yes. On a phone, a toggle at the top switches between the map and the briefing."),
    ],
  },
  {
    title: "Briefings and sources",
    items: [
      qa(
        "How is a briefing made?",
        "Counts, rates, changes from the prior period, leaders and laggards, bursts and outliers are computed from the events in the map area and time window on screen. A language model writes the briefing from those figures. When the map or the timeline moves, the briefing is rewritten for the new area and window.",
      ),
      qa(
        "Where do the numbers come from?",
        "Every event links to the file and passage it came from. Figures in PDF tables are read by a model and can contain extraction errors.",
      ),
      qa(
        "What is outside research?",
        "Each story lists outside data related to it, such as weather records, disaster declarations or regulator filings. When one is turned on, briefings and answers search it and cite the results. Outside research is a Pro feature.",
      ),
      qa(
        "Can I ask questions?",
        "Yes, in the box above the timeline. Answers are based on the events in view, include counts, and move the map to the places they cite.",
      ),
    ],
  },
  {
    title: "Sharing, notes and privacy",
    items: [
      qa(
        "Who can see my stories?",
        "Stories belong to an organization. Every member can open them. Admins can edit all of them; members can edit the stories they created. People outside the organization can open a story only through a shared link. Links to your own stories are part of Pro.",
      ),
      qa(
        "What does a shared link show?",
        "The map area, time window and briefing from when the link was made, and the sender's notes in that area. The view stays fixed until the reader moves the map or the timeline, then updates. Anyone with the link can open the story.",
      ),
      qa(
        "How do notes work?",
        "A note is pinned to a place and a time span and appears when the timeline overlaps that span. Notes are private unless Share with my team is checked. Briefings include the notes in view and compare them with the data. Notes are a Pro feature.",
      ),
      qa(
        "What happens to uploaded files?",
        "Files are stored for your organization and used to build and analyze its stories. Each file is visible only to the person who added it, to their organization, or on Pro to the whole team, as set when it is added. Their contents are sent to AI models through the Vercel AI Gateway for extraction and briefings. Deleting a file removes it and everything read from it from every story.",
      ),
    ],
  },
  {
    title: "Teams, plans and pricing",
    items: [
      qa(
        "How do organizations and seats work?",
        "The first person from a company to sign up names the organization and becomes its admin. On Pro, admins invite people by email, set them as admin or member, and remove them. An email address belongs to one organization. Each member and each pending invitation uses a seat.",
      ),
      qa(
        "What is included in Free?",
        "The public loss reports, with briefings, answers and shared links to them, for one person.",
      ),
      qa(
        "What does Solo add?",
        `Up to ${PLANS.solo.stories} stories built from your own files, with briefings and answers on them, for one person. Solo stories are private: they cannot be shared. Solo is $${PRICE.soloMonthly} a month.`,
      ),
      qa(
        "What does Pro add?",
        `Unlimited stories, shared links to them, documents and stories shared with your team, notes on the map, map design, outside research, and ${PLANS.pro.seats} seats. Pro is $${PRICE.proMonthly} a month. Extra seats are $${PRICE.extraSeatMonthly} each per month.`,
      ),
      qa(
        "How do we upgrade?",
        "An admin chooses Solo or Pro on the pricing page. The plan is turned on for the organization and invoiced directly.",
        <>
          An admin chooses Solo or Pro on the{" "}
          <Link href="/pricing" className="text-glow underline decoration-glow/40 underline-offset-2">
            pricing page
          </Link>
          . The plan is turned on for the organization and invoiced directly.
        </>,
      ),
      qa(
        "What is Enterprise?",
        "Enterprise is for organizations that need more seats, custom features or integration with their own systems and data, under contract terms. Use the contact form to start.",
        <>
          Enterprise is for organizations that need more seats, custom features or integration with their own systems and data, under contract terms. Use the{" "}
          <Link href="/contact?topic=Enterprise" className="text-glow underline decoration-glow/40 underline-offset-2">
            contact form
          </Link>{" "}
          to start.
        </>,
      ),
    ],
  },
];

export default async function FaqPage() {
  const s = await getSession();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: GROUPS.flatMap((g) => g.items.map((i) => ({ "@type": "Question", name: i.q, acceptedAnswer: { "@type": "Answer", text: i.text } }))),
  };
  return (
    <main className="flex-1 overflow-x-hidden">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
      <div className="relative">
        <div className="absolute inset-0 grid-bg" />
        <SiteHeader user={clientSession(s)} />
        <section className="relative z-10 mx-auto max-w-3xl px-6 pb-6 pt-8 md:pt-14">
          <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">Frequently asked questions</h1>
          <p className="mt-5 text-lg leading-relaxed text-mist md:text-xl">Product, briefings, sharing, privacy, teams and pricing.</p>
        </section>
      </div>
      <div className="mx-auto max-w-3xl px-6 pb-24">
        {GROUPS.map((g) => (
          <section key={g.title} className="mt-12">
            <h2 className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">{g.title}</h2>
            <div className="mt-3 divide-y divide-line border-y border-line">
              {g.items.map((i) => (
                <details key={i.q} className="group py-1">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-6 py-4 text-lg font-medium text-fog [&::-webkit-details-marker]:hidden">
                    {i.q}
                    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.8" className="shrink-0 text-dim transition group-open:rotate-45" aria-hidden>
                      <path d="M8 3v10M3 8h10" />
                    </svg>
                  </summary>
                  <div className="pb-5 pr-10 text-base leading-relaxed text-mist">{i.a}</div>
                </details>
              ))}
            </div>
          </section>
        ))}
        <div className="mt-14 flex flex-wrap gap-3">
          <Link href="/#gallery" className="rounded-full bg-glow px-6 py-3 text-sm font-semibold text-ink hover:opacity-90">
            Browse loss reports
          </Link>
          <Link href="/pricing" className="rounded-full border border-fog/60 px-6 py-3 text-sm font-semibold text-fog hover:bg-fog/5">
            See pricing
          </Link>
        </div>
      </div>
    </main>
  );
}
