import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { clientSession, getSession } from "@/lib/tenancy";
import { PLANS, PRICE, type Plan } from "@/lib/plans";
import { UpgradeButton } from "./UpgradeButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pricing · Telligis", description: "Telligis plans for environmental consulting firms. Free is a limited evaluation. Solo is $500 a month for one analyst. Pro is $1,500 a month for a team, with sharing, notes, map design, outside research and unlimited site packets. Per-report work is $150–$250." };

type Cell = string | boolean;
const ROWS: { label: string; free: Cell; solo: Cell; pro: Cell; ent?: Cell }[] = [
  { label: "Evaluation access", free: "Limited", solo: true, pro: true },
  { label: "Shared links to an exact view", free: false, solo: false, pro: "Any package", ent: "Any package" },
  { label: "Site packets from your files", free: false, solo: `Up to ${PLANS.solo.stories}, private to you`, pro: "Unlimited", ent: "Unlimited" },
  { label: "Risk summaries and answers on your own data", free: false, solo: true, pro: true },
  { label: "Click-to-source page and table citations", free: false, solo: true, pro: true },
  { label: "Documents and packages shared with your team", free: false, solo: false, pro: true },
  { label: "Seats", free: `${PLANS.free.seats}`, solo: `${PLANS.solo.seats}`, pro: `${PLANS.pro.seats} included, more at $${PRICE.extraSeatMonthly} each`, ent: "As many as you need" },
  { label: "Notes on the map, private or shared with your team", free: false, solo: false, pro: true },
  { label: "Notes included in briefings", free: false, solo: false, pro: true },
  { label: "Map design: basemaps, markers, default views", free: false, solo: false, pro: true },
  { label: "Outside research, cited in briefings and answers", free: false, solo: false, pro: true },
  { label: "Custom features", free: false, solo: false, pro: false, ent: true },
  { label: "Integration with your systems and data", free: false, solo: false, pro: false, ent: true },
  { label: "Contract and invoicing terms", free: false, solo: false, pro: false, ent: true },
];

const lower = (v: string) => v.charAt(0).toLowerCase() + v.slice(1);
// What a plan adds over the one before it.
const adds = (r: (typeof ROWS)[number], k: "free" | "solo" | "pro" | "ent", prev?: "free" | "solo" | "pro") => {
  const v = k === "ent" ? r.ent ?? r.pro : r[k];
  if (!v) return false;
  if (!prev) return true;
  const p = r[prev];
  return !p || (typeof v === "string" && v !== p);
};
const item = (r: (typeof ROWS)[number], k: "free" | "solo" | "pro" | "ent") => {
  const v = k === "ent" ? r.ent ?? r.pro : r[k];
  return typeof v === "string" ? `${r.label}: ${lower(v)}` : r.label;
};

export default async function PricingPage() {
  const s = await getSession();
  const state = !s ? "signed-out" : !s.org ? "no-org" : s.role === "admin" ? "admin" : "member";
  const current: Plan | null = s?.org?.plan ?? null;
  const card = "flex flex-col rounded-3xl border border-line bg-ink p-8 shadow-[0_1px_2px_rgba(15,23,42,0.06)]";
  return (
    <main className="flex-1 overflow-x-hidden">
      <div className="relative">
        <div className="absolute inset-0 grid-bg" />
        <SiteHeader user={clientSession(s)} />
        <section className="relative z-10 mx-auto max-w-6xl px-6 pb-10 pt-8 text-center md:pt-14">
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">Pricing</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-mist md:text-xl">
            Plans for environmental and engineering firms that review property contamination. Free is a limited evaluation. Solo is ${PRICE.soloMonthly} a month for one analyst. Pro is ${PRICE.proMonthly} a month for a team, with sharing, notes, map design, outside research and unlimited site packets. Per-report work is ${PRICE.reportMin}–${PRICE.reportMax}.
          </p>
        </section>
      </div>

      <section className="mx-auto grid max-w-7xl gap-6 px-6 md:grid-cols-2 xl:grid-cols-4">
        <div className={card}>
          <div className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">Free</div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-semibold tracking-tight">$0</span>
          </div>
          <p className="mt-3 text-base text-mist">Limited evaluation for one person. Building packages from your own files starts at Solo.</p>
          <ul className="mt-6 space-y-2.5 text-[15px] text-fog">
            {ROWS.filter((r) => adds(r, "free")).map((r) => (
              <li key={r.label} className="flex gap-2.5">
                <Check /> <span>{item(r, "free")}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            {state === "signed-out" || state === "no-org" ? (
              <Link href="/signin?next=%2Fstudio" className="inline-flex w-full justify-center rounded-full border border-fog/60 px-6 py-3 text-base font-semibold text-fog hover:bg-fog/5">
                Start free
              </Link>
            ) : (
              <div className="w-full rounded-full border border-line px-6 py-3 text-center text-sm text-mist">{current === "free" ? "Your current plan" : `Included in ${PLANS[current ?? "free"].name}`}</div>
            )}
          </div>
        </div>

        <div className={card}>
          <div className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">Solo</div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-semibold tracking-tight">${PRICE.soloMonthly}</span>
            <span className="text-mist">per month</span>
          </div>
          <p className="mt-3 text-base text-mist">One analyst, with up to {PLANS.solo.stories} private site packets built from radius reports and prior reviews. Cited risk summaries included.</p>
          <ul className="mt-6 space-y-2.5 text-[15px] text-fog">
            <li className="flex gap-2.5">
              <Check /> <span>Everything in Free</span>
            </li>
            {ROWS.filter((r) => adds(r, "solo", "free") && r.label !== "Seats").map((r) => (
              <li key={r.label} className="flex gap-2.5">
                <Check /> <span>{item(r, "solo")}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <UpgradeButton plan="solo" state={state} current={current} />
          </div>
        </div>

        <div className="relative flex flex-col rounded-3xl border-2 border-glow bg-ink p-8 shadow-[0_30px_60px_-30px_rgba(23,105,255,0.45)]">
          <div className="absolute -top-3 left-8 rounded-full bg-glow px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink">For firms</div>
          <div className="text-sm font-semibold uppercase tracking-[0.2em] text-glow">Pro</div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-semibold tracking-tight">${PRICE.proMonthly}</span>
            <span className="text-mist">per month</span>
          </div>
          <p className="mt-3 text-base text-mist">
            Includes {PLANS.pro.seats} seats for a consultancy team. Share packages, notes and cited briefings. Add seats at ${PRICE.extraSeatMonthly} per seat per month.
          </p>
          <ul className="mt-6 space-y-2.5 text-[15px] text-fog">
            <li className="flex gap-2.5">
              <Check /> <span>Everything in Solo</span>
            </li>
            {ROWS.filter((r) => adds(r, "pro", "solo") && r.label !== "Seats").map((r) => (
              <li key={r.label} className="flex gap-2.5">
                <Check /> <span>{item(r, "pro")}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <UpgradeButton plan="pro" state={state} current={current} />
          </div>
        </div>

        <div className={card}>
          <div className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">Enterprise</div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-semibold tracking-tight">Custom</span>
          </div>
          <p className="mt-3 text-base text-mist">For firms that need more seats, custom features, integration, or per-report invoicing at ${PRICE.reportMin}–${PRICE.reportMax}.</p>
          <ul className="mt-6 space-y-2.5 text-[15px] text-fog">
            <li className="flex gap-2.5">
              <Check /> <span>Everything in Pro</span>
            </li>
            {ROWS.filter((r) => adds(r, "ent", "pro")).map((r) => (
              <li key={r.label} className="flex gap-2.5">
                <Check /> <span>{item(r, "ent")}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <Link href="/contact?topic=Enterprise" className="inline-flex w-full justify-center rounded-full border border-fog/60 px-6 py-3 text-base font-semibold text-fog hover:bg-fog/5">
              Contact us
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pt-16">
        <h2 className="text-2xl font-semibold tracking-tight">Compare plans</h2>
        <p className="mt-2 text-sm text-mist md:hidden">Swipe the table sideways to compare Pro and Enterprise.</p>
        <div className="mt-5 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[640px] text-left text-[15px]">
            <thead className="bg-ink-2 text-xs uppercase tracking-[0.14em] text-dim">
              <tr>
                <th className="px-5 py-3 font-semibold">Feature</th>
                <th className="w-36 px-5 py-3 font-semibold">Free</th>
                <th className="w-44 px-5 py-3 font-semibold">Solo</th>
                <th className="w-52 px-5 py-3 font-semibold text-glow">Pro</th>
                <th className="w-44 px-5 py-3 font-semibold">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.label} className="border-t border-line">
                  <td className="px-5 py-3 text-fog">{r.label}</td>
                  <td className="px-5 py-3 text-mist">{cell(r.free)}</td>
                  <td className="px-5 py-3 text-mist">{cell(r.solo)}</td>
                  <td className="px-5 py-3 text-fog">{cell(r.pro)}</td>
                  <td className="px-5 py-3 text-fog">{cell(r.ent ?? r.pro)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-6 pb-24 pt-10">
        <p className="text-sm leading-relaxed text-mist">
          Seats are per organization. The first person to sign up becomes its admin and, on Pro, invites the others. Firm plans are ${PRICE.soloMonthly}–${PRICE.proMonthly} a month. Per-report pricing of ${PRICE.reportMin}–${PRICE.reportMax} is available on request. For more seats, custom features, integration or per-report terms,{" "}
          <Link href="/contact?topic=Enterprise" className="text-glow underline decoration-glow/40 underline-offset-2">
            contact us
          </Link>
          . Telligis helps the reviewer; it does not replace the Environmental Professional. See the{" "}
          <Link href="/faq" className="text-glow underline decoration-glow/40 underline-offset-2">
            FAQ
          </Link>
          .
        </p>
      </section>
    </main>
  );
}

function cell(v: Cell) {
  if (v === true) return <Check />;
  if (v === false) return <span className="text-dim">Not included</span>;
  return v;
}

function Check() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" className="mt-0.5 shrink-0 text-glow" aria-label="Included">
      <path d="M4 9.5l3.2 3L14 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
