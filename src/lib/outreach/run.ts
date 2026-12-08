import { randomBytes } from "node:crypto";
import { generateText, Output } from "ai";
import { sql } from "../db";
import { MODELS } from "../ai/models";
import { BriefSchema, briefSystem, type Brief } from "../ai/brief";
import { describeForNarrative } from "../analysis/window";
import { runIngest, type InputFile } from "../ingest/pipeline";
import { newViewId, saveView } from "../views";
import { loadDataset, saveDataset } from "../store";
import { detectInsights, summarize } from "../analysis/insights";
import { saveDocEvents } from "../documents";
import { sendMail } from "../mail";
import { signData } from "../auth";
import type { SharedView } from "../share-types";
import type { Dataset, IngestProgress } from "../types";
import { fetchBytes } from "./scrape";
import type { Doc, Profile } from "./extract";

// One company run through /outreach: what the scan found, then the
// organization, story and shared view built for the people chosen, then
// the emails.
export type Draft = { subject: string; body: string };
export type RunData = {
  profile: Profile;
  market?: string;
  recipients?: string[];
  docs?: Doc[];
  drafts?: Record<string, Draft>;
  skipped?: { email: string; reason: string }[];
  headline?: string;
  gallery?: { id: string; title: string; files: string[] } | null;
};
export type Run = {
  id: string;
  url: string;
  domain: string;
  company: string;
  status: "scanned" | "built" | "sent";
  orgId: string | null;
  storyId: string | null;
  viewId: string | null;
  data: RunData;
  sent: { email: string; sentAt: string }[];
  createdAt: string;
};

const toRun = (r: Record<string, unknown>, sent: { email: string; sentAt: string }[] = []): Run => ({
  id: String(r.id),
  url: String(r.url),
  domain: String(r.domain),
  company: String(r.company),
  status: r.status as Run["status"],
  orgId: (r.org_id as string) ?? null,
  storyId: (r.story_id as string) ?? null,
  viewId: (r.view_id as string) ?? null,
  data: r.data as RunData,
  sent,
  createdAt: new Date(r.created_at as string).toISOString(),
});

export async function createRun(url: string, domain: string, profile: Profile, gallery: RunData["gallery"]): Promise<Run> {
  const id = randomBytes(9).toString("base64url");
  const data: RunData = { profile, market: profile.markets[0]?.name ?? "", gallery };
  const rows = await sql`insert into outreach (id, url, domain, company, data) values (${id}, ${url}, ${domain}, ${profile.company}, ${JSON.stringify(data)}::jsonb) returning *`;
  return toRun(rows[0]);
}

export async function loadRun(id: string): Promise<Run | null> {
  const r = (await sql`select * from outreach where id = ${id}`)[0];
  if (!r) return null;
  const sent = await sql`select email, sent_at from outreach_sent where outreach_id = ${id}`;
  return toRun(r, sent.map((s) => ({ email: s.email as string, sentAt: new Date(s.sent_at as string).toISOString() })));
}

export async function listRuns(): Promise<Run[]> {
  const rows = await sql`select * from outreach order by created_at desc limit 200`;
  const sent = await sql`select email, outreach_id, sent_at from outreach_sent`;
  return rows.map((r) => toRun(r, sent.filter((s) => s.outreach_id === r.id).map((s) => ({ email: s.email as string, sentAt: new Date(s.sent_at as string).toISOString() }))));
}

async function update(run: Run, patch: Partial<Pick<Run, "status" | "orgId" | "storyId" | "viewId" | "company">> & { data?: RunData }) {
  Object.assign(run, patch);
  await sql`update outreach set status = ${run.status}, org_id = ${run.orgId}, story_id = ${run.storyId}, view_id = ${run.viewId}, company = ${run.company}, data = ${JSON.stringify(run.data)}::jsonb, updated_at = now() where id = ${run.id}`;
}

export async function saveDrafts(run: Run, drafts: Record<string, Draft>) {
  await update(run, { data: { ...run.data, drafts: { ...run.data.drafts, ...drafts } } });
}

const TYPES: Record<string, string> = {
  pdf: "application/pdf",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  xls: "application/vnd.ms-excel",
  csv: "text/csv",
};

// A document as an ingest file, if the bytes are what the name says.
async function download(url: string): Promise<InputFile | null> {
  const r = await fetchBytes(url, 25_000_000).catch(() => null);
  if (!r || r.bytes.length < 200) return null;
  const head = new TextDecoder().decode(r.bytes.slice(0, 5));
  const ext = head === "%PDF-" ? "pdf" : head.startsWith("PK") ? "xlsx" : /\.csv(\?|$)/i.test(url) && !/html/.test(r.type) ? "csv" : null;
  if (!ext) return null;
  const base = decodeURIComponent(new URL(r.url).pathname.split("/").pop() ?? "document")
    .replace(/\.[a-z0-9]+$/i, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_|_$/g, "")
    .slice(0, 80);
  return { name: `${base || "document"}.${ext}`, bytes: r.bytes, mediaType: TYPES[ext] };
}

// Inside the middle 96% of events on each axis, padded: one stray geocode
// does not zoom the map out to the whole country.
function bounds(ds: Dataset): [number, number, number, number] {
  const lng = ds.events.map((e) => e.lng).sort((a, b) => a - b);
  const lat = ds.events.map((e) => e.lat).sort((a, b) => a - b);
  const q = (a: number[], p: number) => a[Math.min(a.length - 1, Math.max(0, Math.round(p * (a.length - 1))))];
  const [w, e, s, n] = [q(lng, 0.02), q(lng, 0.98), q(lat, 0.02), q(lat, 0.98)];
  const px = Math.max(0.02, (e - w) * 0.15), py = Math.max(0.02, (n - s) * 0.15);
  return [w - px, s - py, e + px, n + py];
}

function camera(bb: [number, number, number, number]) {
  const span = Math.max(bb[2] - bb[0], (bb[3] - bb[1]) * 1.6);
  return { longitude: (bb[0] + bb[2]) / 2, latitude: (bb[1] + bb[3]) / 2, zoom: Math.max(3, Math.min(13, Math.log2(360 / span) + 0.6)) };
}

// The last three years of the story, or all of it if shorter.
function recentYears(ds: Dataset): [number, number] {
  // Outlooks dated in the future do not set the end of the window.
  const now = Date.now();
  const ts = ds.events.map((e) => e.t);
  const past = ts.filter((t) => t <= now);
  const max = past.length ? Math.max(...past) : Math.max(...ts), min = Math.min(...ts);
  return [Math.max(min, max - 3 * 365.25 * 86_400_000), max];
}

const greeting = (name: string) => (name.trim() ? `Hi ${name.trim().split(/\s+/)[0]},` : "Hello,");
const month = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

export function draftFor(run: Run, email: string, link: string, brief: Brief, window: [number, number]): Draft {
  const person = run.data.profile.people.find((p) => p.email === email);
  const market = run.data.market || run.company;
  const fromSite = (run.data.docs ?? []).some((d) => d.origin === "site");
  return {
    subject: `${market} property losses, mapped`,
    body: `${greeting(person?.name ?? "")}

I built a map of ${market} property losses and claims from ${fromSite ? `${run.company}'s published reports and ` : ""}public catastrophe and claims data. It opens on a briefing of ${month(window[0])} to ${month(window[1])}:

${brief.headline}

${link}

Pan, zoom or move the timeline to brief any county and period. The map is set up in a Telligis workspace for ${run.company}; sign in at https://telligis.com/signin with ${email} to open it there. Loss runs, statements of values or claims files you add are mapped the same way and stay private to your organization.

${process.env.OUTREACH_SENDER_NAME ?? "Nik Kalyani"}
Telligis`,
  };
}

export type BuildInput = { market: string; recipients: string[]; docs: Doc[]; galleryFiles?: { id: string; files: string[] } | null };

export async function build(run: Run, input: BuildInput, by: string, origin: string, emit: (p: IngestProgress) => void): Promise<void> {
  const say = (message: string, pct?: number) => emit({ type: "status", message, pct });
  await update(run, { data: { ...run.data, market: input.market, recipients: input.recipients, docs: input.docs } });

  // The organization, with each recipient invited as an admin: signing in
  // with that address joins it and opens the story.
  if (!run.orgId) {
    const orgId = randomBytes(9).toString("base64url");
    await sql`insert into organizations (id, name, industry) values (${orgId}, ${run.company || run.domain}, ${run.data.profile.industry ?? "Other"})`;
    await update(run, { orgId });
    say(`Created organization ${run.company}`);
  }
  const skipped: { email: string; reason: string }[] = [];
  for (const email of input.recipients) {
    const m = (await sql`select org_id from members where email = ${email}`)[0];
    if (m) {
      if (m.org_id !== run.orgId) skipped.push({ email, reason: "already belongs to another organization" });
      continue;
    }
    const inv = (await sql`select org_id from invitations where email = ${email}`)[0];
    if (inv && inv.org_id !== run.orgId) {
      skipped.push({ email, reason: "has an invitation from another organization" });
      continue;
    }
    await sql`insert into invitations (email, org_id, role, invited_by) values (${email}, ${run.orgId}, 'admin', ${by}) on conflict (email) do nothing`;
  }
  say(`Invited ${input.recipients.length - skipped.length} of ${input.recipients.length} people`);

  // The story: built once; a run that stopped after it resumes at the briefing.
  const existing = run.storyId ? await loadDataset(run.storyId) : null;
  const ds = existing ?? (await buildStory(run, input, skipped, by, origin, say));
  if (!existing) await update(run, { storyId: ds.id });

  // A briefing on the last three years over the whole area.
  say("Writing the briefing");
  const bbox = bounds(ds);
  const win = recentYears(ds);
  const { output: brief } = await generateText({
    model: MODELS.chat,
    system: briefSystem({ name: ds.name, area: false, notes: false, mine: false }),
    prompt: `Area and window data:\n${describeForNarrative(ds.events, win[0], win[1])}`,
    reasoning: "medium",
    output: Output.object({ schema: BriefSchema }),
  });

  const view: SharedView = {
    id: newViewId(),
    datasetId: ds.id,
    createdAt: new Date().toISOString(),
    by: "Telligis",
    camera: camera(bbox),
    bbox,
    window: win,
    period: "year",
    selectedId: null,
    filter: { timeRange: null, categories: null, placeContains: null, eventIds: null },
    caption: null,
    contexts: [],
    brief,
    sources: [],
    notes: [],
  };
  await saveView(view, run.orgId, by);
  const link = `https://telligis.com/s/${view.id}`;
  const drafts: Record<string, Draft> = {};
  for (const email of input.recipients) if (!skipped.some((s) => s.email === email)) drafts[email] = draftFor(run, email, link, brief, win);
  await update(run, { status: "built", viewId: view.id, data: { ...run.data, drafts, skipped, headline: brief.headline } });
  emit({ type: "done", datasetId: ds.id, summary: ds.summary });
}

async function buildStory(run: Run, input: BuildInput, skipped: { email: string }[], by: string, origin: string, say: (m: string, pct?: number) => void): Promise<Dataset> {
  const files: InputFile[] = [];
  for (const d of input.docs) {
    say(`Downloading ${d.title || d.url}`);
    const f = await download(d.url);
    if (f && !files.some((x) => x.name === f.name)) files.push(f);
    else if (!f) say(`Skipped ${d.url}: not a PDF or spreadsheet, or not reachable`);
  }
  if (input.galleryFiles) {
    for (const name of input.galleryFiles.files) {
      const f = await download(`${origin}/samples/${input.galleryFiles.id}/${name}`);
      if (f && !files.some((x) => x.name === f.name)) files.push({ ...f, name });
    }
  }
  if (!files.length) throw new Error("No documents could be downloaded. Choose others or add a gallery report.");

  // The story, owned by the first recipient in their organization.
  const owner = input.recipients.find((e) => !skipped.some((s) => s.email === e)) ?? by;
  const ds = await runIngest({ name: `${input.market} Property Losses`, subtitle: run.company, files, owner, org: run.orgId!, theme: "arctic" }, (p) => {
    if (p.type === "status") say(p.message, p.pct);
  });
  if (!ds.events.length) throw new Error("The documents produced nothing to map.");
  return dropStrays(ds);
}

// A story covers one region. Places geocoded far from where most of the
// events are (the Orange County in another state) are dropped.
async function dropStrays(ds: Dataset): Promise<Dataset> {
  const med = (a: number[]) => a.sort((x, y) => x - y)[Math.floor(a.length / 2)];
  const lat0 = med(ds.events.map((e) => e.lat)), lng0 = med(ds.events.map((e) => e.lng));
  const km = (e: { lat: number; lng: number }) => Math.hypot((e.lat - lat0) * 111, (e.lng - lng0) * 111 * Math.cos((lat0 * Math.PI) / 180));
  const events = ds.events.filter((e) => km(e) <= 600);
  if (events.length === ds.events.length || !events.length) return ds;
  const summary = summarize(events, ds.summary.dropped);
  const kept = new Set(events.map((e) => e.id));
  // The events live in the story's documents.
  for (const src of ds.sources) if (src.docId) await saveDocEvents(src.docId, events.filter((e) => e.sourceFile === src.name));
  const out: Dataset = { ...ds, events, summary, insights: detectInsights({ events, summary }), discoveries: (ds.discoveries ?? []).filter((d) => d.eventIds.every((id) => kept.has(id))) };
  await saveDataset(out);
  return out;
}

export function unsubscribeUrl(email: string): string {
  return `https://telligis.com/api/outreach/unsubscribe?e=${encodeURIComponent(email)}&s=${signData("unsubscribe", email)}`;
}

// Sends one draft. Never to an address that unsubscribed or was already
// emailed. The footer carries the postal address and the unsubscribe link
// commercial email requires.
export async function send(run: Run, email: string, draft: Draft): Promise<string | null> {
  const address = (process.env.OUTREACH_POSTAL_ADDRESS ?? "").trim();
  if (!address) return "Set OUTREACH_POSTAL_ADDRESS (the mailing address printed in every outreach email) first.";
  if ((await sql`select 1 from suppressions where email = ${email}`)[0]) return `${email} unsubscribed.`;
  if ((await sql`select 1 from outreach_sent where email = ${email}`)[0]) return `${email} was already emailed.`;
  const unsub = unsubscribeUrl(email);
  const text = `${draft.body.trim()}\n\n--\nTelligis, ${address}\nTo receive no further email from Telligis: ${unsub}\n`;
  await sendMail(email, draft.subject.trim(), text, {
    replyTo: process.env.OUTREACH_REPLY_TO || undefined,
    headers: { "List-Unsubscribe": `<${unsub}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
  });
  await sql`insert into outreach_sent (email, outreach_id, subject) values (${email}, ${run.id}, ${draft.subject.trim()}) on conflict (email) do nothing`;
  await update(run, { status: "sent", data: { ...run.data, drafts: { ...run.data.drafts, [email]: draft } } });
  return null;
}
