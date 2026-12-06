"use client";

import Link from "next/link";
import { useState } from "react";

// Pro has no checkout yet: an admin asks, and Telligis turns it on.
export function UpgradeButton({ state }: { state: "signed-out" | "no-org" | "member" | "admin" | "pro" }) {
  const [sent, setSent] = useState<"idle" | "busy" | "done" | string>("idle");
  const cls = "inline-flex w-full justify-center rounded-full bg-glow px-6 py-3 text-base font-semibold text-ink transition hover:opacity-90 disabled:opacity-60";
  if (state === "pro") return <div className="w-full rounded-full border border-glow/50 px-6 py-3 text-center text-base font-semibold text-glow">Your organization is on Pro</div>;
  if (state === "signed-out" || state === "no-org")
    return (
      <Link href="/signin?next=%2Fpricing" className={cls}>
        Start free, then upgrade
      </Link>
    );
  if (state === "member") return <div className="w-full rounded-full border border-line px-6 py-3 text-center text-sm text-mist">Ask an admin of your organization to upgrade</div>;
  if (sent === "done") return <div className="w-full rounded-full border border-glow/50 px-6 py-3 text-center text-sm font-semibold text-glow">Request sent. We will turn on Pro and email you.</div>;
  return (
    <div className="w-full">
      <button
        className={cls}
        disabled={sent === "busy"}
        onClick={async () => {
          setSent("busy");
          const res = await fetch("/api/org/upgrade", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" });
          const j = (await res.json().catch(() => ({}))) as { error?: string };
          setSent(res.ok ? "done" : j.error ?? "Something went wrong");
        }}
      >
        {sent === "busy" ? "Sending" : "Upgrade to Pro"}
      </button>
      {sent !== "idle" && sent !== "busy" && <p className="mt-2 text-center text-sm text-rose-600">{sent}</p>}
    </div>
  );
}
