import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

// Reads a company website the way a visitor would: the home page and the
// pages it links to that list people, research and contacts, on the same
// host, within robots.txt. Returns each page's text, every email address
// printed on the site and every document (PDF, spreadsheet) it links to.
export type Page = { url: string; title: string; text: string };
export type DocLink = { url: string; label: string; page: string };
export type SiteScan = { origin: string; pages: Page[]; emails: string[]; docs: DocLink[] };

const UA = "TelligisBot/1.0 (+https://telligis.com)";
const MAX_PAGES = 14;
const MAX_BYTES = 2_000_000;
const PRIORITY = /(team|people|our-?people|professionals|brokers|agents|advisors|leadership|staff|directory|about|contact|research|insights|market-?reports?|reports|publications|offices?|locations?)/i;
const DOC = /\.(pdf|xlsx?|csv)(\?|#|$)/i;

// Only public hosts: no localhost, private ranges or bare addresses.
export async function assertPublicUrl(raw: string): Promise<URL> {
  let u: URL;
  try {
    u = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`);
  } catch {
    throw new Error("Not a valid URL");
  }
  if (u.protocol !== "https:" && u.protocol !== "http:") throw new Error("Only http and https URLs");
  if (isIP(u.hostname) || !u.hostname.includes(".") || /(^|\.)localhost$|\.local$|\.internal$/i.test(u.hostname)) throw new Error("Not a public host");
  const addrs = await lookup(u.hostname, { all: true }).catch(() => []);
  if (!addrs.length) throw new Error(`Cannot resolve ${u.hostname}`);
  for (const a of addrs) if (privateAddr(a.address)) throw new Error("Not a public host");
  return u;
}

function privateAddr(ip: string): boolean {
  if (ip.includes(":")) return ip === "::1" || /^f[cd]/i.test(ip) || /^fe80/i.test(ip) || ip.startsWith("::ffff:") && privateAddr(ip.slice(7));
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
}

export async function fetchBytes(url: string, max: number, accept = "*/*"): Promise<{ bytes: Uint8Array; type: string; url: string } | null> {
  await assertPublicUrl(url);
  const res = await fetch(url, { headers: { "user-agent": UA, accept }, redirect: "follow", signal: AbortSignal.timeout(20_000) }).catch(() => null);
  if (!res?.ok || !res.body) return null;
  const len = Number(res.headers.get("content-length") ?? 0);
  if (len > max) return null;
  const reader = res.body.getReader();
  const parts: Uint8Array[] = [];
  let n = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    n += value.length;
    if (n > max) {
      await reader.cancel();
      return null;
    }
    parts.push(value);
  }
  const bytes = new Uint8Array(n);
  let o = 0;
  for (const p of parts) {
    bytes.set(p, o);
    o += p.length;
  }
  return { bytes, type: (res.headers.get("content-type") ?? "").toLowerCase(), url: res.url || url };
}

// The Disallow rules that apply to us (our agent or *), as path prefixes.
async function robots(origin: string): Promise<string[]> {
  const r = await fetchBytes(`${origin}/robots.txt`, 200_000, "text/plain").catch(() => null);
  if (!r) return [];
  const rules: string[] = [];
  let applies = false;
  let inGroup = false;
  for (const raw of new TextDecoder().decode(r.bytes).split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const m = /^([a-z-]+)\s*:\s*(.*)$/i.exec(line);
    if (!m) continue;
    const [k, v] = [m[1].toLowerCase(), m[2].trim()];
    if (k === "user-agent") {
      if (!inGroup) applies = false;
      inGroup = true;
      if (v === "*" || /telligis/i.test(v)) applies = true;
    } else {
      inGroup = false;
      if (k === "disallow" && applies && v) rules.push(v.replace(/\*.*$/, ""));
    }
  }
  return rules;
}

const decode = (s: string) =>
  s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, d) => String.fromCharCode(Number(d)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));

function htmlToText(html: string): string {
  return decode(
    html
      .replace(/<(script|style|noscript|svg|template)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<\/(p|div|li|h[1-6]|tr|section|article|header|footer|br)>/gi, "\n")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<[^>]+>/g, " "),
  )
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n+/g, "\n")
    .trim();
}

const EMAIL = /[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi;
const JUNK_EMAIL = /\.(png|jpe?g|gif|svg|webp)$|^(example|email|name|user)@|@(example|sentry|wixpress|domain)\./i;

export async function scanSite(raw: string): Promise<SiteScan> {
  const start = await assertPublicUrl(raw);
  const origin = start.origin;
  const host = start.hostname.replace(/^www\./, "");
  const disallow = await robots(origin);
  const allowed = (u: URL) => !disallow.some((p) => u.pathname.startsWith(p));

  const seen = new Set<string>();
  const queue: { url: string; score: number }[] = [{ url: start.href, score: 100 }];
  const pages: Page[] = [];
  const emails = new Set<string>();
  const docs = new Map<string, DocLink>();

  while (queue.length && pages.length < MAX_PAGES) {
    queue.sort((a, b) => b.score - a.score);
    const { url } = queue.shift()!;
    const key = url.replace(/#.*$/, "").replace(/\/$/, "");
    if (seen.has(key)) continue;
    seen.add(key);
    const u = new URL(url);
    if (!allowed(u)) continue;
    const r = await fetchBytes(url, MAX_BYTES, "text/html").catch(() => null);
    if (!r || !r.type.includes("html")) continue;
    const html = new TextDecoder().decode(r.bytes);
    const title = decode(/<title[^>]*>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? "").trim();
    const text = htmlToText(html);
    pages.push({ url: r.url, title, text: text.slice(0, 20_000) });

    for (const m of html.matchAll(/mailto:([^"'?>\s]+)/gi)) {
      const e = decodeURIComponent(m[1]).toLowerCase();
      if (!JUNK_EMAIL.test(e)) emails.add(e);
    }
    for (const m of text.matchAll(EMAIL)) {
      const e = m[0].toLowerCase();
      if (!JUNK_EMAIL.test(e)) emails.add(e);
    }

    for (const m of html.matchAll(/<a\b[^>]*href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      let link: URL;
      try {
        link = new URL(decode(m[1]), r.url);
      } catch {
        continue;
      }
      if (link.protocol !== "https:" && link.protocol !== "http:") continue;
      const label = htmlToText(m[2]).slice(0, 200);
      if (DOC.test(link.pathname)) {
        if (!docs.has(link.href)) docs.set(link.href, { url: link.href, label: label || decodeURIComponent(link.pathname.split("/").pop() ?? ""), page: r.url });
        continue;
      }
      if (link.hostname.replace(/^www\./, "") !== host) continue;
      const path = link.pathname + " " + label;
      const score = (PRIORITY.test(path) ? 50 : 0) - link.pathname.split("/").length;
      if (score > 0 || pages.length < 3) queue.push({ url: link.href.replace(/#.*$/, ""), score });
    }
  }
  return { origin, pages, emails: [...emails].slice(0, 500), docs: [...docs.values()].slice(0, 200) };
}
