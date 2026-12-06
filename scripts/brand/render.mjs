// Brand assets: favicons and link-preview (Open Graph) images.
//   node --import ./scripts/samples/register.mjs scripts/brand/render.mjs
// Writes src/app/{icon.svg,favicon.ico,apple-icon.png,opengraph-image.jpg,twitter-image.jpg}
// and public/samples/<id>/og.jpg for every gallery story. Renders with the
// local Chrome through Playwright so the previews use the site's real fonts.
import { chromium } from "playwright";
import sharp from "sharp";
import { writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import { SAMPLES } from "../../src/lib/samples.ts";
import { storyById } from "../../src/lib/stories.ts";

const ROOT = process.cwd();
const APP = path.join(ROOT, "src", "app");
const BLUE = "#1769ff";
const PURPLE = "#8b3dff";

// The mark: a globe outline, a meridian (vertical oval) and the equator
// (horizontal oval, edge-on at rest), with the purple location dot.
// mx/my are the apparent half-widths of the two ovals as fractions of the radius.
function mark({ stroke = BLUE, dot = PURPLE, ring = 1.5, line = 1, mx = 0.27, my = 0, faint = 0.6, extra = "" } = {}) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">${extra}
<circle cx="16" cy="16" r="14" stroke="${stroke}" stroke-width="${ring}"/>
<ellipse cx="16" cy="16" rx="${(14 * mx).toFixed(2)}" ry="14" stroke="${stroke}" stroke-width="${line}" opacity="${faint}"/>
${my > 0.01 ? `<ellipse cx="16" cy="16" rx="14" ry="${(14 * my).toFixed(2)}" stroke="${stroke}" stroke-width="${line}" opacity="${faint}"/>` : `<path d="M2 16h28" stroke="${stroke}" stroke-width="${line}" opacity="${faint}"/>`}
<circle cx="21" cy="11" r="3" fill="${dot}"/>
</svg>`;
}

// ---------- favicons ----------

// Tab icon: heavier strokes so it reads at 16px; lighter blue on dark tabs.
const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none">
<style>.s{stroke:${BLUE}}.d{fill:${PURPLE}}@media (prefers-color-scheme:dark){.s{stroke:#6ea2ff}.d{fill:#b388ff}}</style>
<circle class="s" cx="16" cy="16" r="13.6" stroke-width="2.6"/>
<ellipse class="s" cx="16" cy="16" rx="4.6" ry="13.6" stroke-width="1.9"/>
<path class="s" d="M2.4 16h27.2" stroke-width="1.9"/>
<circle class="d" cx="21.4" cy="10.6" r="4.1"/>
</svg>
`;
await writeFile(path.join(APP, "icon.svg"), iconSvg);

const flatIcon = iconSvg.replace(/<style>.*<\/style>/, "").replaceAll('class="s"', `stroke="${BLUE}"`).replaceAll('class="d"', `fill="${PURPLE}"`);
const png = (svg, size) => sharp(Buffer.from(svg.replace('viewBox="0 0 32 32"', 'width="32" height="32" viewBox="0 0 32 32"')), { density: 72 * (size / 32) * 2 }).resize(size, size).png().toBuffer();

// favicon.ico with PNG-encoded 16, 32 and 48 px entries.
const sizes = [16, 32, 48];
const pngs = await Promise.all(sizes.map((s) => png(flatIcon, s)));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(0, 0);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((s, i) => {
  const e = 6 + 16 * i;
  head.writeUInt8(s, e);
  head.writeUInt8(s, e + 1);
  head.writeUInt16LE(1, e + 4);
  head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(pngs[i].length, e + 8);
  head.writeUInt32LE(offset, e + 12);
  offset += pngs[i].length;
});
await writeFile(path.join(APP, "favicon.ico"), Buffer.concat([head, ...pngs]));

// Apple touch icon: the mark on a white tile (iOS rounds the corners).
const appleMark = await png(mark({ ring: 1.9, line: 1.3, faint: 0.75 }), 132);
await sharp({ create: { width: 180, height: 180, channels: 4, background: "#ffffff" } })
  .composite([{ input: appleMark, left: 24, top: 24 }])
  .png()
  .toFile(path.join(APP, "apple-icon.png"));

// ---------- link previews ----------

const FONTS = `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Geist:wght@400;500;600;700&family=Instrument+Serif:ital@0;1&display=block" rel="stylesheet">`;
const BASE = `*{margin:0;padding:0;box-sizing:border-box}html,body{width:1200px;height:630px;overflow:hidden}body{font-family:Geist,system-ui,sans-serif;-webkit-font-smoothing:antialiased}`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const dataUrl = async (file) => `data:image/jpeg;base64,${(await readFile(file)).toString("base64")}`;
const photo = (id) => path.join(ROOT, "public", "samples", id, "photo.jpg");

// The hero globe for the site preview: the mark drawn large, mid-spin, with
// ghost ovals trailing each axis, a few event markers and the purple dot.
const svgUrl = (svg) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;
const topics = [...new Set(["Bay Area", ...SAMPLES.map((s) => s.topic)])].filter((t) => SAMPLES.some((s) => s.topic === t));
const firstOf = (t) => SAMPLES.find((s) => s.topic === t && storyById(s.id));

async function homeHtml() {
  // The landing page's animation, held at one moment: the block of
  // buildings, and the app window with the map and briefing in front of it.
  const hero = (await readFile(path.join(ROOT, "public", "workflow-hero.svg"), "utf8")).replace(/^<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "")
    // Leave out the dashed flow lines and the figures in flight.
    .replace(/<path d="M [^"]*" stroke="[^"]*" stroke-width="2" stroke-dasharray[^]*?<\/path>/g, "")
    .replace(/<ellipse [^>]*fill="url\(#glow\)"\/>/g, "")
    .replace(/ style="filter:[^"]*"/g, "")
    .replace(/<g opacity="0"><animate attributeName="opacity"[^>]*\/>\s*<circle r="6"[^]*?<\/g>/g, "");
  const crop = (vb, w, h) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}" font-family="Geist, sans-serif">${hero}</svg>`;
  const count = SAMPLES.filter((s) => storyById(s.id)).length;
  return `<!doctype html><html><head>${FONTS}<style>${BASE}
body{background:#fff;position:relative;color:#0f172a}
.glow{position:absolute;border-radius:50%;filter:blur(70px)}
.grid{position:absolute;inset:0;background-image:linear-gradient(rgba(15,23,42,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(15,23,42,.045) 1px,transparent 1px);background-size:40px 40px;-webkit-mask-image:linear-gradient(90deg,transparent,#000 35%,#000)}
.left{position:absolute;left:76px;top:64px;width:600px;height:502px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:16px}
.brand img{width:58px;height:58px}
.brand b{font-size:32px;font-weight:600;letter-spacing:.2em}
h1{margin-top:52px;font-size:66px;max-width:620px;line-height:.98;font-weight:600;letter-spacing:-.035em}
h1 em{font-family:'Instrument Serif',Georgia,serif;font-weight:400;font-style:italic;letter-spacing:-.01em;background:linear-gradient(100deg,${BLUE},${PURPLE});-webkit-background-clip:text;color:transparent;padding-right:12px}
p{margin-top:22px;font-size:27px;line-height:1.35;color:#475569;width:560px}
.foot{margin-top:auto;display:flex;align-items:center;gap:10px}
.chip{white-space:nowrap;font-size:17px;font-weight:600;padding:7px 14px;border-radius:999px;border:1.5px solid #dde2e8;background:#fff;color:#0f172a}
.chip.n{background:${BLUE};border-color:${BLUE};color:#fff}
.city{position:absolute;left:668px;top:6px}
.app{position:absolute;left:792px;top:298px;line-height:0}
.app::before{content:"";position:absolute;left:11px;top:11px;width:357px;height:292px;border-radius:15px;box-shadow:0 18px 40px -10px rgba(15,23,42,.22)}
</style></head><body>
<div class="glow" style="left:820px;top:-120px;width:460px;height:460px;background:rgba(139,61,255,.20)"></div>
<div class="glow" style="left:560px;top:330px;width:480px;height:420px;background:rgba(23,105,255,.16)"></div>
<div class="grid"></div>
<div class="city">${crop("425 70 370 300", 450, 365)}</div>
<div class="app">${crop("800 52 400 330", 380, 314)}</div>
<div class="left">
<div class="brand"><img src="${svgUrl(mark())}"><b>TELLIGIS</b></div>
<h1>Geographic intelligence for <em>commercial real estate</em></h1>
<p>Market reports and data on a timeline map, with a briefing for any area and period.</p>
<div class="foot"><span class="chip n">${count} reports</span>${topics.map((t) => `<span class="chip">${esc(t)}</span>`).join("")}</div>
</div>
</body></html>`;
}

async function storyHtml(s, story) {
  const hl = story.headline.length;
  const size = hl > 78 ? 50 : hl > 58 ? 58 : 68;
  const stats = story.highlights
    .slice(0, 2)
    .map((h) => `<div class="stat"><b style="font-size:${h.value.length > 10 ? 32 : 42}px">${esc(h.value)}</b><span>${esc(h.label)}</span></div>`)
    .join("");
  return `<!doctype html><html><head>${FONTS}<style>${BASE}
body{background:#0b1220;color:#fff;position:relative}
.bg{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.shade{position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,12,24,.94) 0%,rgba(8,12,24,.84) 42%,rgba(8,12,24,.25) 78%,rgba(8,12,24,.1) 100%)}
.shade2{position:absolute;inset:0;background:linear-gradient(0deg,rgba(8,12,24,.7),transparent 45%)}
.wrap{position:absolute;left:68px;top:56px;width:800px;height:518px;display:flex;flex-direction:column}
.brand{display:flex;align-items:center;gap:13px}
.brand img{width:44px;height:44px}
.brand b{font-size:24px;font-weight:600;letter-spacing:.2em}
.brand i{font-style:normal;font-size:20px;color:rgba(255,255,255,.62);margin-left:6px}
.chip{margin-top:40px;align-self:flex-start;font-size:18px;font-weight:600;letter-spacing:.04em;padding:7px 15px;border-radius:999px;color:#fff;background:${s.accent}}
h1{margin-top:20px;font-size:${size}px;line-height:1.04;font-weight:600;letter-spacing:-.025em;display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden;text-wrap:balance}
.stats{margin-top:auto;display:flex;gap:16px}
.stat{min-width:220px;max-width:340px;padding:16px 22px;border-radius:18px;background:rgba(255,255,255,.1);border:1px solid rgba(255,255,255,.18);backdrop-filter:blur(14px)}
.stat b{display:block;white-space:nowrap;font-size:42px;font-weight:600;letter-spacing:-.02em;line-height:1.05}
.stat span{display:block;margin-top:6px;font-size:17px;line-height:1.3;color:rgba(255,255,255,.75);display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.url{position:absolute;right:56px;bottom:50px;font-size:19px;font-weight:500;color:rgba(255,255,255,.85);padding:9px 16px;border-radius:999px;background:rgba(8,12,24,.55);border:1px solid rgba(255,255,255,.18)}
</style></head><body>
<img class="bg" src="${await dataUrl(photo(s.id))}">
<div class="shade"></div><div class="shade2"></div>
<div class="wrap">
<div class="brand"><img src="${svgUrl(mark({ stroke: "#ffffff", dot: "#a98bff", faint: 0.75 }))}"><b>TELLIGIS</b><i>Market Reports</i></div>
<span class="chip">${esc(s.topic)}</span>
<h1>${esc(story.headline)}</h1>
<div class="stats">${stats}</div>
</div>
<div class="url">Open the map</div>
</body></html>`;
}

const browser = await chromium.launch({ executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
async function shoot(html, out) {
  await page.setContent(html, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  // Hold any SMIL animation at a fixed moment, so the image is the same every run.
  await page.evaluate(() => document.querySelectorAll("svg").forEach((el) => { el.pauseAnimations?.(); el.setCurrentTime?.(7.4); }));
  const buf = await page.screenshot({ type: "png" });
  await sharp(buf).jpeg({ quality: 86, mozjpeg: true }).toFile(out);
}

const only = process.argv[2];
if (!only || only === "home") {
  await shoot(await homeHtml(), path.join(APP, "opengraph-image.jpg"));
  await shoot(await homeHtml(), path.join(APP, "twitter-image.jpg"));
}
for (const s of SAMPLES) {
  const story = storyById(s.id);
  if (!story || (only && only !== "home" && only !== s.id) || only === "home") continue;
  await shoot(await storyHtml(s, story), path.join(ROOT, "public", "samples", s.id, "og.jpg"));
}
await browser.close();
console.log("done");
