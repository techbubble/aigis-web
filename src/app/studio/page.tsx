import { Explorer } from "@/components/Explorer";
import type { Dataset } from "@/lib/types";
import { redirect } from "next/navigation";
import { clientSession, getSession } from "@/lib/tenancy";
import { storyLibrary } from "@/components/ExplorerPage";

export const dynamic = "force-dynamic";

// Studio opens straight onto an empty story: the map, the design tools and
// the sources panel. The first upload creates and names it.
export default async function StudioPage() {
  const session = await getSession();
  if (!session?.org) redirect("/signin?next=%2Fstudio");
  const library = await storyLibrary(session);
  const blank: Dataset = {
    id: "",
    name: "Untitled story",
    createdAt: new Date().toISOString(),
    sources: [],
    events: [],
    summary: { count: 0, tMin: null, tMax: null, categories: [], topPlaces: [], bbox: null, dropped: { noTime: 0, noLocation: 0, lowConfidence: 0 } },
  };
  return <Explorer dataset={blank} suggestions={[]} defaultTheme="arctic" mode="studio" editable user={clientSession(session)} library={library} />;
}
