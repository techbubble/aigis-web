import { promises as fs } from "node:fs";
import path from "node:path";
import { nanoid } from "nanoid";
import { createHmac, timingSafeEqual } from "node:crypto";
import type { DatasetSummary, IngestJobStatus, IngestJobView, IngestProgress, Visibility } from "../types";
import { sql } from "../db";
import { loadDataset } from "../store";
import { readOriginal, saveOriginal } from "../media";
import { parseFile, type ParsedSource, type TextChunk } from "./parse";
import { citeOf, classifySourcePages, extractChunk, finalizeIngest, sourceChunks, type IngestDraft } from "./pipeline";
import { inferTableMapping } from "./extract";
import { detectVendor } from "./classify";
import { mapLimit } from "../geo/geocode";
import type { SourceFile } from "../types";
import type { DocPage } from "../documents";
import { runIngest, type InputFile } from "./pipeline";
import type { PhotoMeta } from "./photos";

const useBlob = !!process.env.BLOB_READ_WRITE_TOKEN || (!!process.env.BLOB_STORE_ID && !!process.env.VERCEL);
const DIR = path.join(process.cwd(), ".data", "jobs");
const PREFIX = "aigis/jobs";

export type JobFile = { name: string; mediaType: string; storageKey: string; bytes: number; meta?: PhotoMeta };

export type IngestJobRecord = {
  id: string;
  orgId: string | null;
  createdBy: string;
  status: IngestJobStatus;
  pct: number;
  message: string;
  datasetId: string | null;
  storyId: string | null;
  error: string | null;
  summary?: DatasetSummary;
  createdAt: string;
  updatedAt: string;
  leaseUntil: number;
  slice: number;
  opts: {
    name: string;
    subtitle?: string;
    docDate?: string;
    theme?: string;
    owner?: string;
    org?: string;
    intoId?: string;
    visibility?: Visibility;
    uploader?: string;
  };
  files: JobFile[];
  log: string[];
  cursor: number;
  phase: "parse" | "extract" | "finalize";
};

type WorkChunk = TextChunk & { fileName: string; kind: SourceFile["kind"] };

type JobWork = {
  sources: SourceFile[];
  chunks: WorkChunk[];
  drafts: IngestDraft[];
  pagesByFile: Record<string, DocPage[]>;
  parsedTables: { file: SourceFile; headers: string[]; rows: Record<string, string | number | null>[] }[];
};

export type CreateJobInput = {
  name: string;
  subtitle?: string;
  files: InputFile[];
  docDate?: string;
  theme?: string;
  owner?: string;
  org?: string;
  intoId?: string;
  visibility?: Visibility;
  uploader?: string;
};

async function writeJob(job: IngestJobRecord) {
  job.updatedAt = new Date().toISOString();
  const body = JSON.stringify(job);
  if (useBlob) {
    const { put } = await import("@vercel/blob");
    await put(`${PREFIX}/${job.id}.json`, body, { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true }).catch(async () => {
      await put(`${PREFIX}/${job.id}.json`, body, { access: "public", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
    });
  } else {
    await fs.mkdir(DIR, { recursive: true });
    await fs.writeFile(path.join(DIR, `${job.id}.json`), body);
  }
  try {
    await sql`insert into ingest_jobs (id, org_id, created_by, story_id, status, pct, message, dataset_id, error, updated_at)
      values (${job.id}, ${job.orgId}, ${job.createdBy}, ${job.storyId}, ${job.status}, ${job.pct}, ${job.message}, ${job.datasetId}, ${job.error}, now())
      on conflict (id) do update set status = excluded.status, pct = excluded.pct, message = excluded.message, dataset_id = excluded.dataset_id, story_id = excluded.story_id, error = excluded.error, updated_at = now()`;
  } catch {
    /* schema not migrated yet: blob / filesystem is enough to poll */
  }
}

export async function loadJob(id: string): Promise<IngestJobRecord | null> {
  if (!/^[a-zA-Z0-9_-]+$/.test(id)) return null;
  try {
    if (useBlob) {
      const { get, head } = await import("@vercel/blob");
      const priv = await get(`${PREFIX}/${id}.json`, { access: "private" }).catch(() => null);
      if (priv?.statusCode === 200 && priv.stream) return JSON.parse(await new Response(priv.stream).text()) as IngestJobRecord;
      const info = await head(`${PREFIX}/${id}.json`);
      const res = await fetch(info.url, { cache: "no-store" });
      return res.ok ? ((await res.json()) as IngestJobRecord) : null;
    }
    return JSON.parse(await fs.readFile(path.join(DIR, `${id}.json`), "utf8")) as IngestJobRecord;
  } catch {
    return null;
  }
}

export function jobView(job: IngestJobRecord): IngestJobView {
  return {
    id: job.id,
    status: job.status,
    pct: job.pct,
    message: job.message,
    datasetId: job.datasetId,
    storyId: job.storyId,
    error: job.error,
    summary: job.summary,
    createdAt: job.createdAt,
    updatedAt: job.updatedAt,
  };
}

export async function createIngestJob(input: CreateJobInput): Promise<IngestJobRecord> {
  const id = nanoid(12);
  const files: JobFile[] = [];
  for (const f of input.files) {
    const key = await saveOriginal(`jobs/${id}/${safeName(f.name)}`, f.bytes, f.mediaType || "application/octet-stream");
    files.push({ name: f.name, mediaType: f.mediaType, storageKey: key, bytes: f.bytes.byteLength, meta: f.meta });
  }
  const now = new Date().toISOString();
  const job: IngestJobRecord = {
    id,
    orgId: input.org ?? null,
    createdBy: input.uploader ?? input.owner ?? "",
    status: "queued",
    pct: 1,
    message: "Queued",
    datasetId: input.intoId ?? null,
    storyId: input.intoId ?? null,
    error: null,
    createdAt: now,
    updatedAt: now,
    leaseUntil: 0,
    slice: 0,
    opts: {
      name: input.name,
      subtitle: input.subtitle,
      docDate: input.docDate,
      theme: input.theme,
      owner: input.owner,
      org: input.org,
      intoId: input.intoId,
      visibility: input.visibility,
      uploader: input.uploader,
    },
    files,
    log: ["Queued"],
    cursor: 0,
    phase: "parse",
  };
  await writeJob(job);
  return job;
}

async function loadJobFiles(job: IngestJobRecord): Promise<InputFile[]> {
  const out: InputFile[] = [];
  for (const f of job.files) {
    const got = await readOriginal(f.storageKey);
    if (!got) throw new Error(`Missing upload ${f.name}`);
    out.push({ name: f.name, bytes: new Uint8Array(got.bytes), mediaType: f.mediaType, meta: f.meta });
  }
  return out;
}

// Drive a job forward. Each call holds a short lease so two pollers do not
// run the same packet twice. A slice is bounded by budgetMs so the request
// stays inside the serverless limit; the next poll continues.
export async function advanceIngestJob(id: string, emit?: (p: IngestProgress) => void, budgetMs = 240_000): Promise<IngestJobRecord> {
  const job = await loadJob(id);
  if (!job) throw new Error("Job not found");
  if (job.status === "done" || job.status === "error") return job;
  const now = Date.now();
  if (job.leaseUntil > now && job.status === "running") return job;
  job.status = "running";
  job.leaseUntil = now + Math.min(budgetMs + 15_000, 290_000);
  job.message = job.message || "Running";
  await writeJob(job);

  const started = Date.now();
  const push = (p: IngestProgress) => {
    emit?.(p);
    if (p.type === "status") {
      job.message = p.message;
      if (p.pct != null) job.pct = p.pct;
      job.log = [...job.log.slice(-200), p.message];
    } else if (p.type === "events") {
      job.message = `${p.count} events extracted`;
    } else if (p.type === "error") {
      job.status = "error";
      job.error = p.message;
    }
  };

  try {
    const files = await loadJobFiles(job);
    const needsFullRun = files.some((f) => /\.(csv|tsv|xlsx|xls|json|geojson|png|jpe?g|webp|gif)$/i.test(f.name) || f.mediaType.startsWith("image/") || f.mediaType.includes("spreadsheet") || f.mediaType.includes("csv"));
    if (needsFullRun) {
      const into = job.opts.intoId ? ((await loadDataset(job.opts.intoId)) ?? undefined) : undefined;
      const ds = await runIngest({ id: job.opts.intoId ?? undefined, name: job.opts.name, subtitle: job.opts.subtitle, files, docDate: job.opts.docDate, theme: job.opts.theme, owner: job.opts.owner, org: job.opts.org, into, visibility: job.opts.visibility, uploader: job.opts.uploader }, push);
      job.status = "done";
      job.pct = 100;
      job.datasetId = ds.id;
      job.storyId = ds.id;
      job.summary = ds.summary;
      job.message = `Done: ${ds.summary.count} events`;
      job.leaseUntil = 0;
      await writeJob(job);
      emit?.({ type: "done", datasetId: ds.id, summary: ds.summary });
      return job;
    }
    const work = (await loadWork(job.id)) ?? (await parseWork(job, files, push));
    await saveWork(job.id, work);

    if (job.phase !== "finalize") {
      job.phase = "extract";
      const deadline = started + budgetMs;
      while (job.cursor < work.chunks.length && Date.now() < deadline) {
        const batch = work.chunks.slice(job.cursor, job.cursor + 4);
        await mapLimit(batch, 4, async (chunk, i) => {
          try {
            const original = files.find((f) => f.name === chunk.fileName);
            const r = await extractChunk(chunk, { fileName: chunk.fileName, docDate: job.opts.docDate, pdfBytes: original?.bytes, kind: chunk.kind });
            for (const e of r.events) work.drafts.push({ e, sourceFile: chunk.fileName, cite: citeOf(chunk, e) });
            push({ type: "status", message: `${chunk.fileName} chunk ${job.cursor + i + 1}/${work.chunks.length}: ${r.events.length} events`, pct: 10 + Math.round(((job.cursor + i + 1) / Math.max(1, work.chunks.length)) * 55) });
          } catch (err) {
            push({ type: "status", message: `${chunk.fileName} chunk ${job.cursor + i + 1}: extraction failed: ${(err as Error).message}` });
          }
        });
        job.cursor += batch.length;
        push({ type: "events", count: work.drafts.length });
        await saveWork(job.id, work);
        await writeJob(job);
      }
    }

    if (job.cursor < work.chunks.length) {
      job.status = "queued";
      job.leaseUntil = 0;
      job.message = `Extracted ${job.cursor}/${work.chunks.length} chunks; poll to continue`;
      job.pct = 10 + Math.round((job.cursor / Math.max(1, work.chunks.length)) * 55);
      job.slice += 1;
      await writeJob(job);
      emit?.({ type: "job", jobId: job.id, status: job.status, pct: job.pct });
      return job;
    }

    job.phase = "finalize";
    await writeJob(job);
    const into = job.opts.intoId ? ((await loadDataset(job.opts.intoId)) ?? undefined) : undefined;
    const originals = new Map(files.map((f) => [f.name, f]));
    const pagesByFile = new Map(Object.entries(work.pagesByFile));
    const ds = await finalizeIngest(
      {
        id: job.opts.intoId ?? nanoid(10),
        opts: { ...job.opts, into },
        sources: work.sources,
        drafts: work.drafts,
        dropped: { noTime: 0, noLocation: 0, lowConfidence: 0 },
        droppedBy: {},
        originals,
        pagesByFile,
      },
      push,
    );
    job.status = "done";
    job.pct = 100;
    job.datasetId = ds.id;
    job.storyId = ds.id;
    job.summary = ds.summary;
    job.message = `Done: ${ds.summary.count} events`;
    job.leaseUntil = 0;
    job.slice += 1;
    await writeJob(job);
    emit?.({ type: "done", datasetId: ds.id, summary: ds.summary });
    return job;
  } catch (err) {
    job.status = "error";
    job.error = (err as Error).message ?? String(err);
    job.message = job.error;
    job.leaseUntil = 0;
    await writeJob(job);
    emit?.({ type: "error", message: job.error });
    return job;
  }
}

async function parseWork(job: IngestJobRecord, files: InputFile[], emit: (p: IngestProgress) => void): Promise<JobWork> {
  emit({ type: "status", message: `Parsing ${files.length} file(s)`, pct: 2 });
  const sources: SourceFile[] = [];
  const chunks: WorkChunk[] = [];
  const pagesByFile: Record<string, DocPage[]> = {};
  const parsedTables: JobWork["parsedTables"] = [];
  const drafts: IngestDraft[] = [];
  for (const f of files) {
    let src: ParsedSource;
    try {
      src = await parseFile(f.name, f.bytes, f.mediaType);
    } catch (err) {
      emit({ type: "status", message: `Could not parse ${f.name}: ${(err as Error).message}` });
      continue;
    }
    if (src.kind === "table") {
      parsedTables.push({ file: src.file, headers: src.headers, rows: src.rows });
      sources.push({ ...src.file, vendor: detectVendor(src.file.name, src.headers.join(" ")) });
      // Tables still go through the full pipeline on finalize via a text fallback
      // if mapping fails; map now so drafts exist before chunk extraction.
      try {
        const mapping = await inferTableMapping(src.file.name, src.headers, src.rows);
        if (mapping.isGeospatial) {
          emit({ type: "status", message: `${src.file.name}: ${src.rows.length} rows mapped` });
        } else {
          const asText = src.rows.map((r) => src.headers.map((h) => `${h}: ${r[h]}`).join("; ")).join("\n");
          for (const c of sourceChunks({ kind: "text", file: { ...src.file, kind: "text" }, text: asText })) chunks.push({ ...c, fileName: src.file.name, kind: "text" });
        }
      } catch (err) {
        emit({ type: "status", message: `${src.file.name}: table mapping failed: ${(err as Error).message}` });
      }
    } else if (src.kind === "image") {
      sources.push(src.file);
      chunks.push({ text: `[image ${src.file.name}]`, page: 1, section: null, table: null, database: null, fileName: src.file.name, kind: src.file.kind });
    } else {
      const classified = classifySourcePages(src);
      if (classified) pagesByFile[src.file.name] = classified;
      const fileChunks = sourceChunks(src, classified);
      sources.push({ ...src.file, chunks: fileChunks.length, pageCount: src.pageCount ?? classified?.length, vendor: detectVendor(src.file.name, src.text) });
      for (const c of fileChunks) chunks.push({ ...c, fileName: src.file.name, kind: src.file.kind });
    }
    emit({ type: "source", source: sources[sources.length - 1] });
  }
  job.phase = "extract";
  job.cursor = 0;
  return { sources, chunks, drafts, pagesByFile, parsedTables };
}

async function workPath(id: string) {
  return `${PREFIX}/${id}.work.json`;
}

async function saveWork(id: string, work: JobWork) {
  const body = JSON.stringify(work);
  if (useBlob) {
    const { put } = await import("@vercel/blob");
    await put(await workPath(id), body, { access: "private", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true }).catch(async () => {
      await put(await workPath(id), body, { access: "public", contentType: "application/json", addRandomSuffix: false, allowOverwrite: true });
    });
    return;
  }
  await fs.mkdir(DIR, { recursive: true });
  await fs.writeFile(path.join(DIR, `${id}.work.json`), body);
}

async function loadWork(id: string): Promise<JobWork | null> {
  try {
    if (useBlob) {
      const { get, head } = await import("@vercel/blob");
      const priv = await get(await workPath(id), { access: "private" }).catch(() => null);
      if (priv?.statusCode === 200 && priv.stream) return JSON.parse(await new Response(priv.stream).text()) as JobWork;
      const info = await head(await workPath(id));
      const res = await fetch(info.url, { cache: "no-store" });
      return res.ok ? ((await res.json()) as JobWork) : null;
    }
    return JSON.parse(await fs.readFile(path.join(DIR, `${id}.work.json`), "utf8")) as JobWork;
  } catch {
    return null;
  }
}

export function shouldQueue(files: { name: string; bytes: Uint8Array }[]): boolean {
  const bytes = files.reduce((n, f) => n + f.bytes.byteLength, 0);
  if (bytes >= 4_000_000) return true;
  if (files.some((f) => /\.pdf$/i.test(f.name) && f.bytes.byteLength >= 1_500_000)) return true;
  if (files.some((f) => /\.(pdf|docx)$/i.test(f.name)) && files.length >= 4) return true;
  return false;
}

export async function estimatePdfPages(files: InputFile[]): Promise<number> {
  let pages = 0;
  for (const f of files) {
    if (!/\.pdf$/i.test(f.name) && f.mediaType !== "application/pdf") continue;
    try {
      const { getDocumentProxy } = await import("unpdf");
      const pdf = await getDocumentProxy(f.bytes);
      pages += pdf.numPages;
    } catch {
      pages += Math.ceil(f.bytes.byteLength / 3000);
    }
  }
  return pages;
}

function safeName(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]+/g, "_").slice(0, 80) || "file";
}

function secret() {
  return process.env.AUTH_SECRET || process.env.SMTP_PASSWORD || process.env.SMTP_PASS || "dev-ingest-job";
}

export function jobToken(id: string): string {
  return createHmac("sha256", secret()).update(`ingest-job|${id}`).digest("base64url");
}

export function checkJobToken(id: string, token: string | null): boolean {
  if (!token) return false;
  const want = jobToken(id);
  try {
    return want.length === token.length && timingSafeEqual(Buffer.from(want), Buffer.from(token));
  } catch {
    return false;
  }
}

export async function continueJobRequest(id: string, origin: string) {
  const token = jobToken(id);
  await fetch(`${origin}/api/ingest/jobs/${id}/continue`, {
    method: "POST",
    headers: { "x-ingest-job-token": token },
  }).catch(() => null);
}
