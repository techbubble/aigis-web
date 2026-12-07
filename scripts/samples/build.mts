// Build a bundled gallery sample from the files in public/samples/<id>/:
// every .csv, .xlsx, .pdf, .txt and .md there goes through the same ingest
// pipeline Studio uses (column mapping, extraction, geocoding, insights,
// context proposals, discoveries). The result is written to
// public/samples/<id>/dataset.json with id "sample-<id>".
//
//   node --env-file=.env.gateway --import ./scripts/samples/register.mjs \
//     scripts/samples/build.mts <id> "<Story name>" "<subtitle>" [theme]
import { promises as fs } from "node:fs";
import path from "node:path";

// Never write to Blob from here: the store module checks these at import.
delete process.env.BLOB_READ_WRITE_TOKEN;
delete process.env.BLOB_STORE_ID;

const [id, name, subtitle, theme = "arctic"] = process.argv.slice(2);
if (!id || !name) {
  console.error("usage: build.mts <id> <name> [subtitle] [theme]");
  process.exit(1);
}
const dir = path.join(process.cwd(), "public", "samples", id);
const TYPES: Record<string, string> = {
  ".csv": "text/csv",
  ".xlsx": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  ".pdf": "application/pdf",
  ".txt": "text/plain",
  ".md": "text/markdown",
};
const names = (await fs.readdir(dir)).filter((n) => TYPES[path.extname(n).toLowerCase()]).sort();
if (!names.length) throw new Error(`No source files in ${dir}`);
const files = await Promise.all(
  names.map(async (n) => ({ name: n, bytes: new Uint8Array(await fs.readFile(path.join(dir, n))), mediaType: TYPES[path.extname(n).toLowerCase()] })),
);

const { runIngest } = await import("../../src/lib/ingest/pipeline");
const started = Date.now();
const ds = await runIngest({ id: `sample-${id}`, name, subtitle, files, theme, embed: true }, (p) => {
  if (p.type === "status") console.log(`[${Math.round((Date.now() - started) / 1000)}s] ${p.message}`);
});
for (const k of ["owner", "editors", "savedAt"] as const) delete (ds as Record<string, unknown>)[k];
await fs.writeFile(path.join(dir, "dataset.json"), JSON.stringify(ds));
await fs.rm(path.join(process.cwd(), ".data", "datasets", `sample-${id}.json`), { force: true });
console.log(`wrote ${path.join(dir, "dataset.json")}: ${ds.events.length} events, ${ds.discoveries?.length ?? 0} discoveries, dropped ${JSON.stringify(ds.summary.dropped)}`);
