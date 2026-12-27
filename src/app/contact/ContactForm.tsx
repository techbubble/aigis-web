"use client";

import { useState } from "react";
import { CONTACT_TOPICS } from "@/lib/contact";

const label = "block text-xs font-medium uppercase tracking-[0.2em] text-dim";
const field = "tracking-normal normal-case mt-2 w-full rounded-xl border border-line bg-ink px-4 py-3 text-base text-fog outline-none placeholder:text-dim focus:border-glow";

export function ContactForm({ email: email0, company: company0, topic: topic0 }: { email: string; company: string; topic: string }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState(email0);
  const [company, setCompany] = useState(company0);
  const [topic, setTopic] = useState<string>((CONTACT_TOPICS as readonly string[]).includes(topic0) ? topic0 : "Demo");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  if (state === "done")
    return (
      <div className="rounded-2xl border border-line bg-ink-2 p-8">
        <div className="text-xl font-semibold text-fog">Message sent</div>
        <p className="mt-2 text-base text-mist">A reply will go to {email}.</p>
      </div>
    );

  return (
    <form
      className="space-y-5 rounded-2xl border border-line bg-ink-2 p-6 md:p-8"
      onSubmit={async (e) => {
        e.preventDefault();
        setState("busy");
        setError("");
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ name, email, company, topic, message, website }),
        }).catch(() => null);
        const j = (await res?.json().catch(() => ({}))) as { error?: string } | undefined;
        if (res?.ok) setState("done");
        else {
          setState("idle");
          setError(j?.error ?? "The message could not be sent. Try again later.");
        }
      }}
    >
      <div className="grid gap-5 md:grid-cols-2">
        <label className={label}>
          Name
          <input required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={120} className={field} />
        </label>
        <label className={label}>
          Work email
          <input required type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} maxLength={200} className={field} />
        </label>
        <label className={label}>
          Company
          <input autoComplete="organization" value={company} onChange={(e) => setCompany(e.target.value)} maxLength={160} className={field} />
        </label>
        <label className={label}>
          Topic
          <select value={topic} onChange={(e) => setTopic(e.target.value)} className={field}>
            {CONTACT_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label className={label}>
        Message
        <textarea required minLength={10} maxLength={5000} rows={7} value={message} onChange={(e) => setMessage(e.target.value)} className={`${field} resize-y`} />
      </label>
      {/* Left empty by people; filled by form bots. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} className="hidden" aria-hidden />
      {error && <p className="text-sm text-rose-600">{error}</p>}
      <button type="submit" disabled={state === "busy"} className="rounded-full bg-glow px-7 py-3 text-base font-semibold text-ink transition hover:opacity-90 disabled:opacity-60">
        {state === "busy" ? "Sending" : "Send"}
      </button>
    </form>
  );
}
