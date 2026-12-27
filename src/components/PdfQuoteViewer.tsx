"use client";

import { useEffect, useRef, useState } from "react";

type Props = { href: string; page: number; quote?: string | null };

export function PdfQuoteViewer({ href, page, quote }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [found, setFound] = useState<boolean | null>(null);

  useEffect(() => {
    let gone = false;
    void (async () => {
      try {
        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
        const res = await fetch(href.split("#")[0], { cache: "no-store" });
        if (!res.ok) throw new Error("Could not open the source PDF");
        const data = new Uint8Array(await res.arrayBuffer());
        const doc = await pdfjs.getDocument({ data }).promise;
        const pageNumber = Math.min(Math.max(page || 1, 1), doc.numPages);
        const pdfPage = await doc.getPage(pageNumber);
        const viewport = pdfPage.getViewport({ scale: 1.25 });
        const canvas = canvasRef.current;
        if (!canvas || gone) return;
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("Canvas unavailable");
        await pdfPage.render({ canvasContext: ctx, viewport, canvas }).promise;
        const text = await pdfPage.getTextContent();
        const needle = (quote ?? "").replace(/\s+/g, " ").trim().toLowerCase();
        let hit = false;
        if (needle) {
          for (const item of text.items) {
            if (!("str" in item) || !item.str) continue;
            if (!item.str.toLowerCase().includes(needle.slice(0, Math.min(24, needle.length))) && !needle.includes(item.str.toLowerCase())) continue;
            const tx = pdfjs.Util.transform(viewport.transform, item.transform);
            const x = tx[4];
            const y = tx[5];
            const w = (item.width ?? 40) * viewport.scale;
            const h = (item.height ?? 10) * viewport.scale;
            ctx.fillStyle = "rgba(250, 204, 21, 0.45)";
            ctx.fillRect(x, y - h, Math.max(w, 24), h + 2);
            hit = true;
          }
        }
        if (!gone) setFound(needle ? hit : null);
      } catch (err) {
        if (!gone) setError((err as Error).message);
      }
    })();
    return () => {
      gone = true;
    };
  }, [href, page, quote]);

  if (error) return <div className="flex h-full items-center justify-center px-6 text-sm text-mist">{error}</div>;
  return (
    <div className="flex h-full flex-col">
      <div className="min-h-0 flex-1 overflow-auto bg-white">
        <canvas ref={canvasRef} className="mx-auto block max-w-full" />
      </div>
      {found === false && <p className="border-t border-line px-3 py-2 text-[11px] text-mist">The cited page is open. The stored quote was not found as a contiguous text run on this page.</p>}
      {found === true && <p className="border-t border-line px-3 py-2 text-[11px] text-mist">The cited quote is highlighted on page {page}.</p>}
    </div>
  );
}
