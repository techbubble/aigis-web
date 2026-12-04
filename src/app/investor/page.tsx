import Link from "next/link";
import { hasDoc } from "./config";
import { INVESTOR_SECTIONS } from "./sections";
import { SAFE } from "@/lib/safe/terms";

export const dynamic = "force-dynamic";

const COPY: Record<string, { body: string; action: string }> = {
  Vision: { body: "What Telligis is, why now, and where it goes: the memo behind the product.", action: "Read the memo" },
  Deck: { body: "The pitch as slides, and as the narrated page it was built from.", action: "View the deck" },
  SAFE: { body: "Read the agreement, complete Appendix A and sign online. The executed PDF is emailed to you.", action: "Read and sign" },
  Payment: { body: "Bank details for ACH or wire, once the agreement is signed.", action: "Open bank details" },
};

// The folder: one card per thing an investor needs, styled like the gallery.
export default function InvestorsPage() {
  return (
    <section className="mx-auto max-w-7xl px-6 pb-20 pt-10">
      <h1 className="text-4xl font-semibold tracking-tight md:text-5xl">Invest in Telligis</h1>
      <p className="mt-3 text-lg text-mist md:text-xl">Everything you need to evaluate Telligis and take part in the round, in one private place.</p>
      <div className="mt-10 grid gap-6 sm:grid-cols-2">
        {INVESTOR_SECTIONS.map((t) => {
          const external = t.title === "Payment";
          const href = external ? SAFE.wirePdf : t.href;
          const action = t.title === "Deck" && !hasDoc("deck") ? "Open the narrated pitch" : COPY[t.title].action;
          return (
            <Link
              key={t.title}
              href={href}
              target={external ? "_blank" : undefined}
              rel={external ? "noreferrer" : undefined}
              className="group flex min-h-56 flex-col rounded-2xl border border-line bg-ink p-7 shadow-[0_1px_2px_rgba(15,23,42,0.06)] transition duration-200 hover:-translate-y-1 hover:shadow-[0_24px_48px_-24px_rgba(15,23,42,0.35)]"
              style={{ borderTop: `3px solid ${t.color}` }}
            >
              <div className="text-xs font-semibold uppercase tracking-[0.18em]" style={{ color: t.color }}>
                {t.title}
              </div>
              <p className="mt-3 max-w-md text-lg leading-relaxed text-fog">{COPY[t.title].body}</p>
              <span className="mt-auto pt-6 text-sm font-semibold" style={{ color: t.color }}>
                {action} <span className="inline-block transition group-hover:translate-x-0.5">&rarr;</span>
              </span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
