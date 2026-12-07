import { generateText, Output } from "ai";
import { z } from "zod";
import { MODELS } from "../ai/models";
import { ENTRIES } from "../gallery";
import type { SiteScan } from "./scrape";

// What a company website says about the company, its markets, its people
// and the documents it publishes. People and documents are kept only when
// their email address or link appears verbatim on the site.
export type Person = { name: string; title: string; email: string; market: string };
export type Doc = { url: string; title: string; kind: "market-report" | "listing" | "other"; market: string; period: string; origin: "site" | "web" | "gallery" };
export type Market = { name: string; county: string; state: string; propertyTypes: string[] };
export type Profile = { company: string; summary: string; markets: Market[]; people: Person[]; docs: Doc[] };

const Schema = z.object({
  company: z.string().describe("The company's name as it presents itself"),
  summary: z.string().describe("One plain sentence: what the company does and where. No adjectives of judgment"),
  markets: z
    .array(
      z.object({
        name: z.string().describe("Market as a place, e.g. 'Orange County, CA' or 'Houston'"),
        county: z.string().describe("The US county, e.g. 'Orange County' or 'Harris County'; empty if unclear"),
        state: z.string().describe("Two-letter state code"),
        propertyTypes: z.array(z.string()).describe("office, industrial, retail, multifamily, life science, land, hospitality"),
      }),
    )
    .describe("The markets where the company works, main market first"),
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
        kind: z.enum(["market-report", "listing", "other"]).describe("market-report: market research with vacancy, rents, absorption or sales; listing: a property flyer or offering memorandum"),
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
    system: "You read a commercial real estate company's website and record facts about it exactly as the site states them. Never invent a name, title, email address or link.",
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
  return { company: output.company.trim(), summary: output.summary.trim(), markets: output.markets, people: [...people.values()], docs };
}

// Market reports for a market published elsewhere on the web, found by the
// research model; only direct links to PDF files are kept.
export async function findWebReports(market: Market): Promise<Doc[]> {
  const types = market.propertyTypes.filter((t) => /office|industrial|retail|multifamily|life/i.test(t)).slice(0, 2).join(" and ") || "office and industrial";
  const { text, sources } = await generateText({
    model: MODELS.research,
    system: "You find documents on the web. Reply with direct URLs only, one per line, each followed by ' | ' and the document title.",
    prompt: `List up to 8 direct PDF links to free quarterly ${types} commercial real estate market reports for ${market.name}${market.county ? ` (${market.county}, ${market.state})` : ""} from brokerages such as Cushman & Wakefield, Colliers, Kidder Mathews, Lee & Associates, Avison Young, JLL or Newmark, published in 2025 or 2026, with submarket vacancy and rent tables.`,
  });
  const found = new Map<string, string>();
  for (const line of text.split("\n")) {
    const m = /(https?:\/\/[^\s|)\]]+\.pdf)(?:\s*\|\s*(.+))?/i.exec(line);
    if (m) found.set(m[1], (m[2] ?? "").trim());
  }
  for (const s of sources ?? []) if (s.sourceType === "url" && /\.pdf(\?|$)/i.test(s.url) && !found.has(s.url)) found.set(s.url, s.title ?? "");
  return [...found].slice(0, 8).map(([url, title]) => ({ url, title: title || decodeURIComponent(url.split("/").pop() ?? url), kind: "market-report", market: market.name, period: "", origin: "web" }));
}

// A Telligis Market Report covering the same county, if there is one: its
// source files are public reports already checked.
export function galleryMatch(markets: Market[]): { id: string; title: string; files: string[] } | null {
  for (const m of markets) {
    const county = m.county.replace(/\s+county$/i, "").trim().toLowerCase();
    if (!county) continue;
    const e = ENTRIES.find((x) => x.sample.title.toLowerCase().startsWith(county));
    if (e) return { id: e.sample.id, title: e.sample.title, files: e.sample.files };
  }
  return null;
}
