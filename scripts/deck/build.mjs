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
  T(s, [{ text: "Geographic intelligence for", options: { bold: true, breakLine: true } }, { text: "commercial real estate", options: { fontFace: SERIF, italic: true, color: BLUE } }], { x: MX, y: 1.45, w: 6.0, h: 2.45, fontSize: 40, valign: "bottom" });
  T(s, "Market reports and data on a timeline map, with computed briefings.",{ x: MX, y: 4.05, w: 5.6, h: 0.9, fontSize: 20, color: MIST });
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
  header(s, 1, "Vision", BLUE, "Reports and data on a timeline map", "Telligis places each located, dated fact from reports and data on a map and briefs the area and period in view.");
  const cols = [
    ["GIS TOOLS", "Structured input", "A GIS maps data that a specialist has already structured. It does not read reports.", DIM],
    ["TELLIGIS", "A timeline map", "Upload PDFs, spreadsheets and market reports. Each located, dated fact goes on a timeline map. Telligis computes a briefing for the area and period in view, with findings ranked by priority and the numbers behind each.", BLUE],
    ["ORGANIZATIONS", "Shared by a team", "Members of an organization share stories, notes pinned to places and periods, and links to exact map views. Plans are Free and Pro.", VIOLET],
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
  header(s, 2, "Problem", "E11D48", "Market data is mapped by hand", "Locations and dates sit in report text and spreadsheet columns. Analysts extract them and build the map manually.");
  const pts = [
    "Brokerage research, filings, spreadsheets and news arrive every quarter. Analysts rebuild the spatial picture by hand each cycle.",
    "GIS tools such as ArcGIS and QGIS need structured input and trained users.",
    "Chat assistants answer questions about a file. They do not count events on a map, compare a period with the one before, or pull in outside data.",
    "Each quarterly update repeats the work. Extract the figures, geocode them, chart them and compare them with the prior quarter.",
  ];
  T(s, pts.map((p, i) => ({ text: p, options: { bullet: { indent: 18 }, breakLine: i < pts.length - 1, paraSpaceAfter: 12 } })), { x: MX, y: 2.5, w: W - 2 * MX, h: 4.0, fontSize: 18, color: MIST, valign: "top" });
}

// 4. Solution
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 3, "Solution", BLUE, "From files to a briefing in four steps", "Upload files, review patterns, read the briefing, add outside sources. No GIS training required.");
  const steps = [
    ["Ingest", "Upload files", "PDF, CSV, XLSX, Markdown, scans, photos and charts. Each event gets a place, time, value, category, confidence score and source quote.", BLUE],
    ["Discover", "Pattern scoring", "A pattern engine scores bursts, hotspots and outliers. A discovery pass marks turning points, divergences, leaders and laggards.", VIOLET],
    ["Brief", "Window briefing", "Select a region and a time span. Telligis computes the statistics and writes a briefing with a summary and findings ranked by priority, each with its number.", "10B981"],
    ["Go deeper", "Cited sources", "At ingest Telligis proposes outside data sources for the story. When one is switched on, the briefing queries it live and cites it.", "FF8A00"],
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
  header(s, 4, "Market Reports", VIOLET, `${N} market reports from public data`, "Commercial real estate reports built from public data and brokerage research, each with a landing page, article and map.");
  const cw = (W - 2 * MX - (TOPICS.length - 1) * 0.3) / TOPICS.length;
  TOPICS.forEach((t, i) => {
    const items = SAMPLES.filter((x) => x.topic === t);
    const x = MX + i * (cw + 0.3), y = 2.45;
    card(s, x, y, cw, 4.0);
    s.addImage({ path: photo(items[0]), x: x + 0.12, y: y + 0.12, w: cw - 0.24, h: 1.45, sizing: { type: "cover", w: cw - 0.24, h: 1.45 }, altText: items[0].title });
    T(s, [{ text: t, options: { bold: true, color: TOPIC_COLOR[t] } }, { text: `${items.length} ${items.length === 1 ? "report" : "reports"}`, options: { color: DIM, fontSize: 11, bold: false, breakLine: false } }].map((r, k) => (k === 0 ? { ...r, options: { ...r.options, breakLine: true } } : r)), { x: x + 0.3, y: y + 1.68, w: cw - 0.6, h: 0.5, fontSize: 14 });
    T(s, items.slice(0, 6).map((it, k) => ({ text: t === "National" ? it.title.replace(/^U\.S\. /, "").replace(/Commercial Real Estate/, "CRE") : it.title.replace(/ Commercial Real Estate$/, ""), options: { breakLine: k < Math.min(items.length, 6) - 1, paraSpaceAfter: 4 } })), { x: x + 0.3, y: y + 2.2, w: cw - 0.6, h: 1.65, fontSize: 12, color: MIST, valign: "top" });
  });
}

// 6. Technology
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 5, "Technology", "10B981", "How briefings are produced", "Statistics are computed in code. Models extract events and write the text. Every event links to its source quote.");
  const items = [
    ["Extraction", "PDFs, spreadsheets, scans, photos and charts become located, dated events with a value, a category, a confidence score and the source quote.", BLUE],
    ["Deterministic analysis", "Window statistics, prior-period comparisons and pattern scores are computed in code. The model writes the briefing text from those computed numbers.", "10B981"],
    ["Cited research", "Outside sources are proposed at ingest and queried live when switched on. Each research-backed finding carries numbered citations.", VIOLET],
    ["Model routing", "Models are assigned by role: extraction, briefing, chat and research. Each can be replaced without code changes.", "FF8A00"],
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
  header(s, 6, "Competition", "E11D48", "Comparison with existing tools", "GIS, BI and chat tools compared on four capabilities.");
  const cols = ["", "Reads documents", "Analyzes a window", "Cites outside sources", "Needs GIS skills"];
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
  T(s, "GIS tools map structured data for trained users. BI tools chart data already in tables. Chat assistants answer questions about uploaded files. Telligis reads the files, maps the events and briefs the selected window.",{ x: MX, y: 6.0, w: W - 2 * MX, h: 0.6, fontSize: 14, color: MIST });
}

// 8. Moat
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 7, "Assets", VIOLET, "What Telligis builds up", "County datasets, team notes, source traceability and cost per story.");
  const items = [
    ["County datasets", "Each county dataset joins submarket vacancy, rents and absorption, assessor rolls and local reports in one refreshed dataset. Eleven counties are built, from Santa Clara to Loudoun."],
    ["Team notes and views", "Signed-in members pin notes to places and periods and share exact map views. Notes are stored per organization, and the briefing checks them against the numbers."],
    ["Traceable evidence", "Numbers are computed in code. Findings carry their evidence and citations. Every event traces to a quote in a source file."],
    ["Pricing", "Pro is $499 a month with 5 seats. Extra seats are $99 a month each."],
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
  header(s, 8, "Customers", BLUE, "Commercial real estate organizations", "Telligis sells to commercial real estate teams on Free and Pro plans.");
  T(s, "First customers are desks that read quarterly commercial market reports, the same sources the public market reports are built from.", { x: MX, y: 2.5, w: 5.2, h: 2.0, fontSize: 18, color: MIST, valign: "top" });
  const segs = [
    ["Brokerages and leasing teams", "Submarket data for pitches, tenant rep and listings. First segment."],
    ["Investment managers and REITs", "Acquisition, underwriting and asset management across markets and property types."],
    ["Lenders and CMBS analysts", "Vacancy, rents and distress tracked against loan books by market."],
    ["Developers and data center operators", "Site selection by supply, absorption, power and pipeline."],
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
  header(s, 9, "Go-to-market", "10B981", "Market reports, direct sales, then more counties", "Free self-serve sign-up, direct sales to research teams, and expansion county by county.");
  const cols = [
    ["NOW", "Public market reports", `${N} commercial real estate reports built from brokerage market reports, FDIC call reports and county records, nationwide and by county. Each story has a landing page that search engines index under the market's name. The Free plan covers up to 3 stories from your own files.`, BLUE],
    ["NEXT", "Direct sales", "Direct sales to research teams at brokerages, funds, REITs and lenders. Pro adds notes, map design, live research and unlimited stories. Standing sources and alerts are planned.", VIOLET],
    ["THEN", "Add counties", "Eleven counties built, including Manhattan, Loudoun, Santa Clara and Maricopa. Planned next are Cook, Harris, Travis, Fulton, Miami-Dade, Mecklenburg and Denver, each with a refreshed dataset and public stories. Planned partnerships with the brokerages and assessors that publish the reports.", "FF8A00"],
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
  header(s, 10, "Revenue", "FF8A00", "Organization subscriptions with seats", "Free, Pro and Enterprise. Pro includes 5 seats; extra seats are billed monthly. Enterprise is under contract.");
  const head = ["Tier", "Who and what", "Model", "Includes"].map((c) => ({ text: c, options: { bold: true, color: DIM, fontSize: 12 } }));
  const rows = [
    ["Free", "Public market reports and up to 3 stories from your own files, up to 3 seats", "No charge", "Briefings, answers, shared links"],
    ["Pro", "Brokerage, fund and lender teams", "$499 a month, 5 seats included", "Notes, map design, live research, unlimited stories"],
    ["Extra seats", "Pro organizations above 5 members", "$99 per seat per month", "Same features for every seat"],
    ["Enterprise", "Organizations needing more seats, custom features or integration", "Contract", "Everything in Pro, more seats, custom features, integration"],
  ].map((r) => r.map((v, j) => ({ text: v, options: { bold: j === 0, color: j === 0 ? INK : MIST, fontSize: 13 } })));
  s.addTable([head, ...rows], { x: MX, y: 2.4, w: W - 2 * MX, colW: [2.0, 5.0, 2.4, 2.73], rowH: 0.55, fontFace: FONT, border: { type: "solid", color: LINE, pt: 0.75 }, valign: "middle", margin: [0.04, 0.12, 0.04, 0.12] });
}

// 12. Contact
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  T(s, "11   CONTACT", { x: MX, y: 0.45, w: 8, h: 0.3, fontSize: 11, bold: true, color: BLUE, charSpacing: 3 });
  T(s, [{ text: "Geographic intelligence for ", options: { bold: true } }, { text: "commercial real estate", options: { fontFace: SERIF, italic: true, color: BLUE } }], { x: MX, y: 1.5, w: 6.6, h: 2.0, fontSize: 34, valign: "bottom" });
  T(s, "The investor folder has the vision memo, this deck, the SAFE and payment instructions.",{ x: MX, y: 3.6, w: 5.8, h: 0.8, fontSize: 18, color: MIST });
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
