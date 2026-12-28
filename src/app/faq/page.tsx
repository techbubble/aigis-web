import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { clientSession, getSession } from "@/lib/tenancy";
import { PLANS, PRICE } from "@/lib/plans";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "FAQ · Telligis",
  description: "Telligis FAQ: what the product does, which files it reads, how risk summaries and source pages work, sharing, privacy, teams, and pricing.",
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
        "Telligis reads a property's environmental packet: spill records, underground tanks, past dry cleaners, historical maps, and prior site reports. It plots every incident around the property on a timeline map and writes a risk summary. Click any finding to open the exact page and quote it came from. It is built for Phase I environmental site assessments, the standard review consultants run before a property sale or loan (ASTM E1527-21).",
      ),
      qa(
        "Who uses it?",
        "Managing principals and analysts at environmental and engineering firms that prepare fixed-fee Phase I site assessments, typically firms of 5 to 100 people. Remediation, Phase II, industrial hygiene, and geotechnical practices use the same packet workflow when they review historical and regulatory records.",
      ),
      qa(
        "Does Telligis replace the Environmental Professional?",
        "No. Telligis does not issue a signed opinion and does not replace the Environmental Professional. It organizes the packet as a map and a summary the reviewer can check against the source pages and tables.",
      ),
      qa(
        "What file types can I upload?",
        "PDF, DOCX, CSV, Excel, Markdown and plain text, scanned pages and photos. Radius reports from LightBox EDR or ERIS, and prior Phase I or Phase II PDFs, are read for every listing, historical use, and table row with a place and a date. Spreadsheets are mapped column by column. Each finding stores the passage, page, or table it came from.",
      ),
      qa(
        "What is in a risk summary?",
        "The summary follows a Phase I review: current environmental risks (recognized environmental conditions, or RECs), past risks that were closed, leftover contamination under a control, and minor issues that do not rise to a REC. Citations open the source page or table.",
      ),
      qa("Does it work on a phone?", "Yes. On a phone, a toggle at the top switches between the map and the summary."),
    ],
  },
  {
    title: "Summaries, search rings, and citations",
    items: [
      qa(
        "How is a summary made?",
        "Counts, listings, historical uses, and overlapping records are computed from the findings in the map area and time window on screen. A language model writes the summary from those figures. When the map or the timeline moves, the summary is rewritten for the new area and window.",
      ),
      qa(
        "Where do the citations come from?",
        "Every finding links to the file and the page, table, or passage it came from. Figures and listings in PDF tables are read by a model and can contain extraction errors. The Environmental Professional remains responsible for verifying the record.",
      ),
      qa(
        "How are search distances shown?",
        "The map is centered on the property. Standard Phase I search distances (ASTM E1527-21) for the site, neighboring properties, and nearby environmental records are drawn as rings so the reviewer can see which listings fall inside each search.",
      ),
      qa(
        "What is outside research?",
        "Each packet lists outside data related to it, such as agency databases or published site records. When one is turned on, summaries and answers search it and cite the results. Outside research is a Pro feature.",
      ),
      qa(
        "Can I ask questions?",
        "Yes, in the box above the timeline. Answers are based on the findings in view, include counts, and move the map to the places they cite.",
      ),
    ],
  },
  {
    title: "Sharing, notes and privacy",
    items: [
      qa(
        "Who can see my packets?",
        "Packets belong to an organization. Every member can open them. Admins can edit all of them; members can edit the packets they created. People outside the organization can open a packet only through a shared link. Links to your own packets are part of Pro.",
      ),
      qa(
        "What does a shared link show?",
        "The map area, time window, and summary from when the link was made, and the sender's notes in that area. The view stays fixed until the reader moves the map or the timeline, then updates. Anyone with the link can open the packet.",
      ),
      qa(
        "How do notes work?",
        "A note is pinned to a place and a time span and appears when the timeline overlaps that span. Notes are private unless Share with my team is checked. Summaries include the notes in view and compare them with the data. Notes are a Pro feature.",
      ),
      qa(
        "What happens to uploaded files?",
        "Files are stored for your organization and used to build and analyze its packets. Each file is visible only to the person who added it, to their organization, or on Pro to the whole team, as set when it is added. Their contents are sent to AI models for extraction and summaries. Deleting a file removes it and everything read from it from every packet.",
      ),
    ],
  },
  {
    title: "Teams, plans and pricing",
    items: [
      qa(
        "How do organizations and seats work?",
        "The first person from a firm to sign up names the organization and becomes its admin. On Pro, admins invite people by email, set them as admin or member, and remove them. An email address belongs to one organization. Each member and each pending invitation uses a seat.",
      ),
      qa(
        "What is included in Free?",
        "A limited evaluation for one person. Free does not include building site packets from your own files.",
      ),
      qa(
        "What does Solo add?",
        `Up to ${PLANS.solo.stories} site packets built from your own files, with risk summaries, answers, and click-to-source citations, for one analyst. Solo packets are private: they cannot be shared. Solo is $${PRICE.soloMonthly} a month.`,
      ),
      qa(
        "What does Pro add?",
        `Unlimited packets, shared links to them, documents and packets shared with your team, notes on the map, map design, outside research, and ${PLANS.pro.seats} seats. Pro is $${PRICE.proMonthly} a month. Extra seats are $${PRICE.extraSeatMonthly} each per month.`,
      ),
      qa(
        "Is there per-report pricing?",
        `Yes. Firms that prefer to pay by packet can request per-report pricing of $${PRICE.reportMin}–$${PRICE.reportMax}. Firm plans remain $${PRICE.soloMonthly}–$${PRICE.proMonthly} a month.`,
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
        "Enterprise is for firms that need more seats, custom features, integration with their own systems and data, or per-report invoicing, under contract terms. Use the contact form to start.",
        <>
          Enterprise is for firms that need more seats, custom features, integration with their own systems and data, or per-report invoicing, under contract terms. Use the{" "}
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
          <p className="mt-5 text-lg leading-relaxed text-mist md:text-xl">What Telligis does, which files it reads, how source pages work, sharing, privacy, teams, and pricing.</p>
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
          <Link href="/studio" className="rounded-full bg-glow px-6 py-3 text-sm font-semibold text-ink hover:opacity-90">
            Upload your files
          </Link>
          <Link href="/pricing" className="rounded-full border border-fog/60 px-6 py-3 text-sm font-semibold text-fog hover:bg-fog/5">
            See pricing
          </Link>
        </div>
      </div>
    </main>
  );
}
