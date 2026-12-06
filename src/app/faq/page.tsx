import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { clientSession, getSession } from "@/lib/tenancy";
import { PLANS, PRICE } from "@/lib/plans";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "FAQ · Telligis",
  description: "How Telligis turns commercial real estate reports and data into a map that explains what changed, where and why. Data, privacy, teams, plans and pricing.",
};

type QA = { q: string; a: React.ReactNode; text: string };
type Group = { title: string; items: QA[] };

// Each answer is kept twice: as rendered copy and as plain text for the
// structured data search engines read.
const qa = (q: string, text: string, a?: React.ReactNode): QA => ({ q, text, a: a ?? text });

const GROUPS: Group[] = [
  {
    title: "The product",
    items: [
      qa(
        "What is Telligis?",
        "Telligis surfaces the insights hidden in commercial real estate data and reports. It reads market reports, spreadsheets and filings, puts every located, dated fact on a timeline map, and writes a briefing on whatever submarket and period you select: what changed, where, by how much, and what the reports say about why.",
      ),
      qa(
        "Who is it for?",
        "Teams that read commercial real estate research for a living: brokerage research and leasing teams, investment managers and REITs, lenders and CMBS analysts, developers, appraisers and corporate real estate groups.",
      ),
      qa(
        "How is this different from a listings or comps database?",
        "Telligis is not a listings database. It works on the reports and data you already have or can download, such as quarterly brokerage market reports, rent rolls, comps exports and lender reports, and turns them into one map that explains itself. It complements a data subscription rather than replacing it.",
      ),
      qa(
        "What can I upload?",
        "PDF reports, CSV and Excel spreadsheets, Markdown and text, scanned pages and photos of charts. Tables are mapped column by column; prose is read for every event that has a place and a date. Each event keeps the quote it came from.",
      ),
      qa(
        "What markets does the gallery cover?",
        "Office, industrial and shopping center vacancy across roughly 85 to 95 U.S. markets, bank exposure to commercial real estate at banks with $10 billion or more in assets, and submarket stories for eleven counties: Santa Clara, San Mateo, San Francisco, Alameda, Manhattan, Middlesex, Loudoun, Los Angeles, King, Dallas and Maricopa. More are coming: Cook, Harris, Travis, Fulton, Miami-Dade, Mecklenburg and Denver.",
      ),
      qa(
        "Does it work on a phone?",
        "Yes. The map, timeline and briefing work on phones; switch between the map and the briefing with the toggle at the top.",
      ),
    ],
  },
  {
    title: "Insights and accuracy",
    items: [
      qa(
        "How does Telligis find insights?",
        "Two layers. The numbers are computed: counts, rates, changes against the prior period, leaders and laggards, bursts and outliers inside the window and region you are looking at. A model then writes the briefing over those computed figures and is instructed not to invent any. Move the map or the timeline and the briefing is rewritten for the new view.",
      ),
      qa(
        "Can I trust the numbers?",
        "Every event on the map links back to the file and quote it came from, so any finding can be checked in seconds. Extraction from complex PDF tables can still misread a figure; when a number matters, open the event and read the source.",
      ),
      qa(
        "What is outside research?",
        "When a story is built, Telligis proposes outside sources that would explain the data, such as interest rates, employment or construction. Turn one on and the briefing researches it live and cites what it found. Outside research is part of Pro.",
      ),
      qa(
        "Can I ask questions?",
        "Yes. Ask anything about the map in the box above the timeline. Answers use the events in view, count the evidence and move the map to show it.",
      ),
    ],
  },
  {
    title: "Sharing, notes and privacy",
    items: [
      qa(
        "Who can see my stories?",
        "Stories belong to your organization. People in your organization can open them; admins can edit all of them and members edit the ones they created. Nobody outside your organization sees a story unless you send them a shared link.",
      ),
      qa(
        "What does a shared link show?",
        "Exactly what you were looking at: the same map area, the same time window and the briefing as you read it, plus any of your notes in view. It stays frozen until the reader moves the map or the timeline, then it updates live. Anyone holding the link can open that story, so share it like you would a document.",
      ),
      qa(
        "How do notes work?",
        "Pin a Post-it note to a place and a span of time; it shows whenever the timeline overlaps that span. Notes are private unless you tick Share with my team. The briefing reads the notes in view and says where the numbers confirm or contradict them. Notes are part of Pro.",
      ),
      qa(
        "What happens to the files I upload?",
        "They are stored for your organization and used to build and analyze your stories. To extract events and write briefings, their contents are sent to AI models through the Vercel AI Gateway. Deleting a source removes it and every event it produced from the story.",
      ),
    ],
  },
  {
    title: "Teams, plans and pricing",
    items: [
      qa(
        "How do organizations and seats work?",
        "The first person from a company to sign up names the organization and becomes its admin. Admins invite colleagues by email, make them admins or members, and remove them. Each email address belongs to one organization. Every member and pending invitation uses a seat.",
      ),
      qa(
        "What is included in Free?",
        `The full public gallery, briefings and answers on your own data, shared links, up to ${PLANS.free.stories} stories of your own and up to ${PLANS.free.seats} seats.`,
      ),
      qa(
        "What does Pro add?",
        `Unlimited stories, notes on the map, map design, live outside research, and ${PLANS.pro.seats} seats included with more available per seat. Pro is $${PRICE.proMonthly} a month; extra seats are $${PRICE.extraSeatMonthly} each per month.`,
      ),
      qa(
        "How do we upgrade?",
        "An admin clicks Upgrade to Pro on the pricing page. During early access we turn Pro on for your organization and arrange invoicing directly, usually within a business day.",
        <>
          An admin clicks Upgrade to Pro on the{" "}
          <Link href="/pricing" className="text-glow underline decoration-glow/40 underline-offset-2">
            pricing page
          </Link>
          . During early access we turn Pro on for your organization and arrange invoicing directly, usually within a business day.
        </>,
      ),
      qa(
        "Do you offer enterprise terms?",
        "Yes, for single sign-on, data room and drive connectors, private model deployments and service levels. Request Pro and tell us what you need.",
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
          <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">Questions, answered</h1>
          <p className="mt-5 text-lg leading-relaxed text-mist md:text-xl">What Telligis does with commercial real estate reports and data, how far to trust it, who sees what, and how plans work.</p>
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
            Browse the gallery
          </Link>
          <Link href="/pricing" className="rounded-full border border-fog/60 px-6 py-3 text-sm font-semibold text-fog hover:bg-fog/5">
            See pricing
          </Link>
        </div>
      </div>
    </main>
  );
}
