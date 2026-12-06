// Telligis investor deck, light style matching telligis.com.
//   cd <repo> && NODE_PATH=<dir with pptxgenjs> node --import ./scripts/samples/register.mjs scripts/deck/build.mjs public/investor/deck.pptx
// Reads the gallery (titles, topics, photos) from the app so counts stay true.
import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const pptxgen = require("pptxgenjs");
const REPO = process.cwd();
const OUT = process.argv[2] ?? path.join(here, "deck.pptx");
const { SAMPLES } = await import(path.join(REPO, "src/lib/samples.ts"));

const TOPIC_COLOR = { "Bay Area": "8B3DFF", East: "E11D48", West: "0891B2", "Sun Belt": "EA580C", National: "1769FF" };
const TOPICS = ["Bay Area", "East", "West", "Sun Belt", "National"].filter((t) => SAMPLES.some((s) => s.topic === t));
const N = SAMPLES.length;
const photo = (s) => path.join(REPO, "public", s.cover.replace(/^\//, ""));

const INK = "0F172A", MIST = "475569", DIM = "64748B", LINE = "DDE2E8", PANEL = "F6F7F9", BLUE = "1769FF", VIOLET = "8B3DFF";
const W = 13.333, H = 7.5, MX = 0.6;
const FONT = "Arial", SERIF = "Georgia";

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE";
pres.title = "Telligis investor deck";
pres.author = "Nik Kalyani";
pres.company = "Xibit Corporation";
pres.theme = { headFontFace: FONT, bodyFontFace: FONT };

pres.defineSlideMaster({
  title: "CONTENT",
  background: { color: "FFFFFF" },
  objects: [
    { image: { path: path.join(here, "logo.png"), x: MX, y: H - 0.48, w: 0.22, h: 0.22, altText: "Telligis logo" } },
    { text: { text: "Telligis  ·  telligis.com", options: { x: MX + 0.3, y: H - 0.5, w: 4, h: 0.26, fontFace: FONT, fontSize: 9, color: DIM, margin: 0, valign: "middle" } } },
  ],
  slideNumber: { x: W - MX - 0.5, y: H - 0.5, w: 0.5, h: 0.26, fontFace: FONT, fontSize: 9, color: DIM, align: "right" },
});

const shadow = () => ({ type: "outer", color: "0F172A", opacity: 0.1, blur: 10, offset: 3, angle: 90 });
const T = (slide, text, opts) => slide.addText(text, { isTextBox: true, fontFace: FONT, margin: 0, color: INK, ...opts });

function header(slide, n, kicker, color, title, sub) {
  T(slide, `${String(n).padStart(2, "0")}   ${kicker.toUpperCase()}`, { x: MX, y: 0.45, w: 8, h: 0.3, fontSize: 11, bold: true, color, charSpacing: 3 });
  T(slide, title, { x: MX, y: 0.8, w: W - 2 * MX, h: 0.8, fontSize: 36, bold: true });
  if (sub) T(slide, sub, { x: MX, y: 1.6, w: W - 2 * MX, h: 0.45, fontSize: 16, color: MIST });
}
function card(slide, x, y, w, h, fill = "FFFFFF") {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: fill }, line: { color: LINE, width: 0.75 }, shadow: shadow() });
}
function badge(slide, x, y, label, color, d = 0.5) {
  slide.addShape(pres.shapes.OVAL, { x, y, w: d, h: d, fill: { color }, line: { color } });
  T(slide, label, { x, y, w: d, h: d, fontSize: 12, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
}

// 1. Title
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  s.addImage({ path: path.join(here, "logo.png"), x: MX, y: 0.6, w: 0.6, h: 0.6, altText: "Telligis logo" });
  T(s, "TELLIGIS", { x: MX + 0.75, y: 0.68, w: 3, h: 0.45, fontSize: 22, bold: true, charSpacing: 6 });
  T(s, [{ text: "Maps that ", options: { bold: true } }, { text: "think.", options: { fontFace: SERIF, italic: true, color: BLUE } }], { x: MX, y: 1.75, w: 6.2, h: 2.1, fontSize: 60, valign: "bottom" });
  T(s, "Surfaces the insights hidden in commercial real estate data and reports.", { x: MX, y: 4.05, w: 5.6, h: 0.9, fontSize: 20, color: MIST });
  T(s, "Investor deck  ·  December 2026", { x: MX, y: 5.2, w: 5, h: 0.3, fontSize: 12, color: DIM, charSpacing: 1 });
  T(s, "Telligis  ·  telligis.com", { x: MX, y: H - 0.5, w: 4, h: 0.26, fontSize: 9, color: DIM });
  // Mosaic of gallery photos, one per topic first.
  const picks = [];
  for (const t of TOPICS) picks.push(SAMPLES.find((x) => x.topic === t));
  for (const x of SAMPLES) if (picks.length < 6 && !picks.includes(x)) picks.push(x);
  const gx = 7.0, gy = 0.6, cw = 2.75, ch = 1.95, g = 0.15;
  picks.slice(0, 6).forEach((p, i) => {
    const x = gx + (i % 2) * (cw + g), y = gy + Math.floor(i / 2) * (ch + g) + (i % 2 ? 0.35 : 0);
    s.addImage({ path: photo(p), x, y, w: cw, h: ch, sizing: { type: "cover", w: cw, h: ch }, altText: p.title });
  });
}

// 2. Vision
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 1, "Vision", BLUE, "Every document hides an insight", "The turn before the report, the cluster no one connected, the claim the numbers contradict. Telligis finds them and puts them on a map.");
  const cols = [
    ["TODAY", "Maps show", "A GIS draws what a specialist already structured. It cannot read a report and it cannot say why.", DIM],
    ["TELLIGIS", "Maps think", "Drop in the files. Every located, dated fact lands on a timeline map, and the system briefs whatever you look at: findings, ranked, with the numbers that prove them.", BLUE],
    ["THE END STATE", "A living map of the world", "Every story adds facts and the links between them. New documents land on what is already known. The map gets smarter with every upload.", VIOLET],
  ];
  const cw = (W - 2 * MX - 2 * 0.4) / 3;
  cols.forEach(([k, t, b, c], i) => {
    const x = MX + i * (cw + 0.4), y = 2.6;
    card(s, x, y, cw, 3.7, i === 1 ? "F3F7FF" : "FFFFFF");
    T(s, k, { x: x + 0.35, y: y + 0.35, w: cw - 0.7, h: 0.3, fontSize: 11, bold: true, color: c, charSpacing: 3 });
    T(s, t, { x: x + 0.35, y: y + 0.75, w: cw - 0.7, h: 0.55, fontSize: 24, bold: true });
    T(s, b, { x: x + 0.35, y: y + 1.45, w: cw - 0.7, h: 2.0, fontSize: 15, color: MIST, valign: "top" });
    if (i < 2) T(s, "→", { x: x + cw + 0.05, y: y + 1.6, w: 0.3, h: 0.4, fontSize: 20, color: DIM, align: "center" });
  });
}

// 3. Problem
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 2, "Problem", "E11D48", "The analyst is the bottleneck", "The where and the when are buried in prose and columns. Turning them into a conclusion is slow and manual.");
  const pts = [
    "Research reports, filings, spreadsheets and news arrive faster than any desk can read them. The spatial picture is rebuilt by hand every cycle.",
    "GIS tools need structured input and trained users. ArcGIS runs thousands of dollars a seat before training; QGIS costs a course and a day of plugins per map.",
    "Chat assistants answer questions about a file. None of them count the evidence on a map, compare it with the period before, and check the outside world.",
    "So the map that would make the pattern obvious, the one that moves through time and says why, almost never gets built.",
  ];
  T(s, pts.map((p, i) => ({ text: p, options: { bullet: { indent: 18 }, breakLine: i < pts.length - 1, paraSpaceAfter: 12 } })), { x: MX, y: 2.5, w: 7.4, h: 4.0, fontSize: 16, color: MIST, valign: "top" });
  const stats = [["$1,000s", "per seat per year for enterprise GIS, before training"], ["0", "mainstream tools that read a PDF and draw a conclusion on a map"]];
  stats.forEach(([v, l], i) => {
    const x = 8.6, y = 2.5 + i * 2.05;
    card(s, x, y, W - MX - x, 1.8);
    T(s, v, { x: x + 0.35, y: y + 0.25, w: 3.5, h: 0.8, fontSize: 44, bold: true, color: "E11D48" });
    T(s, l, { x: x + 0.35, y: y + 1.05, w: W - MX - x - 0.7, h: 0.6, fontSize: 13, color: MIST, valign: "top" });
  });
}

// 4. Solution
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 3, "Solution", BLUE, "Drop in documents. Get the insights.", "Four steps, no GIS skills. The map is the interface; the insight is the product.");
  const steps = [
    ["Ingest", "Any file", "PDF, CSV, XLSX, Markdown, scans, photos, charts. Every event gets place, time, value, category, confidence and the source quote.", BLUE],
    ["Discover", "Patterns, not pins", "A pattern engine scores bursts, hotspots and outliers. A discovery pass finds turning points, divergences, leaders and laggards.", VIOLET],
    ["Brief", "Brief the window", "Pick a region and a span. Telligis computes the statistics and writes the briefing: a verdict and findings ranked by priority, each with its number.", "10B981"],
    ["Go deeper", "Context, cited", "At ingest Telligis proposes the outside sources that explain the data. Switch one on and the briefing researches it live, with citations.", "FF8A00"],
  ];
  const cw = (W - 2 * MX - 3 * 0.3) / 4;
  steps.forEach(([k, t, b, c], i) => {
    const x = MX + i * (cw + 0.3), y = 2.55;
    card(s, x, y, cw, 3.85);
    badge(s, x + 0.3, y + 0.3, String(i + 1).padStart(2, "0"), c);
    T(s, k.toUpperCase(), { x: x + 0.95, y: y + 0.38, w: cw - 1.1, h: 0.35, fontSize: 11, bold: true, color: c, charSpacing: 3 });
    T(s, t, { x: x + 0.3, y: y + 1.0, w: cw - 0.6, h: 0.5, fontSize: 20, bold: true });
    T(s, b, { x: x + 0.3, y: y + 1.6, w: cw - 0.6, h: 2.1, fontSize: 14, color: MIST, valign: "top" });
  });
}

// 5. Gallery (proof)
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 4, "Proof", VIOLET, `${N} stories, built in public`, "A public gallery of commercial real estate stories built from public data and market reports. Each is a landing page, an article and a live map.");
  const cw = (W - 2 * MX - (TOPICS.length - 1) * 0.3) / TOPICS.length;
  TOPICS.forEach((t, i) => {
    const items = SAMPLES.filter((x) => x.topic === t);
    const x = MX + i * (cw + 0.3), y = 2.45;
    card(s, x, y, cw, 4.0);
    s.addImage({ path: photo(items[0]), x: x + 0.12, y: y + 0.12, w: cw - 0.24, h: 1.45, sizing: { type: "cover", w: cw - 0.24, h: 1.45 }, altText: items[0].title });
    T(s, [{ text: t, options: { bold: true, color: TOPIC_COLOR[t] } }, { text: `   ${items.length} ${items.length === 1 ? "story" : "stories"}`, options: { color: DIM } }], { x: x + 0.3, y: y + 1.75, w: cw - 0.6, h: 0.35, fontSize: 14 });
    T(s, items.slice(0, 6).map((it, k) => ({ text: t === "National" ? it.title : it.title.replace(/ Commercial Real Estate$/, ""), options: { breakLine: k < Math.min(items.length, 6) - 1, paraSpaceAfter: 4 } })), { x: x + 0.3, y: y + 2.2, w: cw - 0.6, h: 1.65, fontSize: 12, color: MIST, valign: "top" });
  });
}

// 6. Technology
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 5, "Technology", "10B981", "Computed where it counts", "Numbers from code, words from models, evidence from the files. That is what makes the output trustworthy.");
  const items = [
    ["Reads anything", "PDF, spreadsheets, scans, photos and charts become located, dated events with a value, a category, a confidence score and the source quote.", BLUE],
    ["Deterministic analysis", "Window statistics, comparisons with the prior period and the pattern engine are computed. The model only writes over exact numbers; it never invents them.", "10B981"],
    ["Research with receipts", "Outside sources proposed at ingest, researched live when switched on. Every research-backed finding carries numbered citations.", VIOLET],
    ["Cheap enough to be everywhere", "Small models by role, swappable without code changes. A 6,000-event story costs under a dollar to ingest and cents to serve.", "FF8A00"],
  ];
  const cw = (W - 2 * MX - 0.4) / 2;
  items.forEach(([t, b, c], i) => {
    const x = MX + (i % 2) * (cw + 0.4), y = 2.45 + Math.floor(i / 2) * 2.05;
    card(s, x, y, cw, 1.8);
    badge(s, x + 0.3, y + 0.3, "", c, 0.36);
    T(s, t, { x: x + 0.85, y: y + 0.27, w: cw - 1.2, h: 0.45, fontSize: 18, bold: true });
    T(s, b, { x: x + 0.85, y: y + 0.78, w: cw - 1.2, h: 0.9, fontSize: 14, color: MIST, valign: "top" });
  });
}

// 7. Competition
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 6, "Competition", "E11D48", "Everyone draws maps. Nobody explains them.", "Where the alternatives stop, and where Telligis starts.");
  const cols = ["", "Reads documents", "Analyzes a window", "Cites outside world", "Needs GIS skills"];
  const rows = [
    ["Esri ArcGIS, QGIS", "No", "No", "No", "Yes"],
    ["CARTO, Felt, Kepler", "No", "Partly", "No", "Partly"],
    ["BI maps (Tableau, Power BI)", "No", "Partly", "No", "Partly"],
    ["Chat assistants with files", "Partly", "No", "Partly", "No"],
    ["Telligis", "Yes", "Yes", "Yes", "No"],
  ];
  const head = cols.map((c) => ({ text: c, options: { bold: true, color: DIM, fontSize: 12, fill: { color: "FFFFFF" } } }));
  const body = rows.map((r) => {
    const us = r[0] === "Telligis";
    return r.map((v, j) => ({ text: v, options: { bold: us || j === 0, color: us ? BLUE : j === 0 ? INK : MIST, fill: { color: us ? "EEF4FF" : "FFFFFF" }, fontSize: 14 } }));
  });
  s.addTable([head, ...body], { x: MX, y: 2.45, w: W - 2 * MX, colW: [3.73, 2.25, 2.25, 2.25, 1.65], rowH: 0.55, fontFace: FONT, border: { type: "solid", color: LINE, pt: 0.75 }, valign: "middle", margin: [0.04, 0.12, 0.04, 0.12] });
  T(s, "The incumbents sell drawing tools to specialists. The assistants answer one question at a time. Telligis sells conclusions to the people who hold the documents.", { x: MX, y: 6.0, w: W - 2 * MX, h: 0.6, fontSize: 14, color: MIST });
}

// 8. Moat
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 7, "Moat", VIOLET, "Every county and every note compounds", "Four things that accumulate and that a feature cannot copy.");
  const items = [
    ["County data, joined and refreshed", "Each high-value county gets submarket vacancy, rents and absorption, assessor rolls and local reports in one refreshed dataset. Eleven counties built, from Santa Clara to Loudoun; each one is costly for anyone else to rebuild."],
    ["The team's own knowledge", "Signed-in users pin notes to places and periods and share exact views of the map. The notes live on Telligis and feed every briefing, so the map grows into the team's memory."],
    ["Trust by construction", "Numbers are computed, findings carry their evidence and citations, and every event traces to a quote in a file. Analysts can check, so they can rely."],
    ["Cost structure", "Under a dollar to ingest a story, cents to serve it, no per-seat licensing in the stack. Pricing can undercut GIS by an order of magnitude at software margins."],
  ];
  items.forEach(([t, b], i) => {
    const y = 2.4 + i * 1.05;
    badge(s, MX, y + 0.05, String(i + 1), VIOLET, 0.45);
    T(s, t, { x: MX + 0.7, y, w: 3.6, h: 0.55, fontSize: 18, bold: true, valign: "middle" });
    T(s, b, { x: MX + 4.4, y, w: W - 2 * MX - 4.4, h: 0.9, fontSize: 14, color: MIST, valign: "top" });
  });
}

// 9. Customers
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 8, "Customers", BLUE, "The people with the documents", "A hundred-billion-dollar geospatial market built for specialists. Its next customers are not.");
  [["$100B", "geospatial analytics, per year"], ["11-13%", "annual growth"]].forEach(([v, l], i) => {
    const x = MX + i * 2.75, y = 2.5;
    card(s, x, y, 2.5, 1.7);
    T(s, v, { x: x + 0.25, y: y + 0.25, w: 2.1, h: 0.75, fontSize: 36, bold: true, color: BLUE });
    T(s, l, { x: x + 0.25, y: y + 1.05, w: 2.1, h: 0.5, fontSize: 12, color: MIST, valign: "top" });
  });
  T(s, "Start with the desks that read commercial market reports every quarter, the same sources the gallery is built from. Every high-value county adds buyers who already pay for local data.", { x: MX, y: 4.5, w: 5.2, h: 1.6, fontSize: 15, color: MIST, valign: "top" });
  const segs = [
    ["Brokerages and leasing teams", "Submarket reads for pitches, tenant rep and listings. First wedge."],
    ["Investment managers and REITs", "Acquisition, underwriting and asset management across markets and property types."],
    ["Lenders and CMBS analysts", "Watching vacancy, rents and distress against loan books by market."],
    ["Developers and data center operators", "Site selection across supply, absorption, power and pipeline."],
    ["Appraisers and corporate real estate", "Valuation evidence and portfolio decisions by place and period."],
  ];
  segs.forEach(([t, b], i) => {
    const y = 2.45 + i * 0.83;
    T(s, t, { x: 6.6, y, w: W - MX - 6.6, h: 0.35, fontSize: 16, bold: true });
    T(s, b, { x: 6.6, y: y + 0.36, w: W - MX - 6.6, h: 0.35, fontSize: 13, color: MIST });
  });
}

// 10. Go-to-market
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 9, "Go-to-market", "10B981", "Public data first, then the desks that read it", "Self-serve in, enterprise up. The gallery does the selling.");
  const cols = [
    ["NOW", "Show, with public data", `A public gallery of ${N} commercial real estate stories built from brokerage market reports, FDIC call reports and county records, nationwide and county by county. Each is a landing page analysts find when they search the market by name. Studio is free to try with your own files.`, BLUE],
    ["NEXT", "Land the research desk", "Direct sales to research teams at brokerages, funds, REITs and lenders. Shared views, team notes, standing sources and alerts turn a story into a workflow.", VIOLET],
    ["THEN", "Expand county by county", "Eleven counties now, from Manhattan and Loudoun to Santa Clara and Maricopa; next Cook, Harris, Travis, Fulton, Miami-Dade, Mecklenburg and Denver. Each county is a refreshed dataset and a set of public stories. Partnerships with the brokerages and assessors whose reports we read.", "FF8A00"],
  ];
  const cw = (W - 2 * MX - 2 * 0.5) / 3;
  cols.forEach(([k, t, b, c], i) => {
    const x = MX + i * (cw + 0.5), y = 2.55;
    card(s, x, y, cw, 3.85);
    T(s, k, { x: x + 0.35, y: y + 0.35, w: cw - 0.7, h: 0.3, fontSize: 11, bold: true, color: c, charSpacing: 3 });
    T(s, t, { x: x + 0.35, y: y + 0.75, w: cw - 0.7, h: 0.5, fontSize: 20, bold: true });
    T(s, b, { x: x + 0.35, y: y + 1.4, w: cw - 0.7, h: 2.3, fontSize: 14, color: MIST, valign: "top" });
    if (i < 2) T(s, "→", { x: x + cw + 0.1, y: y + 1.6, w: 0.3, h: 0.4, fontSize: 20, color: DIM, align: "center" });
  });
}

// 11. Revenue
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 10, "Revenue", "FF8A00", "A team subscription, priced per desk", "Organizations subscribe; seats grow with the team. Software margins on a cost base measured in cents.");
  const head = ["Tier", "Who and what", "Model", "Includes"].map((c) => ({ text: c, options: { bold: true, color: DIM, fontSize: 12 } }));
  const rows = [
    ["Free", "A first look: the gallery and up to 3 stories from your own files, up to 3 seats", "No charge", "Briefings, answers, shared links"],
    ["Pro", "Brokerage, fund and lender teams", "$499 a month, 5 seats included", "Notes, map design, live research, unlimited stories"],
    ["Extra seats", "Pro teams that grow", "$99 per seat per month", "Same features for every seat"],
    ["Enterprise", "Large brokerages, REITs, lenders", "Platform fee plus seats", "SSO, data room connectors, private models, SLAs"],
  ].map((r) => r.map((v, j) => ({ text: v, options: { bold: j === 0, color: j === 0 ? INK : MIST, fontSize: 13 } })));
  s.addTable([head, ...rows], { x: MX, y: 2.4, w: W - 2 * MX, colW: [2.0, 5.0, 2.4, 2.73], rowH: 0.55, fontFace: FONT, border: { type: "solid", color: LINE, pt: 0.75 }, valign: "middle", margin: [0.04, 0.12, 0.04, 0.12] });
  T(s, "Unit economics: a story costs under a dollar to ingest and cents to serve; a research-backed briefing costs a few cents. Seat pricing well below one GIS license leaves software margins intact.", { x: MX, y: 5.95, w: W - 2 * MX, h: 0.6, fontSize: 14, color: MIST });
}

// 12. Contact
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  T(s, "11   CONTACT", { x: MX, y: 0.45, w: 8, h: 0.3, fontSize: 11, bold: true, color: BLUE, charSpacing: 3 });
  T(s, [{ text: "Let's build the map that ", options: { bold: true } }, { text: "thinks.", options: { fontFace: SERIF, italic: true, color: BLUE } }], { x: MX, y: 1.9, w: 6.4, h: 1.6, fontSize: 44 });
  T(s, "The gallery, the vision memo, the agreement and payment instructions are all in one place.", { x: MX, y: 3.6, w: 5.8, h: 0.8, fontSize: 18, color: MIST });
  T(s, [
    { text: "Nik Kalyani, founder", options: { bold: true, breakLine: true } },
    { text: "telligis.com/investor", options: { color: BLUE } },
  ], { x: MX, y: 4.7, w: 5, h: 1.1, fontSize: 16, paraSpaceAfter: 4 });
  T(s, "Telligis  ·  telligis.com", { x: MX, y: H - 0.5, w: 4, h: 0.26, fontSize: 9, color: DIM });
  const picks = SAMPLES.filter((_, i) => i % 3 === 1).slice(0, 4);
  picks.forEach((p, i) => {
    const cw = 2.75, ch = 2.6, x = 7.0 + (i % 2) * (cw + 0.15), y = 1.1 + Math.floor(i / 2) * (ch + 0.15);
    s.addImage({ path: photo(p), x, y, w: cw, h: ch, sizing: { type: "cover", w: cw, h: ch }, altText: p.title });
  });
}

await pres.writeFile({ fileName: OUT });
console.log("wrote", OUT, "with", N, "gallery stories");
