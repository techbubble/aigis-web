import Link from "next/link";
import { sectionColor } from "@/app/investor/sections";
import { docUrl, hasDoc } from "../config";

export const dynamic = "force-dynamic";

// The deck: the PDF when one is in public/investor, and always the
// narrated pitch page it was built from.
export default function DeckPage() {
  const pdf = hasDoc("deck");
  return (
    <section className="mx-auto max-w-7xl px-6 pb-20 pt-10">
      <div className="text-xs font-medium uppercase tracking-[0.2em]" style={{ color: sectionColor("Deck") }}>
        Deck
      </div>
      <h1 className="mt-3 text-4xl font-semibold tracking-tight md:text-5xl">Investor deck</h1>
      <p className="mt-4 max-w-2xl text-lg text-mist">
        {pdf ? "The slides as a PDF, and a narrated version of the pitch on the web." : "The pitch is a narrated web page in five chapters, each with one animated figure. Use the arrow keys to move between chapters."}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/about" className="rounded-full bg-glow px-6 py-3 text-sm font-semibold text-ink hover:opacity-90">
          Open the narrated pitch
        </Link>
        {pdf && (
          <a href={docUrl("deck")} target="_blank" rel="noreferrer" className="rounded-full border border-fog/60 px-6 py-3 text-sm font-semibold text-fog hover:bg-fog/10">
            Download the PDF
          </a>
        )}
      </div>
      {pdf && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-line bg-ink-2">
          <iframe src={docUrl("deck")} title="Telligis deck" className="h-[80vh] w-full" />
        </div>
      )}
    </section>
  );
}
