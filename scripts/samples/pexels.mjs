// Fetch a gallery cover from Pexels (free license) for each story.
//   node --env-file=.env.local scripts/samples/pexels.mjs [id ...]
// Needs PEXELS_API_KEY. Writes public/samples/<id>/cover.jpg (1200x675
// crop of a landscape photo) and cover.credit.json for attribution.
import { promises as fs } from "node:fs";
import path from "node:path";

const QUERIES = {
  "housing-markets": "suburban houses aerial",
  "rents-vs-prices": "apartment building windows",
  "new-supply": "house construction framing",
  "mortgage-stress": "for sale sign house",
  "insurance-retreat": "hurricane damaged house",
  migration: "moving boxes truck",
  "data-centers-grid": "data center server racks",
  "interconnection-queue": "electrical substation",
  "electricity-prices": "power lines sunset",
  "solar-battery": "solar farm aerial",
  "ev-charging": "electric car charging station",
  "business-formation": "small business owner shop",
  "factory-boom": "factory construction steel",
  "border-freight": "freight trucks highway",
  "tariffs-imports": "shipping containers stacked",
  "port-volumes": "container ship port cranes",
  "ai-adoption": "office team laptop",
  "state-ai-laws": "state capitol building",
  "federal-ai-money": "washington dc capitol",
  "ai-talent": "university students computer lab",
  "chip-export-controls": "semiconductor wafer",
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
