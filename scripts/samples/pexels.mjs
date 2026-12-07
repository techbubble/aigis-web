// Fetch a gallery cover from Pexels (free license) for each story.
//   node --env-file=.env.local scripts/samples/pexels.mjs [id ...]
// Needs PEXELS_API_KEY. Writes public/samples/<id>/cover.jpg (1200x675
// crop of a landscape photo) and cover.credit.json for attribution.
import { promises as fs } from "node:fs";
import path from "node:path";

const QUERIES = {
  "santa-clara-county": "apple park cupertino aerial",
  "san-mateo-county": "modern office building greenery blue sky",
  "office-vacancy-metros": "new york skyscrapers sunny day",
  "industrial-metros": "trucks parked in row aerial",
  "bank-cre-exposure": "bank facade columns",
  "shopping-center-metros": "sunny shopping plaza palm trees",
  "maricopa-county": "phoenix arizona valley aerial blue sky",
  "los-angeles-county": "downtown los angeles skyline sunny freeway",
  "loudoun-county": "data center server aisle bright",
  "dallas-county": "dallas skyline blue sky daytime",
  "san-francisco-county": "salesforce tower san francisco skyline palm trees blue sky",
  "alameda-county": "port of oakland cranes container ship blue sky",
  "manhattan": "lower manhattan skyscrapers blue sky city hall park",
  "middlesex-county": "mit great dome cambridge massachusetts sunny",
  "king-county": "seattle skyline space needle mount rainier sunny",
  "orange-county": "irvine california office buildings palm trees blue sky",
  "travis-county": "austin texas skyline lady bird lake sunny",
  "miami-dade-county": "downtown miami skyline biscayne bay blue sky",
  "san-diego-county": "downtown san diego aerial petco park sunrise",
  "cook-county": "chicago river downtown skyscrapers blue sky",
  "harris-county": "houston downtown skyline blue sky daytime",
  "fulton-county": "atlanta skyline bank of america plaza blue sky",
  "washington-dc": "us capitol dome blue sky sunny",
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
