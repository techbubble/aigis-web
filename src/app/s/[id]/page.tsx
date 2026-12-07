import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ExplorerPage } from "@/components/ExplorerPage";
import { loadDataset } from "@/lib/store";
import { loadView } from "@/lib/views";

export const dynamic = "force-dynamic";

const month = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

// A shared link: the story opened exactly where the sharer was, with the
// briefing they read. Its preview image is drawn from the same view.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const view = await loadView(id);
  const ds = view && (await loadDataset(view.datasetId, { email: null, orgId: null, superuser: false, grant: true }));
  if (!view || !ds) return {};
  const title = view.brief?.headline ? `${view.brief.headline} · ${ds.name}` : `${ds.name} · Telligis`;
  const lead = typeof view.brief?.narrative === "string" ? view.brief.narrative.split(/\n\s*\n/)[0].replace(/\[\d+\]/g, "").trim() : "";
  const description = `${month(view.window[0])} to ${month(view.window[1])}.${lead ? ` ${lead}` : ""}`.slice(0, 300);
  const image = { url: `/s/${id}/image`, width: 1200, height: 630, alt: title };
  return {
    title,
    description,
    openGraph: { type: "article", siteName: "Telligis", title, description, url: `/s/${id}`, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

export default async function SharedViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const view = await loadView(id);
  if (!view) notFound();
  return <ExplorerPage id={view.datasetId} mode="view" shared={view} />;
}
