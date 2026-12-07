"use client";

import { useState } from "react";
import type { Org } from "@/lib/tenancy";

type Row = Org & { members: number; stories: number };

export function AdminOrgs({ initial }: { initial: Row[] }) {
  const [rows, setRows] = useState(initial);
  const [err, setErr] = useState<string | null>(null);
  const patch = async (id: string, p: { plan?: string; extraSeats?: number }) => {
    setErr(null);
    const res = await fetch("/api/admin/orgs", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, ...p }) });
    if (!res.ok) return setErr("Update failed");
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...(p.plan ? { plan: p.plan as Row["plan"] } : {}), ...(p.extraSeats !== undefined ? { extraSeats: p.extraSeats } : {}) } : r)));
  };
  return (
    <div className="mt-6 overflow-x-auto rounded-2xl border border-line">
      {err && <p className="p-3 text-sm text-rose-600">{err}</p>}
      <table className="w-full text-left text-sm">
        <thead className="bg-ink-2 text-xs uppercase tracking-[0.14em] text-dim">
          <tr>
            <th className="px-4 py-3">Organization</th>
            <th className="px-4 py-3">Industry</th>
            <th className="px-4 py-3">Members</th>
            <th className="px-4 py-3">Stories</th>
            <th className="px-4 py-3">Plan</th>
            <th className="px-4 py-3">Extra seats</th>
            <th className="px-4 py-3">Created</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-line">
              <td className="px-4 py-3 font-medium text-fog">{r.name}</td>
              <td className="px-4 py-3 text-mist">{r.industry}</td>
              <td className="px-4 py-3">{r.members}</td>
              <td className="px-4 py-3">{r.stories}</td>
              <td className="px-4 py-3">
                <select value={r.plan} onChange={(e) => void patch(r.id, { plan: e.target.value })} className="rounded-lg border border-line bg-ink px-2 py-1">
                  <option value="free">Free</option>
                  <option value="solo">Solo</option>
                  <option value="pro">Pro</option>
                </select>
              </td>
              <td className="px-4 py-3">
                <input
                  type="number"
                  min={0}
                  defaultValue={r.extraSeats}
                  onBlur={(e) => {
                    const n = Math.max(0, Math.floor(Number(e.target.value) || 0));
                    if (n !== r.extraSeats) void patch(r.id, { extraSeats: n });
                  }}
                  className="w-20 rounded-lg border border-line bg-ink px-2 py-1"
                />
              </td>
              <td className="px-4 py-3 text-dim">{r.createdAt.slice(0, 10)}</td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-6 text-center text-dim">
                No organizations yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
