"use client";

import { useRef, useState } from "react";
import type { Dataset } from "@/lib/types";

const REGIONS = ["Bay Area", "East", "Midwest", "West", "Sun Belt", "National"];
const field = "w-full rounded-lg border border-line bg-ink-2/60 px-3 py-2 text-sm outline-none focus:border-glow";

// Superusers: whether the story is public (listed in Market Reports and open
// to everyone) and the card it is listed with: region, blurb and cover.
export function PublishPanel({ dataset, onChanged }: { dataset: Dataset; onChanged: (ds: Dataset) => void }) {
  const [region, setRegion] = useState(dataset.region ?? "");
  const [blurb, setBlurb] = useState(dataset.blurb ?? "");
  const [state, setState] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const fileRef = useRef<HTMLInputElement>(null);

  const patch = async (body: Partial<Pick<Dataset, "public" | "region" | "blurb">>) => {
    setState("saving");
    const res = await fetch(`/api/datasets/${dataset.id}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
    if (!res.ok) return setState("error");
    const j = await res.json();
    onChanged({ ...dataset, public: j.public, region: j.region ?? undefined, blurb: j.blurb ?? undefined });
    setState("saved");
    setTimeout(() => setState("idle"), 1500);
  };

  const upload = async (file: File) => {
    setState("saving");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch(`/api/datasets/${dataset.id}/cover`, { method: "POST", body: fd });
    if (!res.ok) return setState("error");
    const j = await res.json();
    onChanged({ ...dataset, cover: j.cover });
    setState("saved");
    setTimeout(() => setState("idle"), 1500);
  };

  return (
    <div>
      <div className="flex items-baseline justify-between">
        <div className="text-xs font-medium uppercase tracking-[0.2em] text-dim">Market Reports</div>
        {state !== "idle" && <span className={`text-[10px] ${state === "error" ? "text-rose-600" : "text-dim"}`}>{state === "saving" ? "Saving" : state === "saved" ? "Saved" : "Not saved"}</span>}
      </div>
      <label className="mt-2 flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-line px-3 py-2">
        <span>
          <span className="block text-sm font-medium text-fog">Public</span>
          <span className="block text-[11px] text-dim">{dataset.public ? (dataset.cover || dataset.id.startsWith("sample-") ? "Listed in Market Reports and open to everyone." : "Open to everyone. Add a cover image to list it in Market Reports.") : "Only its organization can open it."}</span>
        </span>
        <input type="checkbox" checked={!!dataset.public} onChange={(e) => void patch({ public: e.target.checked })} className="h-4 w-4 accent-[var(--color-glow)]" />
      </label>
      <div className="mt-2 space-y-2">
        <input
          list="publish-regions"
          value={region}
          onChange={(e) => setRegion(e.target.value)}
          onBlur={() => region !== (dataset.region ?? "") && void patch({ region })}
          placeholder="Region"
          aria-label="Region"
          className={field}
        />
        <datalist id="publish-regions">
          {REGIONS.map((r) => (
            <option key={r} value={r} />
          ))}
        </datalist>
        <textarea
          value={blurb}
          onChange={(e) => setBlurb(e.target.value)}
          onBlur={() => blurb !== (dataset.blurb ?? "") && void patch({ blurb })}
          rows={3}
          placeholder="Card text: what the story covers, places and years"
          aria-label="Card text"
          className={field}
        />
        <div className="flex items-center gap-3">
          {dataset.cover ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={dataset.cover} alt="Cover" className="h-12 w-20 rounded-md border border-line object-cover" />
          ) : null}
          <button onClick={() => fileRef.current?.click()} className="rounded-lg border border-line px-3 py-1.5 text-xs font-medium text-fog hover:bg-ink-2">
            {dataset.cover ? "Replace cover image" : "Add a cover image"}
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => e.target.files?.[0] && void upload(e.target.files[0])} />
        </div>
      </div>
    </div>
  );
}
