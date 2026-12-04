// Screenshot a sample's map at a chosen camera for its gallery cover.
//   node scripts/samples/cover.mjs <id> <lng> <lat> <zoom> [baseUrl]
// Writes public/samples/<id>/cover.jpg (1200x675). Needs the dev server.
import { chromium } from "playwright";
import { execFileSync } from "node:child_process";
import path from "node:path";

const [id, lng, lat, zoom, base = "http://localhost:3007"] = process.argv.slice(2);
const out = path.join(process.cwd(), "public", "samples", id, "cover.jpg");
const tmp = out.replace(/\.jpg$/, ".tmp.png");
const browser = await chromium.launch({
  executablePath: "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"],
});
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 2 });
await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [`aigis:view:sample-${id}`, JSON.stringify({ longitude: +lng, latitude: +lat, zoom: +zoom })]);
await page.goto(`${base}/view/sample-${id}`, { waitUntil: "networkidle" });
await page.waitForTimeout(14000);
await page.screenshot({ path: tmp, clip: { x: 20, y: 70, width: 960, height: 540 } });
await browser.close();
execFileSync("sips", ["-Z", "1200", "-s", "format", "jpeg", "-s", "formatOptions", "82", tmp, "--out", out]);
execFileSync("rm", ["-f", tmp]);
console.log("wrote", out);
