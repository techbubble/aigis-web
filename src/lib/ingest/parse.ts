import Papa from "papaparse";
import type { SourceFile } from "../types";
import { extractDocxText, isDocx } from "./docx";

export type Row = Record<string, string | number | null>;

export type PageText = {
  page: number; // 1-based
  text: string;
  section?: string | null;
  table?: string | null;
  database?: string | null;
  imageOnly?: boolean;
};

export type TextChunk = {
  text: string;
  page: number | null;
  section: string | null;
  table: string | null;
  database: string | null;
};

export type ParsedSource =
  | { kind: "table"; file: SourceFile; headers: string[]; rows: Row[] }
  | { kind: "text"; file: SourceFile; text: string; pages?: PageText[]; pageCount?: number }
  | { kind: "image"; file: SourceFile; data: Uint8Array; mediaType: string };

const TEXT_EXT = new Set(["txt", "md", "markdown", "html", "htm", "rtf", "log"]);
const IMG_EXT = new Set(["png", "jpg", "jpeg", "webp", "gif"]);

export const ACCEPTED_EXTENSIONS = [".pdf", ".docx", ".csv", ".tsv", ".xlsx", ".xls", ".txt", ".md", ".json", ".geojson", ".html", ".png", ".jpg", ".jpeg", ".webp"] as const;

export function extOf(name: string) {
  return name.split(".").pop()?.toLowerCase() ?? "";
}

export async function parseFile(name: string, bytes: Uint8Array, mediaType: string): Promise<ParsedSource> {
  const ext = extOf(name);
  const base: SourceFile = { name, kind: "text", bytes: bytes.byteLength, mimeType: mediaType || undefined };

  if (ext === "csv" || ext === "tsv") {
    const text = new TextDecoder().decode(bytes);
    const parsed = Papa.parse<Row>(text, { header: true, skipEmptyLines: true, dynamicTyping: false });
    const headers = parsed.meta.fields ?? [];
    return { kind: "table", file: { ...base, kind: "table", rows: parsed.data.length }, headers, rows: parsed.data };
  }

  if (ext === "xlsx" || ext === "xls") {
    const XLSX = await import("xlsx");
    const wb = XLSX.read(bytes, { type: "array", cellDates: true });
    const rows: Row[] = [];
    let headers: string[] = [];
    for (const sheetName of wb.SheetNames) {
      const ws = wb.Sheets[sheetName];
      const json = XLSX.utils.sheet_to_json<Row>(ws, { defval: null, raw: false });
      if (json.length && !headers.length) headers = Object.keys(json[0]);
      for (const r of json) rows.push({ __sheet: sheetName, ...r });
    }
    if (headers.length && !headers.includes("__sheet")) headers = ["__sheet", ...headers];
    return { kind: "table", file: { ...base, kind: "table", rows: rows.length }, headers, rows };
  }

  if (ext === "json" || ext === "geojson") {
    const text = new TextDecoder().decode(bytes);
    try {
      const j = JSON.parse(text);
      const arr = Array.isArray(j) ? j : Array.isArray(j?.features) ? j.features : Array.isArray(j?.data) ? j.data : null;
      if (arr && arr.length && typeof arr[0] === "object") {
        const rows: Row[] = arr.map((o: Record<string, unknown>) => flatten(o));
        const headers = Array.from(new Set<string>(rows.flatMap((r) => Object.keys(r))));
        return { kind: "table", file: { ...base, kind: "table", rows: rows.length }, headers, rows };
      }
    } catch {
      /* fall through to text */
    }
    return { kind: "text", file: { ...base, kind: "json" }, text };
  }

  if (ext === "pdf" || mediaType === "application/pdf") {
    const pages = await parsePdfPages(bytes);
    const text = pages.map((p) => p.text).join("\n\n");
    return { kind: "text", file: { ...base, kind: "pdf", pageCount: pages.length, mimeType: "application/pdf" }, text, pages, pageCount: pages.length };
  }

  if (ext === "docx" || isDocx(name, mediaType, bytes)) {
    const text = extractDocxText(bytes);
    const pages = pagesFromDocx(text);
    return {
      kind: "text",
      file: { ...base, kind: "docx", pageCount: pages.length, mimeType: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" },
      text,
      pages,
      pageCount: pages.length,
    };
  }

  if (IMG_EXT.has(ext) || mediaType.startsWith("image/")) {
    return { kind: "image", file: { ...base, kind: "image" }, data: bytes, mediaType: mediaType || `image/${ext}` };
  }

  if (TEXT_EXT.has(ext) || mediaType.startsWith("text/") || !ext) {
    const text = new TextDecoder().decode(bytes);
    return { kind: "text", file: base, text: ext === "html" || ext === "htm" ? stripHtml(text) : text };
  }

  // Unknown: try as text.
  return { kind: "text", file: base, text: new TextDecoder().decode(bytes) };
}

export async function parsePdfPages(bytes: Uint8Array): Promise<PageText[]> {
  const { extractText } = await import("unpdf");
  const { text, totalPages } = await extractText(bytes, { mergePages: false });
  const raw = Array.isArray(text) ? text : [String(text ?? "")];
  const n = Math.max(totalPages || 0, raw.length);
  const pages: PageText[] = [];
  let carriedSection: string | null = null;
  let carriedTable: string | null = null;
  for (let i = 0; i < n; i++) {
    const body = (raw[i] ?? "").replace(/\r/g, "");
    const section: string | null = detectSection(body) ?? carriedSection;
    const table: string | null = detectTable(body) ?? carriedTable;
    if (section) carriedSection = section;
    if (detectTable(body)) carriedTable = table;
    const imageOnly = body.replace(/\s+/g, "").length < 40;
    pages.push({ page: i + 1, text: body, section, table, imageOnly });
  }
  return pages;
}

export function pagesFromDocx(text: string): PageText[] {
  // Word page breaks are form feeds when present; otherwise treat ~3,000
  // characters as a page so citations still have a stable 1-based index.
  const parts = text.includes("\f") ? text.split("\f") : splitApproxPages(text, 3000);
  let carriedSection: string | null = null;
  let carriedTable: string | null = null;
  return parts.map((body, i) => {
    const section = detectSection(body) ?? carriedSection;
    const table = detectTable(body) ?? carriedTable;
    if (section) carriedSection = section;
    if (table) carriedTable = table;
    return { page: i + 1, text: body, section, table, imageOnly: false };
  });
}

function splitApproxPages(text: string, size: number): string[] {
  if (text.length <= size) return [text];
  const out: string[] = [];
  let i = 0;
  while (i < text.length) {
    let end = Math.min(text.length, i + size);
    if (end < text.length) {
      const cut = text.lastIndexOf("\n", end);
      if (cut > i + size * 0.5) end = cut;
    }
    out.push(text.slice(i, end));
    i = end;
  }
  return out;
}

export function detectSection(text: string): string | null {
  const lines = text.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, 12);
  for (const line of lines) {
    if (line.length < 4 || line.length > 80) continue;
    if (/^(table|figure)\s+\d+/i.test(line)) continue;
    if (/^[A-Z0-9][A-Z0-9 ,/&()'./-]{3,}$/.test(line) && /[A-Z]{3,}/.test(line)) return line;
    if (/^\d+(\.\d+)*\s+[A-Z]/.test(line)) return line;
    if (/^(section|appendix|chapter)\b/i.test(line)) return line;
  }
  return null;
}

export function detectTable(text: string): string | null {
  const m = /\b((?:Table|TABLE)\s+[A-Z0-9][A-Z0-9.-]*)\b/.exec(text);
  if (m) return m[1];
  const lines = text.split("\n").filter((l) => (l.match(/\t| {2,}/g) ?? []).length >= 2);
  return lines.length >= 3 ? "table" : null;
}

function flatten(o: Record<string, unknown>, prefix = "", out: Row = {}): Row {
  for (const [k, v] of Object.entries(o)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === "object" && !Array.isArray(v)) flatten(v as Record<string, unknown>, key, out);
    else if (Array.isArray(v)) {
      // GeoJSON coordinates [lng, lat]
      if (key.endsWith("geometry.coordinates") && typeof v[0] === "number") {
        out["lng"] = v[0] as number;
        out["lat"] = v[1] as number;
      } else out[key] = JSON.stringify(v);
    } else out[key] = v as string | number | null;
  }
  return out;
}

function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();
}

// Split long text on paragraph boundaries into ~maxChars chunks with overlap.
// Smaller chunks run four at a time and each finishes in well under a
// minute, so progress shows early instead of one long silent call.
export function chunkText(text: string, maxChars = 3000, overlap = 300): string[] {
  const clean = text.replace(/\r/g, "").replace(/[ \t]+\n/g, "\n").trim();
  if (clean.length <= maxChars) return clean ? [clean] : [];
  const paras = clean.split(/\n{2,}/);
  const chunks: string[] = [];
  let cur = "";
  for (const p of paras) {
    if ((cur + "\n\n" + p).length > maxChars && cur) {
      chunks.push(cur);
      cur = cur.slice(-overlap) + "\n\n" + p;
    } else cur = cur ? cur + "\n\n" + p : p;
    while (cur.length > maxChars) {
      chunks.push(cur.slice(0, maxChars));
      cur = cur.slice(maxChars - overlap);
    }
  }
  if (cur.trim()) chunks.push(cur);
  return chunks;
}

// Page-aware chunks: a fact never loses the 1-based page, section header or
// table it was read from. Long pages split internally; short pages stay whole
// so a citation still points at one page.
export function chunkPages(pages: PageText[], maxChars = 3000): TextChunk[] {
  const chunks: TextChunk[] = [];
  for (const p of pages) {
    const header = citationHeader(p);
    const body = p.text.trim();
    if (!body && !p.imageOnly) continue;
    if (p.imageOnly) {
      chunks.push({ text: `${header}\n[image-only page ${p.page}]`, page: p.page, section: p.section ?? null, table: p.table ?? null, database: p.database ?? null });
      continue;
    }
    if ((header + "\n" + body).length <= maxChars) {
      chunks.push({ text: `${header}\n${body}`, page: p.page, section: p.section ?? null, table: p.table ?? null, database: p.database ?? null });
      continue;
    }
    for (const part of chunkText(body, Math.max(500, maxChars - header.length - 1))) {
      chunks.push({ text: `${header}\n${part}`, page: p.page, section: p.section ?? detectSection(part), table: p.table ?? detectTable(part), database: p.database ?? null });
    }
  }
  return chunks;
}

export function citationHeader(p: Pick<PageText, "page" | "section" | "table" | "database">): string {
  const bits = [`page ${p.page}`];
  if (p.section) bits.push(`section: ${p.section}`);
  if (p.table) bits.push(`table: ${p.table}`);
  if (p.database) bits.push(`database: ${p.database}`);
  return `[${bits.join(" | ")}]`;
}

// Minimal multi-page PDF for tests: one Helvetica line of text per page.
export function buildTestPdf(pageTexts: string[]): Uint8Array {
  const objs: string[] = [];
  const kids: string[] = [];
  const fontId = 3;
  let nextId = 4;
  for (let i = 0; i < pageTexts.length; i++) {
    const pageId = nextId++;
    const contentId = nextId++;
    kids.push(`${pageId} 0 R`);
    const lines = pageTexts[i].split("\n").slice(0, 40);
    const ops = lines
      .map((line, li) => {
        const safe = line.replace(/\\/g, "\\\\").replace(/\(/g, "\\(").replace(/\)/g, "\\)");
        return `BT /F1 11 Tf 72 ${720 - li * 14} Td (${safe}) Tj ET`;
      })
      .join("\n");
    objs[pageId] = `${pageId} 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${contentId} 0 R /Resources << /Font << /F1 ${fontId} 0 R >> >> >> endobj\n`;
    objs[contentId] = `${contentId} 0 obj << /Length ${ops.length} >> stream\n${ops}\nendstream endobj\n`;
  }
  const lastId = nextId - 1;
  objs[1] = `1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n`;
  objs[2] = `2 0 obj << /Type /Pages /Kids [${kids.join(" ")}] /Count ${pageTexts.length} >> endobj\n`;
  objs[fontId] = `${fontId} 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n`;
  let body = "%PDF-1.4\n";
  const offsets = [0];
  for (let i = 1; i <= lastId; i++) {
    offsets[i] = body.length;
    body += objs[i] ?? `${i} 0 obj << >> endobj\n`;
  }
  const xref = body.length;
  body += `xref\n0 ${lastId + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= lastId; i++) body += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  body += `trailer << /Size ${lastId + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`;
  return new TextEncoder().encode(body);
}
