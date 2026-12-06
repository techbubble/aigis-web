import type { Metadata } from "next";
import { ExplorerPage } from "@/components/ExplorerPage";
import { loadDataset } from "@/lib/store";
import { storyById } from "@/lib/stories";

export const dynamic = "force-dynamic";

// Link previews: gallery stories reuse their story card; a user's own story
// shares under its name with the site card.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const story = id.startsWith("sample-") ? storyById(id.slice(7)) : null;
  if (story) {
    const title = `${story.headline} · Telligis`;
    const image = { url: `/samples/${story.id}/og.jpg`, width: 1200, height: 630, alt: story.headline };
    return {
      title,
      description: story.dek,
      openGraph: { type: "article", siteName: "Telligis", title, description: story.dek, url: `/view/${id}`, images: [image] },
      twitter: { card: "summary_large_image", title, description: story.dek, images: [image] },
    };
  }
  const ds = await loadDataset(id).catch(() => null);
  if (!ds) return {};
  const title = `${ds.name} · Telligis`;
  const site = { url: "/opengraph-image.jpg", width: 1200, height: 630, alt: "Telligis: geographic intelligence for commercial real estate" };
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
