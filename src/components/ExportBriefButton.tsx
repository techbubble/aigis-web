"use client";

import { useState } from "react";
import type { Brief, CitationFlag } from "@/lib/ai/brief";

export function ExportBriefButton({
  datasetId,
  brief,
  citationFlags,
  via,
  disabled,
}: {
  datasetId: string;
  brief: Brief | null | undefined;
  citationFlags?: CitationFlag[];
  via?: string | null;
  disabled?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const blocked = disabled || !brief || busy;

  const download = async () => {
    if (!brief || blocked) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/datasets/${encodeURIComponent(datasetId)}/brief-pdf`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ brief, citationFlags, via: via ?? undefined }),
      });
      if (!res.ok) {
        const j = (await res.json().catch(() => null)) as { error?: string } | null;
        throw new Error(j?.error || "The briefing PDF could not be prepared.");
      }
      const blob = await res.blob();
      const header = res.headers.get("content-disposition") ?? "";
      const named = /filename="([^"]+)"/.exec(header)?.[1];
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = named || "Phase-I-ESA-Briefing.pdf";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "The briefing PDF could not be prepared.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <span className="inline-flex flex-col items-start gap-1">
      <button
        type="button"
        onClick={() => void download()}
        disabled={blocked}
        className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm font-medium text-fog hover:border-glow/50 disabled:opacity-60"
        title={!brief ? "A briefing is required before export" : "Download the Phase I ESA briefing as a PDF"}
      >
        {busy ? "Preparing PDF" : "Export briefing PDF"}
      </button>
      {error ? <span className="text-xs text-rose-300">{error}</span> : null}
    </span>
  );
}
