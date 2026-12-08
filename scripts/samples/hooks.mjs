// Resolve the app's "@/..." alias and extensionless TypeScript imports so
// library code under src/ can run directly in Node (type stripping).
import { existsSync, statSync } from "node:fs";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../src");
const EXTS = [".ts", ".tsx", "/index.ts"];

function withExt(file) {
  if (existsSync(file) && statSync(file).isFile()) return file;
  for (const e of EXTS) if (existsSync(file + e)) return file + e;
  return null;
}

export async function resolve(spec, ctx, next) {
  // Next's entry points (next/headers, next/server) are CommonJS files
  // without an exports map; Node needs the extension.
  if (/^next\/[a-z-]+$/.test(spec)) return next(`${spec}.js`, ctx);
  if (spec.startsWith("@/")) {
    const f = withExt(path.join(SRC, spec.slice(2)));
    if (f) return next(pathToFileURL(f).href, ctx);
  }
  if ((spec.startsWith("./") || spec.startsWith("../")) && ctx.parentURL?.startsWith("file:") && !path.extname(spec)) {
    const f = withExt(path.resolve(path.dirname(fileURLToPath(ctx.parentURL)), spec));
    if (f) return next(pathToFileURL(f).href, ctx);
  }
  return next(spec, ctx);
}
