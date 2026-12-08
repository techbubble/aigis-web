// Telligis investor deck for property insurance, light style matching telligis.com.
// Layout system shared with the earlier deck; html.mjs renders the PDF copy.
//   cd <repo> && NODE_PATH=<dir with pptxgenjs> node <this file> public/investor/deck.pptx
// Photos are Pexels (free license) downloads in ./photos; cropped here with the repo's sharp.
import { createRequire } from "node:module";
import path from "node:path";
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);
const pptxgen = require("pptxgenjs");
const REPO = process.cwd();
const sharp = createRequire(path.join(REPO, "package.json"))("sharp");
const OUT = process.argv[2] ?? path.join(here, "deck.pptx");

const INK = "0F172A", MIST = "475569", DIM = "64748B", LINE = "DDE2E8", BLUE = "1769FF", VIOLET = "8B3DFF", GREEN = "10B981", ORANGE = "FF8A00", RED = "E11D48";
const W = 13.333, H = 7.5, MX = 0.6;
const FONT = "Arial", SERIF = "Georgia";

// Photos by Pexels id, cropped to the frame's aspect ratio before insertion.
const PHOTO = { hurricane: 76969, hurricane2: 71116, hail: 8237250, storm: 15171911, wildfire: 2323799, warehouses: 29192177, roof: 17732213 };
const cropDir = path.join(here, "crops");
fs.mkdirSync(cropDir, { recursive: true });
async function photo(key, w, h) {
  const id = PHOTO[key];
  const out = path.join(cropDir, `${id}-${Math.round((w / h) * 1000)}.jpg`);
  if (!fs.existsSync(out)) {
    const px = 1400;
    await sharp(path.join(here, "photos", `p${id}.jpg`)).resize(px, Math.round((px * h) / w), { fit: "cover", position: "attention" }).jpeg({ quality: 85 }).toFile(out);
  }
  return out;
}

const pres = new pptxgen();
// Every slide call is recorded (before pptxgenjs mutates its options) so the
// same deck can be drawn as HTML and printed to PDF.
const RECORD = [];
const clone = (v) => JSON.parse(JSON.stringify(v ?? null));
const addSlide0 = pres.addSlide.bind(pres);
pres.addSlide = (o) => {
  const slide = addSlide0(o);
  const rec = { master: o?.masterName ?? null, ops: [] };
  RECORD.push(rec);
  for (const m of ["addText", "addShape", "addImage", "addTable", "addNotes"]) {
    const f = slide[m].bind(slide);
    slide[m] = (...a) => (rec.ops.push([m, clone(a)]), f(...a));
  }
  return slide;
};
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
  if (label) T(slide, label, { x, y, w: d, h: d, fontSize: 12, bold: true, color: "FFFFFF", align: "center", valign: "middle" });
}

// 1. Title
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  s.addImage({ path: path.join(here, "logo.png"), x: MX, y: 0.6, w: 0.6, h: 0.6, altText: "Telligis logo" });
  T(s, "TELLIGIS", { x: MX + 0.75, y: 0.68, w: 3, h: 0.45, fontSize: 22, bold: true, charSpacing: 6 });
  T(s, [{ text: "Geographic intelligence for", options: { bold: true, breakLine: true } }, { text: "property insurance", options: { fontFace: SERIF, italic: true, color: BLUE } }], { x: MX, y: 1.45, w: 6.0, h: 2.45, fontSize: 40, valign: "bottom" });
  T(s, "Statements of values, loss runs, claims files and catastrophe data on a timeline map, with computed briefings.", { x: MX, y: 4.05, w: 5.8, h: 0.9, fontSize: 18, color: MIST });
  T(s, "Investor deck  ·  December 2026", { x: MX, y: 5.2, w: 5, h: 0.3, fontSize: 12, color: DIM, charSpacing: 1 });
  T(s, "Telligis  ·  telligis.com", { x: MX, y: H - 0.5, w: 4, h: 0.26, fontSize: 9, color: DIM });
  const picks = [["hurricane", "Hurricane seen from orbit"], ["hail", "Hailstones on pavement"], ["warehouses", "Industrial buildings from above"], ["wildfire", "Wildfire on a ridge at night"], ["storm", "Storm cell over farmland"], ["roof", "Metal roof from above"]];
  const gx = 7.0, gy = 0.6, cw = 2.75, ch = 1.95, g = 0.15;
  for (const [i, [k, alt]] of picks.entries()) {
    const x = gx + (i % 2) * (cw + g), y = gy + Math.floor(i / 2) * (ch + g) + (i % 2 ? 0.35 : 0);
    s.addImage({ path: await photo(k, cw, ch), x, y, w: cw, h: ch, altText: alt });
  }
}

// 2. Problem
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 1, "Problem", RED, "Property data has no map or timeline", "Locations and dates sit in spreadsheet rows and report text. Analysts geocode and join them by hand.");
  const docs = [
    ["SOV", "Statements of values", "Spreadsheets of locations, construction, occupancy and insured values, in a different layout from each insured."],
    ["LOSS", "Loss runs", "PDF tables of claims by date, location and amount, issued by each prior carrier."],
    ["CLAIM", "Claims files", "Adjuster reports, inspection reports and field photos, with the place and date of loss in the text."],
    ["CAT", "Catastrophe reports", "Event reports, NOAA storm data and FEMA claims, by county, ZIP code or storm path."],
  ];
  const cw = (W - 2 * MX - 3 * 0.3) / 4;
  docs.forEach(([k, t, b], i) => {
    const x = MX + i * (cw + 0.3), y = 2.45;
    card(s, x, y, cw, 2.75);
    T(s, k, { x: x + 0.3, y: y + 0.3, w: cw - 0.6, h: 0.3, fontSize: 11, bold: true, color: RED, charSpacing: 3 });
    T(s, t, { x: x + 0.3, y: y + 0.65, w: cw - 0.6, h: 0.75, fontSize: 18, bold: true, valign: "top" });
    T(s, b, { x: x + 0.3, y: y + 1.4, w: cw - 0.6, h: 1.25, fontSize: 14, color: MIST, valign: "top" });
  });
  const pts = [
    "To see a schedule's loss history against hail, wind, flood or wildfire, an analyst extracts the figures, geocodes them and joins them to hazard data.",
    "GIS tools and catastrophe models need that structured input and trained users. Chat assistants answer questions about a file but do not count losses by area and period.",
  ];
  T(s, pts.map((p, i) => ({ text: p, options: { bullet: { indent: 18 }, breakLine: i < pts.length - 1, paraSpaceAfter: 10 } })), { x: MX, y: 5.5, w: W - 2 * MX, h: 1.2, fontSize: 15, color: MIST, valign: "top" });
}

// 3. Product
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 2, "Product", BLUE, "Documents and data on a timeline map", "Telligis places each located, dated fact on a map and briefs the area and period in view.");
  const cols = [
    ["INPUT", "Your own files", "Statements of values, loss runs, claims files, inspection reports and field photos, catastrophe reports, and NOAA and FEMA hazard data.", DIM],
    ["TELLIGIS", "A timeline map", "Each located, dated fact goes on a timeline map. Telligis computes a briefing for the area and period in view, with findings ranked by priority and the numbers behind each, and answers questions.", BLUE],
    ["ORGANIZATIONS", "Shared by a team", "Members share stories, notes pinned to places and periods, and links to exact map views. Plans are Free, Solo, Pro and Enterprise.", VIOLET],
  ];
  const cw = (W - 2 * MX - 2 * 0.4) / 3;
  cols.forEach(([k, t, b, c], i) => {
    const x = MX + i * (cw + 0.4), y = 2.6;
    card(s, x, y, cw, 3.7, i === 1 ? "F3F7FF" : "FFFFFF");
    T(s, k, { x: x + 0.35, y: y + 0.35, w: cw - 0.7, h: 0.3, fontSize: 11, bold: true, color: c, charSpacing: 3 });
    T(s, t, { x: x + 0.35, y: y + 0.75, w: cw - 0.7, h: 0.55, fontSize: 22, bold: true });
    T(s, b, { x: x + 0.35, y: y + 1.45, w: cw - 0.7, h: 2.0, fontSize: 15, color: MIST, valign: "top" });
    if (i < 2) T(s, "→", { x: x + cw + 0.05, y: y + 1.6, w: 0.3, h: 0.4, fontSize: 20, color: DIM, align: "center" });
  });
}

// 4. How it works
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 3, "How it works", BLUE, "From files to a briefing in four steps", "Upload files, review patterns, read the briefing, add outside sources. No GIS training required.");
  const steps = [
    ["Ingest", "Upload files", "PDF, CSV, XLSX, scans, photos and charts. Each event gets a place, time, value, category, confidence score and source quote.", BLUE],
    ["Discover", "Pattern scoring", "A pattern engine scores bursts, hotspots and outliers. A discovery pass marks turning points, divergences, leaders and laggards.", VIOLET],
    ["Brief", "Window briefing", "Select a region and a time span. Telligis computes the statistics and writes a briefing with a summary and findings ranked by priority, each with its number.", GREEN],
    ["Go deeper", "Cited sources", "At ingest Telligis proposes outside sources for the story. When one is switched on, the briefing queries it live and cites it.", ORANGE],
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

// 5. Loss Reports (public gallery)
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 4, "Loss Reports", VIOLET, "Public loss reports from open data", "Insured losses, claims and hazard history by peril, each with a map, a timeline, a briefing and a question box.");
  const tiles = [["hurricane", "Hurricane seen from orbit"], ["hail", "Hailstones on pavement"], ["wildfire", "Wildfire on a ridge at night"], ["storm", "Storm cell over farmland"]];
  const pw = 2.85, ph = 1.95, g = 0.15;
  for (const [i, [k, alt]] of tiles.entries()) {
    s.addImage({ path: await photo(k, pw, ph), x: MX + (i % 2) * (pw + g), y: 2.45 + Math.floor(i / 2) * (ph + g), w: pw, h: ph, altText: alt });
  }
  const perils = [
    ["Hurricane", "Florida and Louisiana hurricane claims", "0891B2"],
    ["Hail", "Dallas-Fort Worth and the Colorado Front Range", BLUE],
    ["Wildfire", "California wildfire losses", RED],
    ["Flood", "Houston flood claims", "0E7490"],
    ["Tornado", "Tornadoes from Oklahoma to Kentucky", VIOLET],
    ["Catastrophes", "U.S. insured catastrophe losses", ORANGE],
  ];
  const lx = MX + 2 * pw + g + 0.6;
  perils.forEach(([t, b, c], i) => {
    const y = 2.45 + i * 0.6;
    badge(s, lx, y + 0.08, "", c, 0.22);
    T(s, t, { x: lx + 0.4, y, w: 1.6, h: 0.38, fontSize: 16, bold: true, valign: "middle" });
    T(s, b, { x: lx + 2.0, y, w: W - MX - lx - 2.0, h: 0.38, fontSize: 14, color: MIST, valign: "middle" });
  });
  T(s, "Sources include NOAA storm event data, OpenFEMA flood insurance claims, state insurance regulator claims data and published catastrophe reports.", { x: lx, y: 6.0, w: W - MX - lx, h: 0.5, fontSize: 12, color: DIM, valign: "top" });
}

// 6. Technology
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 5, "Technology", GREEN, "How briefings are produced", "Statistics are computed in code. Models extract events and write the text. Every event links to its source quote.");
  const items = [
    ["Extraction", "Schedules, loss runs, reports, scans, photos and charts become located, dated events with a value, a category, a confidence score and the source quote.", BLUE],
    ["Deterministic analysis", "Window statistics, prior-period comparisons and pattern scores are computed in code. The model writes the briefing text from those computed numbers.", GREEN],
    ["Cited research", "Outside sources are proposed at ingest and queried live when switched on. Each research-backed finding carries numbered citations.", VIOLET],
    ["Model routing", "Models are assigned by role: extraction, briefing, chat and research. Each can be replaced without code changes.", ORANGE],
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
  header(s, 6, "Competition", RED, "Comparison with existing tools", "GIS, catastrophe models, BI and chat tools compared on four capabilities.");
  const cols = ["", "Reads documents", "Briefs a map window", "Cites outside sources", "Needs trained users"];
  const rows = [
    ["Esri ArcGIS, QGIS", "No", "No", "No", "Yes"],
    ["Catastrophe models", "No", "Partly", "No", "Yes"],
    ["BI maps (Tableau, Power BI)", "No", "Partly", "No", "Partly"],
    ["Chat assistants with files", "Partly", "No", "Partly", "No"],
    ["Telligis", "Yes", "Yes", "Yes", "No"],
  ];
  const head = cols.map((c) => ({ text: c, options: { bold: true, color: DIM, fontSize: 12, fill: { color: "FFFFFF" } } }));
  const body = rows.map((r) => {
    const us = r[0] === "Telligis";
    return r.map((v, j) => ({ text: v, options: { bold: us || j === 0, color: us ? BLUE : j === 0 ? INK : MIST, fill: { color: us ? "EEF4FF" : "FFFFFF" }, fontSize: 14 } }));
  });
  s.addTable([head, ...body], { x: MX, y: 2.45, w: W - 2 * MX, colW: [3.43, 2.15, 2.25, 2.3, 2.0], rowH: 0.55, fontFace: FONT, border: { type: "solid", color: LINE, pt: 0.75 }, valign: "middle", margin: [0.04, 0.12, 0.04, 0.12] });
  T(s, "GIS tools map structured data for trained users. Catastrophe models estimate future losses from structured exposure data. Telligis reads the documents and data a team already has, maps the recorded events and briefs the selected area and period.", { x: MX, y: 5.95, w: W - 2 * MX, h: 0.7, fontSize: 14, color: MIST });
}

// 8. Market
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 7, "Market", ORANGE, "Commercial property premium and losses", "Published figures. Each card names its source.");
  const stats = [
    ["$1.1 trillion", "U.S. property and casualty direct premiums written in 2025, up 4.6%", "NAIC, 2025 Full Year Results", BLUE],
    ["$103.97 billion", "U.S. direct premiums written in 2024 for fire, allied lines and commercial multiple peril (non-liability)", "S&P Global, via PIA West", BLUE],
    ["$27.69 billion", "Excess and surplus lines commercial property direct premiums written in 2025, of $105.31 billion in all E&S lines", "S&P Global, via Risk & Insurance", VIOLET],
    ["$102.6 billion", "MGA direct premiums written in 2025 statutory filings, up 12% from 2024", "Conning, July 2026", VIOLET],
    ["750", "Approximate number of member firms of the Wholesale & Specialty Insurance Association", "WSIA, About", GREEN],
    ["$103 billion", "U.S. insured natural catastrophe losses in 2025, 81% of the $127 billion global total", "Aon, 2026 Climate and Catastrophe Insight", RED],
  ];
  const cw = (W - 2 * MX - 2 * 0.3) / 3, chh = 2.1;
  stats.forEach(([n, l, src, c], i) => {
    const x = MX + (i % 3) * (cw + 0.3), y = 2.3 + Math.floor(i / 3) * (chh + 0.25);
    card(s, x, y, cw, chh);
    T(s, n, { x: x + 0.3, y: y + 0.22, w: cw - 0.6, h: 0.6, fontSize: 30, bold: true, color: c });
    T(s, l, { x: x + 0.3, y: y + 0.85, w: cw - 0.6, h: 0.72, fontSize: 13, color: INK, valign: "top" });
    T(s, `Source: ${src}`, { x: x + 0.3, y: y + 1.68, w: cw - 0.6, h: 0.28, fontSize: 10, color: DIM, valign: "top" });
  });
  s.addNotes(
    [
      "Sources:",
      "NAIC, U.S. Property & Casualty and Title Insurance Industries, 2025 Full Year Results: https://content.naic.org/sites/default/files/2025-annual-property-and-casualty-and-title-insurance-industries-analysis-report.pdf",
      "S&P Global Market Intelligence 2024 direct premiums, reported by PIA West: https://piawest.com/news-releases-and-bulletins/annual-pc-direct-premiums-hit-1-trillion",
      "S&P Global Market Intelligence 2025 E&S premiums, reported by Risk & Insurance: https://riskandinsurance.com/us-excess-and-surplus-market-growth-slows-to-single-digits-as-commercial-property-premiums-decline/",
      "Conning, July 28, 2026: https://www.conning.com/about-us/news/ir-pr---mga-2026 (Conning estimates total U.S. MGA premium at approximately $128 billion including premium outside statutory filings.)",
      "WSIA: https://www.wsia.org/about",
      "Aon, January 20, 2026: https://aon.mediaroom.com/2026-01-20-Severe-Convective-Storms-Now-the-Costliest-Insured-Peril-of-the-21st-Century,-Aon-Reports",
    ].join("\n"),
  );
}

// 9. Customers
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 8, "Customers", BLUE, "Commercial property insurance teams", "Underwriting and placement first, claims second.");
  T(s, "First customers are teams that read statements of values, loss runs and catastrophe reports for commercial property submissions every day.", { x: MX, y: 2.5, w: 5.0, h: 1.4, fontSize: 18, color: MIST, valign: "top" });
  s.addImage({ path: await photo("warehouses", 5.0, 2.3), x: MX, y: 4.1, w: 5.0, h: 2.3, altText: "Industrial buildings from above" });
  const segs = [
    ["MGAs and program administrators", "Pricing commercial property submissions. First segment."],
    ["Wholesale brokers", "Placing commercial property in the excess and surplus lines market."],
    ["Retail brokers", "Preparing submissions and renewals with exposure and loss history mapped."],
    ["Carriers", "Underwriting, portfolio and catastrophe teams tracking exposure by region."],
    ["Claims teams and adjusting firms", "Claims files, inspection reports and photos by event. Second segment."],
  ];
  segs.forEach(([t, b], i) => {
    const y = 2.45 + i * 0.83;
    T(s, t, { x: 6.4, y, w: W - MX - 6.4, h: 0.35, fontSize: 16, bold: true });
    T(s, b, { x: 6.4, y: y + 0.36, w: W - MX - 6.4, h: 0.4, fontSize: 13, color: MIST });
  });
}

// 10. Go-to-market
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 9, "Go-to-market", GREEN, "Loss reports, outreach, then direct sales", "Public reports bring search traffic. Outreach brings each firm a map of its own region.");
  const cols = [
    ["NOW", "Public loss reports", "Loss reports by peril built from NOAA, FEMA and state regulator data, free to read. Each has a landing page that search engines index under the peril and region.", BLUE],
    ["NEXT", "Automated outreach", "Outreach to MGAs, wholesale brokers and adjusting firms. Telligis reads a firm's website for its regions and lines, builds a map of that region's loss history and sends it with the email.", VIOLET],
    ["THEN", "Direct sales", "Pro for underwriting and claims teams. Enterprise for carriers and larger brokers that need more seats, custom features or integration with their systems.", ORANGE],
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

// 11. Business model
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 10, "Business model", ORANGE, "Organization subscriptions with seats", "Free, Solo, Pro and Enterprise. Pro includes 5 seats; extra seats are billed monthly. Enterprise is under contract.");
  const head = ["Plan", "Who and what", "Price", "Includes"].map((c) => ({ text: c, options: { bold: true, color: DIM, fontSize: 12 } }));
  const rows = [
    ["Free", "Anyone, 1 seat", "No charge", "Public loss reports with briefings and answers"],
    ["Solo", "One underwriter, broker or adjuster, 1 seat", "$49 a month", "Up to 3 private stories from your own files"],
    ["Pro", "Underwriting, broking and claims teams, 5 seats", "$499 a month", "Sharing, notes, map design, outside research, unlimited stories"],
    ["Extra seats", "Pro organizations above 5 members", "$99 per seat per month", "Same features for every seat"],
    ["Enterprise", "Carriers and larger brokers", "Contract", "Everything in Pro, more seats, custom features, integration"],
  ].map((r) => r.map((v, j) => ({ text: v, options: { bold: j === 0, color: j === 0 ? INK : MIST, fontSize: 13 } })));
  s.addTable([head, ...rows], { x: MX, y: 2.4, w: W - 2 * MX, colW: [1.8, 4.1, 2.3, 3.93], rowH: 0.55, fontFace: FONT, border: { type: "solid", color: LINE, pt: 0.75 }, valign: "middle", margin: [0.04, 0.12, 0.04, 0.12] });
}

// 12. Traction
{
  const s = pres.addSlide({ masterName: "CONTENT" });
  header(s, 11, "Traction", GREEN, "Built and live at telligis.com", "A working product, public loss reports and the outreach system.");
  const items = [
    ["Product", "Ingest, timeline map, window briefings, cited outside research and answers to questions, in production.", BLUE],
    ["Organizations", "Sign-up, members and roles, seats, plan limits, shared views with preview images, and notes.", VIOLET],
    ["Loss reports", "Public loss reports by peril, built from NOAA, FEMA and state regulator data and catastrophe reports.", GREEN],
    ["Outreach", "Reads a firm's website, builds a story and a shared map view for its region, and drafts the email.", ORANGE],
  ];
  const cw = 6.6;
  items.forEach(([t, b, c], i) => {
    const y = 2.4 + i * 1.02;
    badge(s, MX, y + 0.05, String(i + 1), c, 0.45);
    T(s, t, { x: MX + 0.7, y, w: 2.2, h: 0.55, fontSize: 18, bold: true, valign: "middle" });
    T(s, b, { x: MX + 2.9, y: y + 0.02, w: cw - 2.3, h: 0.9, fontSize: 14, color: MIST, valign: "top" });
  });
  s.addImage({ path: await photo("hurricane", 4.4, 4.0), x: W - MX - 4.4, y: 2.4, w: 4.4, h: 4.0, altText: "Hurricane seen from orbit" });
}

// 13. Contact
{
  const s = pres.addSlide();
  s.background = { color: "FFFFFF" };
  T(s, "12   CONTACT", { x: MX, y: 0.45, w: 8, h: 0.3, fontSize: 11, bold: true, color: BLUE, charSpacing: 3 });
  T(s, [{ text: "Geographic intelligence for ", options: { bold: true } }, { text: "property insurance", options: { fontFace: SERIF, italic: true, color: BLUE } }], { x: MX, y: 1.5, w: 6.0, h: 2.0, fontSize: 34, valign: "bottom" });
  T(s, "The investor folder has the vision memo, this deck, the SAFE and payment instructions.", { x: MX, y: 3.6, w: 5.8, h: 0.8, fontSize: 18, color: MIST });
  T(s, [
    { text: "Nik Kalyani, founder", options: { bold: true, breakLine: true } },
    { text: "telligis.com/investor", options: { color: BLUE } },
  ], { x: MX, y: 4.7, w: 5, h: 1.1, fontSize: 16, paraSpaceAfter: 4 });
  T(s, "Telligis  ·  telligis.com", { x: MX, y: H - 0.5, w: 4, h: 0.26, fontSize: 9, color: DIM });
  const picks = [["hail", "Hailstones on pavement"], ["warehouses", "Industrial buildings from above"], ["storm", "Storm cell over farmland"], ["wildfire", "Wildfire on a ridge at night"]];
  for (const [i, [k, alt]] of picks.entries()) {
    const cw = 2.75, ch = 2.6, x = 7.0 + (i % 2) * (cw + 0.15), y = 1.1 + Math.floor(i / 2) * (ch + 0.15);
    s.addImage({ path: await photo(k, cw, ch), x, y, w: cw, h: ch, altText: alt });
  }
}

await pres.writeFile({ fileName: OUT });
console.log("wrote", OUT);
const { renderPdf } = await import(path.join(here, "html.mjs"));
await renderPdf(RECORD, OUT.replace(/\.pptx$/, ".pdf"), { REPO, here, W, H, MX, DIM, FONT });
