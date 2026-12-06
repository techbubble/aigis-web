import type { Metadata } from "next";
import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";
import { clientSession, getSession } from "@/lib/tenancy";
import { PLANS, PRICE } from "@/lib/plans";
import { UpgradeButton } from "./UpgradeButton";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pricing · Telligis", description: "Telligis Free, Pro and Enterprise plans. Pro adds notes, map design, outside research and unlimited stories. Enterprise adds seats, custom features and integration." };

const ROWS: { label: string; free: string | boolean; pro: string | boolean; ent?: string | boolean }[] = [
  { label: "Public market reports", free: true, pro: true },
  { label: "Briefings and answers on your own data", free: true, pro: true },
  { label: "Shared links to an exact view", free: true, pro: true },
  { label: "Your own stories", free: `Up to ${PLANS.free.stories}`, pro: "Unlimited", ent: "Unlimited" },
  { label: "Seats", free: `Up to ${PLANS.free.seats}`, pro: `${PLANS.pro.seats} included, more at $${PRICE.extraSeatMonthly} each`, ent: "As many as you need" },
  { label: "Notes on the map, private or shared with your team", free: false, pro: true },
  { label: "Notes included in briefings", free: false, pro: true },
  { label: "Map design: basemaps, markers, default views", free: false, pro: true },
  { label: "Outside research, cited in briefings and answers", free: false, pro: true },
  { label: "Custom features", free: false, pro: false, ent: true },
  { label: "Integration with your systems and data", free: false, pro: false, ent: true },
  { label: "Contract and invoicing terms", free: false, pro: false, ent: true },
];

export default async function PricingPage() {
  const s = await getSession();
  const state = !s ? "signed-out" : !s.org ? "no-org" : s.org.plan === "pro" ? "pro" : s.role === "admin" ? "admin" : "member";
  return (
    <main className="flex-1 overflow-x-hidden">
      <div className="relative">
        <div className="absolute inset-0 grid-bg" />
        <SiteHeader user={clientSession(s)} />
        <section className="relative z-10 mx-auto max-w-6xl px-6 pb-10 pt-8 text-center md:pt-14">
          <h1 className="text-balance text-4xl font-semibold tracking-tight md:text-6xl">Pricing</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-mist md:text-xl">
            Free includes the public market reports and up to {PLANS.free.stories} stories of your own. Pro adds notes, map design, outside research and unlimited stories. Enterprise adds seats, custom features and integration.
          </p>
        </section>
      </div>

      <section className="mx-auto grid max-w-6xl gap-6 px-6 md:grid-cols-2 lg:grid-cols-3">
        <div className="flex flex-col rounded-3xl border border-line bg-ink p-8 shadow-[0_1px_2px_rgba(15,23,42,0.06)]">
          <div className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">Free</div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-semibold tracking-tight">$0</span>
          </div>
          <p className="mt-3 text-base text-mist">Public market reports, and up to {PLANS.free.stories} stories from your own files for up to {PLANS.free.seats} people.</p>
          <ul className="mt-6 space-y-2.5 text-[15px] text-fog">
            {ROWS.filter((r) => r.free).map((r) => (
              <li key={r.label} className="flex gap-2.5">
                <Check /> <span>{typeof r.free === "string" ? `${r.label}: ${r.free.toLowerCase()}` : r.label}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            {state === "signed-out" || state === "no-org" ? (
              <Link href="/signin?next=%2Fstudio" className="inline-flex w-full justify-center rounded-full border border-fog/60 px-6 py-3 text-base font-semibold text-fog hover:bg-fog/5">
                Start free
              </Link>
            ) : (
              <div className="w-full rounded-full border border-line px-6 py-3 text-center text-sm text-mist">{state === "pro" ? "Included in Pro" : "Your current plan"}</div>
            )}
          </div>
        </div>

        <div className="relative flex flex-col rounded-3xl border-2 border-glow bg-ink p-8 shadow-[0_30px_60px_-30px_rgba(23,105,255,0.45)]">
          <div className="absolute -top-3 left-8 rounded-full bg-glow px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink">For teams</div>
          <div className="text-sm font-semibold uppercase tracking-[0.2em] text-glow">Pro</div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-semibold tracking-tight">${PRICE.proMonthly}</span>
            <span className="text-mist">per month</span>
          </div>
          <p className="mt-3 text-base text-mist">
            Includes {PLANS.pro.seats} seats. Add seats at ${PRICE.extraSeatMonthly} per seat per month.
          </p>
          <ul className="mt-6 space-y-2.5 text-[15px] text-fog">
            <li className="flex gap-2.5">
              <Check /> <span>Everything in Free</span>
            </li>
            {ROWS.filter((r) => r.pro && (!r.free || (typeof r.pro === "string" && r.pro !== r.free))).map((r) => (
              <li key={r.label} className="flex gap-2.5">
                <Check /> <span>{typeof r.pro === "string" ? `${r.label}: ${r.pro.charAt(0).toLowerCase()}${r.pro.slice(1)}` : r.label}</span>
              </li>
            ))}
          </ul>
          <div className="mt-auto pt-8">
            <UpgradeButton state={state} />
          </div>
        </div>

        <div className="flex flex-col rounded-3xl border border-line bg-ink p-8 shadow-[0_1px_2px_rgba(15,23,42,0.06)] md:col-span-2 lg:col-span-1">
          <div className="text-sm font-semibold uppercase tracking-[0.2em] text-dim">Enterprise</div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-5xl font-semibold tracking-tight">Custom</span>
          </div>
          <p className="mt-3 text-base text-mist">For organizations that need more seats, custom features or integration.</p>
          <ul className="mt-6 space-y-2.5 text-[15px] text-fog">
            <li className="flex gap-2.5">
              <Check /> <span>Everything in Pro</span>
            </li>
            {ROWS.filter((r) => (r.ent && !r.pro) || (typeof r.ent === "string" && r.ent !== r.pro)).map((r) => (
              <li key={r.label} className="flex gap-2.5">
                <Check /> <span>{typeof r.ent === "string" ? `${r.label}: ${r.ent.charAt(0).toLowerCase()}${r.ent.slice(1)}` : r.label}</span>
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

      <section className="mx-auto max-w-6xl px-6 pt-16">
        <h2 className="text-2xl font-semibold tracking-tight">Compare plans</h2>
        <div className="mt-5 overflow-hidden rounded-2xl border border-line">
          <table className="w-full text-left text-[15px]">
            <thead className="bg-ink-2 text-xs uppercase tracking-[0.14em] text-dim">
              <tr>
                <th className="px-5 py-3 font-semibold">Feature</th>
                <th className="w-40 px-5 py-3 font-semibold">Free</th>
                <th className="w-56 px-5 py-3 font-semibold text-glow">Pro</th>
                <th className="w-48 px-5 py-3 font-semibold">Enterprise</th>
              </tr>
            </thead>
            <tbody>
              {ROWS.map((r) => (
                <tr key={r.label} className="border-t border-line">
                  <td className="px-5 py-3 text-fog">{r.label}</td>
                  <td className="px-5 py-3 text-mist">{cell(r.free)}</td>
                  <td className="px-5 py-3 text-fog">{cell(r.pro)}</td>
                  <td className="px-5 py-3 text-fog">{cell(r.ent ?? r.pro)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 pb-24 pt-10">
        <p className="text-sm leading-relaxed text-mist">
          Seats are per organization. The first person to sign up becomes its admin and invites the others. For more seats, custom features or integration,{" "}
          <Link href="/contact?topic=Enterprise" className="text-glow underline decoration-glow/40 underline-offset-2">
            contact us
          </Link>{" "}
          about Enterprise. See the{" "}
          <Link href="/faq" className="text-glow underline decoration-glow/40 underline-offset-2">
            FAQ
          </Link>
          .
        </p>
      </section>
    </main>
  );
}

function cell(v: string | boolean) {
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
