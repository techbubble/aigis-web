// Applies db/schema.sql to the database in DATABASE_URL. Idempotent.
//   node --env-file=.env.local scripts/db/migrate.mjs
import { neon } from "@neondatabase/serverless";
import { readdir, readFile } from "node:fs/promises";

const url = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL is not set");
const sql = neon(url);
const apply = async (fileUrl) => {
  const text = await readFile(fileUrl, "utf8");
  const statements = text
    .split(/;\s*\n/)
    .map((s) => s.replace(/^\s*--.*$/gm, "").trim())
    .filter(Boolean);
  for (const s of statements) await sql.query(s);
  return statements.length;
};
let applied = await apply(new URL("../../db/schema.sql", import.meta.url));
try {
  const dir = new URL("../../db/migrations/", import.meta.url);
  const files = (await readdir(dir)).filter((f) => f.endsWith(".sql")).sort();
  for (const f of files) applied += await apply(new URL(f, dir));
} catch (err) {
  if (err && typeof err === "object" && "code" in err && err.code !== "ENOENT") throw err;
}
const tables = await sql`select table_name from information_schema.tables where table_schema = 'public' order by 1`;
console.log(`applied ${applied} statements; tables: ${tables.map((t) => t.table_name).join(", ")}`);
