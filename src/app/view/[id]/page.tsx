import type { Metadata } from "next";
import { ExplorerPage } from "@/components/ExplorerPage";
import { loadDataset } from "@/lib/store";

export const dynamic = "force-dynamic";

// Link previews share under the story name with the site card.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const ds = await loadDataset(id).catch(() => null);
  if (!ds) return {};
  const title = `${ds.name} · Telligis`;
  const site = { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "Telligis: Phase I ESA workpapers for ASTM E1527-21" };
  const description = `${ds.events.length.toLocaleString("en-US")} located, dated events on a timeline map. Select a window and Telligis explains what changed.`;
  return {
    title,
    description,
    openGraph: { type: "article", siteName: "Telligis", title, description, url: `/view/${id}`, images: [site] },
    twitter: { card: "summary_large_image", title, description, images: [site] },
  };
}

export default async function ViewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ExplorerPage id={id} mode="view" />;
}
