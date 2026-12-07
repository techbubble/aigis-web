"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { INDUSTRIES, PLANS, type Plan } from "@/lib/plans";
import type { InviteRow, MemberRow, Role } from "@/lib/tenancy";

// The organization: its name and industry, its plan and seats, and its people.
// Admins invite, change roles and remove; everyone else sees the list.
export function OrgSettings({
  me,
  admin,
  org,
  seatLimit,
  initialMembers,
  initialInvites,
}: {
  me: string;
  admin: boolean;
  org: { name: string; industry: string; plan: Plan };
  seatLimit: number;
  initialMembers: MemberRow[];
  initialInvites: InviteRow[];
}) {
  const router = useRouter();
  const [members, setMembers] = useState(initialMembers);
  const [invites, setInvites] = useState(initialInvites);
  const [name, setName] = useState(org.name);
  const [industry, setIndustry] = useState(org.industry);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("member");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const used = members.length + invites.length;

  const call = async (method: string, url: string, body?: object) => {
    setBusy(true);
    setMsg(null);
    try {
      const res = await fetch(url, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
      const j = (await res.json().catch(() => ({}))) as { error?: string; mailed?: boolean };
      if (!res.ok) {
        setMsg({ ok: false, text: j.error ?? "Something went wrong" });
        return null;
      }
      return j;
    } finally {
      setBusy(false);
    }
  };
  const reload = async () => {
    const res = await fetch("/api/org/members");
    if (!res.ok) return;
    const j = (await res.json()) as { members: MemberRow[]; invites: InviteRow[] };
    setMembers(j.members);
    setInvites(j.invites);
  };

  const field = "tracking-normal normal-case rounded-xl border border-line bg-ink px-3.5 py-2.5 text-base text-fog outline-none focus:border-glow";
  const card = "rounded-3xl border border-line bg-ink p-6 shadow-[0_1px_2px_rgba(15,23,42,0.06)] md:p-8";

  return (
    <div className="space-y-8">
      <div>
        <div className="text-xs font-semibold uppercase tracking-[0.2em] text-dim">Organization</div>
        <h1 className="mt-2 text-4xl font-semibold tracking-tight">{org.name}</h1>
      </div>

      <section className={card}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide ${org.plan === "pro" ? "bg-glow text-ink" : "border border-line text-mist"}`}>{org.plan}</span>
              <span className="text-lg font-semibold">{PLANS[org.plan].name} plan</span>
            </div>
            <p className="mt-1.5 text-sm text-mist">
              {used} of {seatLimit} seats in use, counting pending invitations.
            </p>
          </div>
          {org.plan !== "pro" ? (
            <Link href="/pricing" className="rounded-full bg-glow px-5 py-2.5 text-sm font-semibold text-ink hover:opacity-90">
              {org.plan === "free" ? "See plans" : "Upgrade to Pro"}
            </Link>
          ) : (
            <Link href="/pricing" className="rounded-full border border-line px-5 py-2.5 text-sm font-semibold text-fog hover:border-fog">
              Plans and seats
            </Link>
          )}
        </div>
        <div className="mt-4 h-2 overflow-hidden rounded-full bg-ink-3">
          <div className="h-full rounded-full bg-glow" style={{ width: `${Math.min(100, (used / Math.max(1, seatLimit)) * 100)}%` }} />
        </div>
      </section>

      {admin && (
        <section className={card}>
          <h2 className="text-xl font-semibold">Details</h2>
          <form
            className="mt-4 grid gap-4 md:grid-cols-[1fr_1fr_auto] md:items-end"
            onSubmit={async (e) => {
              e.preventDefault();
              if (await call("PATCH", "/api/org", { name, industry })) {
                setMsg({ ok: true, text: "Saved." });
                router.refresh();
              }
            }}
          >
            <label className="block text-xs font-medium uppercase tracking-[0.16em] text-dim">
              Name
              <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} className={`mt-1.5 w-full ${field}`} />
            </label>
            <label className="block text-xs font-medium uppercase tracking-[0.16em] text-dim">
              Industry
              <select value={industry} onChange={(e) => setIndustry(e.target.value)} className={`mt-1.5 w-full ${field}`}>
                {INDUSTRIES.map((i) => (
                  <option key={i}>{i}</option>
                ))}
              </select>
            </label>
            <button disabled={busy || (name === org.name && industry === org.industry)} className="rounded-full bg-fog px-5 py-2.5 text-sm font-semibold text-ink disabled:opacity-40">
              Save
            </button>
          </form>
        </section>
      )}

      <section className={card}>
        <h2 className="text-xl font-semibold">People</h2>
        {admin && (
          <form
            className="mt-4 flex flex-wrap gap-3"
            onSubmit={async (e) => {
              e.preventDefault();
              const j = await call("POST", "/api/org/members", { email, role });
              if (j) {
                setMsg({ ok: true, text: j.mailed === false ? `Invited ${email}, but the email did not send. Ask them to sign in at telligis.com.` : `Invitation sent to ${email}.` });
                setEmail("");
                await reload();
              }
            }}
          >
            <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="colleague@firm.com" className={`min-w-0 flex-1 ${field}`} />
            <select value={role} onChange={(e) => setRole(e.target.value as Role)} className={field}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
            <button disabled={busy || !email} className="rounded-full bg-glow px-5 py-2.5 text-sm font-semibold text-ink hover:opacity-90 disabled:opacity-50">
              Invite
            </button>
          </form>
        )}
        {msg && <p className={`mt-3 text-sm ${msg.ok ? "text-emerald-600" : "text-rose-600"}`}>{msg.text}</p>}

        <ul className="mt-5 divide-y divide-line border-y border-line">
          {members.map((m) => (
            <li key={m.email} className="flex flex-wrap items-center gap-3 py-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-glow/10 text-sm font-semibold uppercase text-glow">{(m.name || m.email).slice(0, 1)}</span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium text-fog">
                  {m.name || m.email.split("@")[0]} {m.email === me && <span className="text-sm font-normal text-dim">(you)</span>}
                </div>
                <div className="truncate text-sm text-dim">{m.email}</div>
              </div>
              {admin ? (
                <select
                  value={m.role}
                  disabled={busy}
                  onChange={async (e) => {
                    if (await call("PATCH", "/api/org/members", { email: m.email, role: e.target.value })) await reload();
                  }}
                  className="rounded-lg border border-line bg-ink px-2.5 py-1.5 text-sm"
                >
                  <option value="member">Member</option>
                  <option value="admin">Admin</option>
                </select>
              ) : (
                <span className="text-sm capitalize text-mist">{m.role}</span>
              )}
              {(admin || m.email === me) && (
                <button
                  disabled={busy}
                  onClick={async () => {
                    if (!confirm(m.email === me ? `Leave ${org.name}?` : `Remove ${m.email} from ${org.name}?`)) return;
                    if (await call("DELETE", `/api/org/members?email=${encodeURIComponent(m.email)}`)) {
                      if (m.email === me) {
                        router.replace("/");
                        router.refresh();
                      } else await reload();
                    }
                  }}
                  className="rounded-lg px-2.5 py-1.5 text-sm text-dim hover:bg-ink-3 hover:text-rose-600"
                >
                  {m.email === me ? "Leave" : "Remove"}
                </button>
              )}
            </li>
          ))}
          {invites.map((i) => (
            <li key={i.email} className="flex flex-wrap items-center gap-3 py-3.5">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-dashed border-line text-sm text-dim">@</span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-medium text-mist">{i.email}</div>
                <div className="text-sm text-dim">Invited as {i.role} · joins on first sign-in</div>
              </div>
              {admin && (
                <button
                  disabled={busy}
                  onClick={async () => {
                    if (await call("DELETE", `/api/org/members?email=${encodeURIComponent(i.email)}`)) await reload();
                  }}
                  className="rounded-lg px-2.5 py-1.5 text-sm text-dim hover:bg-ink-3 hover:text-rose-600"
                >
                  Cancel invitation
                </button>
              )}
            </li>
          ))}
        </ul>
        {!admin && <p className="mt-4 text-sm text-dim">Admins of {org.name} can invite people and change roles.</p>}
      </section>
    </div>
  );
}
