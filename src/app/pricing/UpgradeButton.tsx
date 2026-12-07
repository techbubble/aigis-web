"use client";

import Link from "next/link";
import { useState } from "react";
import { PLANS, type Plan } from "@/lib/plans";

// There is no checkout yet: an admin asks, and Telligis turns the plan on.
export function UpgradeButton({ plan, state, current }: { plan: "solo" | "pro"; state: "signed-out" | "no-org" | "member" | "admin"; current: Plan | null }) {
  const [sent, setSent] = useState<"idle" | "busy" | "done" | string>("idle");
  const name = PLANS[plan].name;
  const cls = `inline-flex w-full justify-center rounded-full px-6 py-3 text-base font-semibold transition disabled:opacity-60 ${plan === "pro" ? "bg-glow text-ink hover:opacity-90" : "border border-fog/60 text-fog hover:bg-fog/5"}`;
  const note = (t: string, strong = false) => <div className={`w-full rounded-full border px-6 py-3 text-center text-sm ${strong ? "border-glow/50 font-semibold text-glow" : "border-line text-mist"}`}>{t}</div>;
  if (current === plan) return note(`Your organization is on ${name}`, true);
  if (current === "pro") return note("Included in Pro");
  if (state === "signed-out" || state === "no-org")
    return (
      <Link href="/signin?next=%2Fpricing" className={cls}>
        Sign in to choose {name}
      </Link>
    );
  if (state === "member") return note(`Ask an admin of your organization to choose ${name}`);
  if (sent === "done") return note(`Request sent. We will turn on ${name} and email you.`, true);
  return (
    <div className="w-full">
      <button
        className={cls}
        disabled={sent === "busy"}
        onClick={async () => {
          setSent("busy");
          const res = await fetch("/api/org/upgrade", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ plan }) });
          const j = (await res.json().catch(() => ({}))) as { error?: string };
          setSent(res.ok ? "done" : j.error ?? "Something went wrong");
        }}
      >
        {sent === "busy" ? "Sending" : plan === "pro" ? "Upgrade to Pro" : "Choose Solo"}
      </button>
      {sent !== "idle" && sent !== "busy" && <p className="mt-2 text-center text-sm text-rose-600">{sent}</p>}
    </div>
  );
}
