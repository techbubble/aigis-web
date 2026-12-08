"use client";

import { useState } from "react";
import type { Draft, Run } from "@/lib/outreach/run";

const field = "rounded-xl border border-line bg-ink px-3 py-2 text-sm text-fog outline-none focus:border-glow";
const btn = "rounded-full bg-fog px-5 py-2.5 text-sm font-semibold text-ink disabled:opacity-40";
const label = "text-xs font-medium uppercase tracking-[0.16em] text-dim";

export function Outreach({ initial, postal }: { initial: Run[]; postal: boolean }) {
  const [runs, setRuns] = useState(initial);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [run, setRun] = useState<Run | null>(null);
  const [blocked, setBlocked] = useState<Record<string, string>>({});
  const [pages, setPages] = useState<string[]>([]);
  const [market, setMarket] = useState("");
  const [people, setPeople] = useState<Set<string>>(new Set());
  const [docs, setDocs] = useState<Set<string>>(new Set());
  const [gallery, setGallery] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const [drafts, setDrafts] = useState<Record<string, Draft>>({});
  const [sent, setSent] = useState<Record<string, string>>({});
  const [sendErr, setSendErr] = useState<Record<string, string>>({});

  const open = (r: Run, extra?: { blocked?: Record<string, string>; pages?: string[] }) => {
    setRun(r);
    setErr(null);
    setLog([]);
    setBlocked(extra?.blocked ?? {});
    setPages(extra?.pages ?? []);
    setMarket(r.data.market ?? "");
    const named = r.data.profile.people.filter((p) => p.name && !(extra?.blocked ?? {})[p.email]);
    setPeople(new Set(r.data.recipients ?? named.slice(0, 1).map((p) => p.email)));
    const reports = r.data.profile.docs.filter((d) => d.kind === "loss-report");
    setDocs(new Set((r.data.docs ?? reports.slice(0, 4)).map((d) => d.url)));
    setGallery(!!r.data.gallery && reports.length === 0);
    setDrafts(r.data.drafts ?? {});
    setSent(Object.fromEntries(r.sent.map((s) => [s.email, s.sentAt])));
    setSendErr({});
  };

  const refresh = (r: Run) => setRuns((rs) => [r, ...rs.filter((x) => x.id !== r.id)]);

  const scan = async () => {
    setBusy("Reading the website");
    setErr(null);
    setRun(null);
    try {
      const res = await fetch("/api/outreach/scan", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ url }) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error ?? "Scan failed");
      open(j.run, { blocked: j.blocked, pages: j.pages });
      refresh(j.run);
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(null);
  };

  const build = async () => {
    if (!run) return;
    setBusy("Building");
    setErr(null);
    setLog([]);
    try {
      const res = await fetch("/api/outreach/build", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: run.id, market, recipients: [...people], docs: [...docs], gallery }),
      });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({}))).error ?? "Build failed");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      let failed: string | null = null;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const l of lines) {
          if (!l.trim()) continue;
          const p = JSON.parse(l);
          if (p.type === "status") setLog((x) => [...x.slice(-200), p.message]);
          if (p.type === "error") failed = p.message;
        }
      }
      if (failed) throw new Error(failed);
      const list = await fetch(`/api/outreach/run?id=${run.id}`).then((r) => r.json());
      if (list.run) {
        open(list.run);
        refresh(list.run);
      }
    } catch (e) {
      setErr((e as Error).message);
    }
    setBusy(null);
  };

  const sendOne = async (email: string) => {
    if (!run) return;
    setSendErr((x) => ({ ...x, [email]: "" }));
    const d = drafts[email];
    const res = await fetch("/api/outreach/send", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: run.id, email, ...d }) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) return setSendErr((x) => ({ ...x, [email]: j.error ?? "Send failed" }));
    setSent((x) => ({ ...x, [email]: j.sentAt }));
  };

  const toggle = (set: Set<string>, v: string, on: boolean) => {
    const n = new Set(set);
    if (on) n.add(v);
    else n.delete(v);
    return n;
  };

  return (
    <div className="mt-8 space-y-10">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void scan();
        }}
        className="flex flex-wrap gap-3"
      >
        <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="Company website, e.g. https://www.example-mga.com" className={`min-w-0 flex-1 ${field}`} />
        <button disabled={!!busy || !url.trim()} className={btn}>
          {busy === "Reading the website" ? "Reading…" : "Scan"}
        </button>
      </form>
      {!postal && <p className="text-sm text-amber-600">OUTREACH_POSTAL_ADDRESS is not set. Emails cannot be sent until it is: every commercial email must carry a postal address.</p>}
      {err && <p className="text-sm text-rose-600">{err}</p>}

      {run && (
        <section className="space-y-8 rounded-3xl border border-line p-6">
          <div>
            <div className="text-2xl font-semibold tracking-tight">{run.company || run.domain}</div>
            <div className="mt-1 text-sm text-mist">
              <a href={run.url} target="_blank" rel="noreferrer" className="text-glow hover:underline">
                {run.domain}
              </a>{" "}
              · {run.data.profile.summary}
            </div>
            {pages.length > 0 && <div className="mt-1 text-xs text-dim">Read {pages.length} pages.</div>}
          </div>

          <div>
            <div className={label}>Region</div>
            <input value={market} onChange={(e) => setMarket(e.target.value)} disabled={!!run.storyId} className={`mt-1.5 w-full max-w-md ${field}`} />
            <div className="mt-1 text-xs text-dim">{run.data.profile.markets.map((m) => `${m.name}${m.lines.length ? ` (${m.lines.join(", ")})` : ""}`).join("; ")}</div>
          </div>

          <div>
            <div className={label}>People ({run.data.profile.people.length})</div>
            <ul className="mt-2 divide-y divide-line rounded-2xl border border-line">
              {run.data.profile.people.map((p) => (
                <li key={p.email} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <input type="checkbox" disabled={!!run.storyId || !!blocked[p.email]} checked={people.has(p.email)} onChange={(e) => setPeople(toggle(people, p.email, e.target.checked))} />
                  <span className="w-48 truncate font-medium text-fog">{p.name || "—"}</span>
                  <span className="w-56 truncate text-mist">{p.title}</span>
                  <span className="flex-1 truncate text-mist">{p.email}</span>
                  <span className="text-xs text-dim">{blocked[p.email] ?? p.market}</span>
                </li>
              ))}
              {!run.data.profile.people.length && <li className="px-4 py-3 text-sm text-mist">No email addresses on the pages read.</li>}
            </ul>
          </div>

          <div>
            <div className={label}>Documents ({run.data.profile.docs.length})</div>
            <ul className="mt-2 divide-y divide-line rounded-2xl border border-line">
              {run.data.profile.docs.map((d) => (
                <li key={d.url} className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <input type="checkbox" disabled={!!run.storyId} checked={docs.has(d.url)} onChange={(e) => setDocs(toggle(docs, d.url, e.target.checked))} />
                  <a href={d.url} target="_blank" rel="noreferrer" className="flex-1 truncate text-fog hover:underline">
                    {d.title}
                  </a>
                  <span className="text-xs text-dim">
                    {d.kind} · {d.origin === "site" ? "company site" : "web"} {d.period && `· ${d.period}`}
                  </span>
                </li>
              ))}
              {run.data.gallery && (
                <li className="flex items-center gap-3 px-4 py-2.5 text-sm">
                  <input type="checkbox" disabled={!!run.storyId} checked={gallery} onChange={(e) => setGallery(e.target.checked)} />
                  <span className="flex-1 text-fog">Loss Report sources: {run.data.gallery.title}</span>
                  <span className="text-xs text-dim">{run.data.gallery.files.length} files</span>
                </li>
              )}
            </ul>
          </div>

          {!run.viewId && (
            <div>
              <button onClick={() => void build()} disabled={!!busy || !people.size || (!docs.size && !gallery && !run.storyId)} className={btn}>
                {busy === "Building" ? "Building…" : run.storyId ? "Resume: write the briefing and emails" : `Create organization, story and ${people.size} email${people.size === 1 ? "" : "s"}`}
              </button>
              {log.length > 0 && <pre className="mt-4 max-h-64 overflow-auto rounded-2xl bg-ink-2 p-4 text-xs text-mist">{log.join("\n")}</pre>}
            </div>
          )}

          {run.viewId && (
            <div className="space-y-6">
              <div className="text-sm text-mist">
                Story{" "}
                <a href={`/view/${run.storyId}`} target="_blank" rel="noreferrer" className="text-glow hover:underline">
                  {market} Property Losses
                </a>
                {run.viewId && (
                  <>
                    {" · "}
                    <a href={`/s/${run.viewId}`} target="_blank" rel="noreferrer" className="text-glow hover:underline">
                      briefing link
                    </a>
                  </>
                )}
                {run.data.headline && <div className="mt-1 text-fog">{run.data.headline}</div>}
              </div>
              {(run.data.skipped ?? []).map((s) => (
                <p key={s.email} className="text-sm text-amber-600">
                  {s.email} {s.reason}; not invited or emailed.
                </p>
              ))}
              {Object.entries(drafts).map(([email, d]) => (
                <div key={email} className="space-y-2 rounded-2xl border border-line p-4">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium text-fog">{email}</span>
                    {sent[email] ? (
                      <span className="text-xs text-emerald-600">Sent {new Date(sent[email]).toLocaleString()}</span>
                    ) : (
                      <button onClick={() => void sendOne(email)} disabled={!postal} className={btn}>
                        Send
                      </button>
                    )}
                  </div>
                  <input value={d.subject} disabled={!!sent[email]} onChange={(e) => setDrafts({ ...drafts, [email]: { ...d, subject: e.target.value } })} className={`w-full ${field}`} />
                  <textarea value={d.body} disabled={!!sent[email]} onChange={(e) => setDrafts({ ...drafts, [email]: { ...d, body: e.target.value } })} rows={14} className={`w-full font-mono ${field}`} />
                  <p className="text-xs text-dim">Sent with the Telligis postal address and an unsubscribe link below the body.</p>
                  {sendErr[email] && <p className="text-sm text-rose-600">{sendErr[email]}</p>}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      <section>
        <div className={label}>Runs</div>
        <table className="mt-2 w-full text-left text-sm">
          <tbody>
            {runs.map((r) => (
              <tr key={r.id} onClick={() => open(r)} className="cursor-pointer border-t border-line hover:bg-ink-2">
                <td className="px-3 py-2.5 font-medium text-fog">{r.company || r.domain}</td>
                <td className="px-3 py-2.5 text-mist">{r.domain}</td>
                <td className="px-3 py-2.5 text-mist">{r.data.market}</td>
                <td className="px-3 py-2.5 text-mist">{r.status}</td>
                <td className="px-3 py-2.5 text-mist">{r.sent.length} sent</td>
                <td className="px-3 py-2.5 text-dim">{r.createdAt.slice(0, 10)}</td>
              </tr>
            ))}
            {!runs.length && (
              <tr>
                <td className="px-3 py-3 text-mist">No runs yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
