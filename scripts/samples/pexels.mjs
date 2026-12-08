// Fetch a gallery cover from Pexels (free license) for each story.
//   node --env-file=.env.local scripts/samples/pexels.mjs [id ...]
// Needs PEXELS_API_KEY. Writes public/samples/<id>/cover.jpg (1200x675
// crop of a landscape photo) and cover.credit.json for attribution.
import { promises as fs } from "node:fs";
import path from "node:path";

const QUERIES = {
  "us-catastrophes": "lightning storm night sky",
  "florida-hurricanes": "hurricane eye satellite view from space",
  "louisiana-hurricanes": "new orleans jackson square sunset river",
  "houston-flood": "buffalo bayou houston high water skyline daytime",
  "texas-hail": "supercell storm clouds over sunny field",
  "colorado-front-range": "denver civic center park skyline after rain",
  "tornadoes-oklahoma-to-kentucky": "tornado lightning storm over green countryside",
  "california-wildfire": "firefighter dry grass wildfire california hills",
};

const key = process.env.PEXELS_API_KEY;
if (!key) {
  console.error("Set PEXELS_API_KEY (free at https://www.pexels.com/api/)");
  process.exit(1);
}
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(QUERIES);
for (const id of ids) {
  const q = QUERIES[id];
  if (!q) {
    console.error(`no query for ${id}`);
    continue;
  }
  const res = await fetch(`https://api.pexels.com/v1/search?${new URLSearchParams({ query: q, orientation: "landscape", size: "large", per_page: "5" })}`, { headers: { Authorization: key } });
  if (!res.ok) throw new Error(`${id}: Pexels ${res.status}`);
  const { photos } = await res.json();
  const p = photos?.[0];
  if (!p) {
    console.error(`${id}: no result for "${q}"`);
    continue;
  }
  const dir = path.join(process.cwd(), "public", "samples", id);
  const img = await fetch(`${p.src.original}?auto=compress&cs=tinysrgb&fit=crop&w=1200&h=675`);
  await fs.writeFile(path.join(dir, "cover.jpg"), Buffer.from(await img.arrayBuffer()));
  await fs.writeFile(path.join(dir, "cover.credit.json"), JSON.stringify({ photographer: p.photographer, photographerUrl: p.photographer_url, url: p.url, alt: p.alt, query: q }, null, 2));
  console.log(`${id}: ${p.photographer} ${p.url}`);
}
