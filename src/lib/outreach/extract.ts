import { generateText, Output } from "ai";
import { z } from "zod";
import { MODELS } from "../ai/models";
import { ENTRIES } from "../gallery";
import { INDUSTRIES } from "../plans";
import type { SiteScan } from "./scrape";

// What a company website says about the company, its markets, its people
// and the documents it publishes. People and documents are kept only when
// their email address or link appears verbatim on the site.
export type Person = { name: string; title: string; email: string; market: string };
export type Doc = { url: string; title: string; kind: "loss-report" | "product" | "other"; market: string; period: string; origin: "site" | "web" | "gallery" };
export type Market = { name: string; county: string; state: string; lines: string[] };
export type Profile = { company: string; summary: string; industry: (typeof INDUSTRIES)[number]; markets: Market[]; people: Person[]; docs: Doc[] };

const Schema = z.object({
  company: z.string().describe("The company's name as it presents itself"),
  summary: z.string().describe("One plain sentence: what the company does and where. No adjectives of judgment"),
  industry: z.enum(INDUSTRIES).describe("What kind of insurance company it is"),
  markets: z
    .array(
      z.object({
        name: z.string().describe("Region as a place, e.g. 'Florida', 'Gulf Coast' or 'Houston'"),
        county: z.string().describe("The US county if the company names one, e.g. 'Harris County'; empty otherwise"),
        state: z.string().describe("Two-letter state code of the region's main state"),
        lines: z.array(z.string()).describe("Lines of business written there, e.g. commercial property, habitational, builders risk, inland marine, homeowners"),
      }),
    )
    .describe("The states or regions where the company writes or handles business, main one first"),
  people: z
    .array(
      z.object({
        name: z.string().describe("Full name; empty for a shared inbox"),
        title: z.string(),
        email: z.string().describe("Exactly as printed on the site"),
        market: z.string().describe("The person's office or market if given"),
      }),
    )
    .describe("Every person whose email address appears in the email list, with the name and title the site gives them"),
  docs: z
    .array(
      z.object({
        url: z.string().describe("Exactly as in the document list"),
        title: z.string(),
        kind: z.enum(["loss-report", "product", "other"]).describe("loss-report: catastrophe, claims, loss or hazard research with figures by place and date; product: an appetite guide, brochure or application"),
        market: z.string(),
        period: z.string().describe("Quarter or year covered, e.g. '3Q 2026'; empty if unknown"),
      }),
    )
    .describe("Documents from the document list, classified"),
});

export async function profileSite(scan: SiteScan): Promise<Profile> {
  let budget = 60_000;
  const pages = scan.pages
    .map((p) => {
      const t = p.text.slice(0, Math.max(0, Math.min(12_000, budget)));
      budget -= t.length;
      return t ? `## ${p.title || p.url}\n${p.url}\n${t}` : "";
    })
    .filter(Boolean)
    .join("\n\n");
  const { output } = await generateText({
    model: MODELS.chat,
    system: "You read an insurance company's website (a carrier, MGA, wholesale or retail broker, reinsurer or adjusting firm) and record facts about it exactly as the site states them. Never invent a name, title, email address or link.",
    prompt: `Website ${scan.origin}\n\nEmail addresses on the site:\n${scan.emails.join("\n") || "(none)"}\n\nDocuments linked from the site:\n${scan.docs.map((d) => `${d.url} | ${d.label}`).join("\n") || "(none)"}\n\nPages:\n${pages}`,
    output: Output.object({ schema: Schema }),
  });
  const emails = new Set(scan.emails);
  const links = new Set(scan.docs.map((d) => d.url));
  const people = new Map<string, Person>();
  for (const p of output.people) {
    const email = p.email.trim().toLowerCase();
    if (emails.has(email) && !people.has(email)) people.set(email, { name: p.name.trim(), title: p.title.trim(), email, market: p.market.trim() });
  }
  // Addresses the model left out still appear, without a name.
  for (const e of emails) if (!people.has(e)) people.set(e, { name: "", title: "", email: e, market: "" });
  const docs = output.docs.filter((d) => links.has(d.url)).map((d) => ({ ...d, origin: "site" as const }));
  return { company: output.company.trim(), summary: output.summary.trim(), industry: output.industry, markets: output.markets, people: [...people.values()], docs };
}

// Loss and claims reports for a region published elsewhere on the web,
// found by the research model; only direct links to PDF files are kept.
export async function findWebReports(market: Market): Promise<Doc[]> {
  const { text, sources } = await generateText({
    model: MODELS.research,
    system: "You find documents on the web. Reply with direct URLs only, one per line, each followed by ' | ' and the document title.",
    prompt: `List up to 8 direct PDF links to free public reports on property insurance losses, claims or catastrophes in ${market.name}${market.county ? ` (${market.county}, ${market.state})` : market.state ? ` (${market.state})` : ""} published from 2023 to 2026: state insurance department catastrophe claims reports, National Weather Service event summaries, and catastrophe reports from Aon, Gallagher Re, Swiss Re or Verisk that give losses or claims by place and date.`,
  });
  const found = new Map<string, string>();
  for (const line of text.split("\n")) {
    const m = /(https?:\/\/[^\s|)\]]+\.pdf)(?:\s*\|\s*(.+))?/i.exec(line);
    if (m) found.set(m[1], (m[2] ?? "").trim());
  }
  for (const s of sources ?? []) if (s.sourceType === "url" && /\.pdf(\?|$)/i.test(s.url) && !found.has(s.url)) found.set(s.url, s.title ?? "");
  return [...found].slice(0, 8).map(([url, title]) => ({ url, title: title || decodeURIComponent(url.split("/").pop() ?? url), kind: "loss-report", market: market.name, period: "", origin: "web" }));
}

// The states each Loss Report covers. The national report is the fallback.
const GALLERY_STATES: Record<string, string[]> = {
  "florida-hurricanes": ["FL"],
  "louisiana-hurricanes": ["LA"],
  "houston-flood": ["TX"],
  "texas-hail": ["TX"],
  "california-wildfire": ["CA"],
  "colorado-front-range": ["CO"],
  "tornadoes-oklahoma-to-kentucky": ["OK", "KS", "MO", "AR", "MS", "AL", "TN", "KY"],
};
const NATIONAL = "us-catastrophes";

// A Telligis Loss Report covering the company's main state, else the
// national one: its source files are public reports already checked.
export function galleryMatch(markets: Market[]): { id: string; title: string; files: string[] } | null {
  const pick = (id: string) => {
    const e = ENTRIES.find((x) => x.sample.id === id);
    return e ? { id: e.sample.id, title: e.sample.title, files: e.sample.files } : null;
  };
  for (const m of markets) {
    const st = m.state.trim().toUpperCase();
    const id = Object.keys(GALLERY_STATES).find((k) => GALLERY_STATES[k].includes(st));
    const hit = id ? pick(id) : null;
    if (hit) return hit;
  }
  return pick(NATIONAL);
}
