import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { listDatasets, listPublicStories, listStories, loadDataset, refreshDiscoveries } from "@/lib/store";
import { Explorer } from "@/components/Explorer";
import { sampleById } from "@/lib/samples";
import { canEdit, canView, clientSession, getSession, viewerOf } from "@/lib/tenancy";
import { after } from "next/server";
import type { SharedView } from "@/lib/share-types";

// Shared loader for /studio/[id] and /view/[id].
export async function ExplorerPage({ id, mode, shared = null }: { id: string; mode: "studio" | "view"; shared?: SharedView | null }) {
  const session = await getSession();
  const ds = await loadDataset(id, viewerOf(session, !!shared));
  if (!ds) notFound();
  // The documents changed since the findings were written: rewrite them after this response.
  if (ds.stale && ds.events.length >= 10) after(() => refreshDiscoveries(id).catch(() => {}));
  if (mode === "studio" && !session?.org && !session?.superAdmin) redirect(`/signin?next=${encodeURIComponent(`/studio/${id}`)}`);
  // A story is open to its organization, or to anyone holding a shared link.
  if (!shared && !canView(ds, session)) {
    return (
      <main className="flex flex-1 items-center justify-center p-10 text-center">
        <div>
          <h1 className="text-xl font-semibold">This story is private to its organization</h1>
          <p className="mt-2 text-mist">Sign in with an account in that organization, or ask someone there for a shared link.</p>
          <Link href={`/signin?next=${encodeURIComponent(`/view/${id}`)}`} className="mt-6 inline-block text-glow">
            Sign in
          </Link>
        </div>
      </main>
    );
  }
  const editable = canEdit(ds, session);
  if (mode === "studio" && !editable) {
    return (
      <main className="flex flex-1 items-center justify-center p-10 text-center">
        <div>
          <h1 className="text-xl font-semibold">You do not have edit access to {ds.name}</h1>
          <Link href={`/view/${id}`} className="mt-6 inline-block text-glow">
            Open the viewer
          </Link>
        </div>
      </main>
    );
  }
  const sample = id.startsWith("sample-") ? sampleById(id.slice(7)) : null;
  if (!ds.events.length && mode === "view") {
    return (
      <main className="flex flex-1 items-center justify-center p-10 text-center">
        <div>
          <h1 className="text-xl font-semibold">No located, dated events were found in {ds.name}</h1>
          <p className="mt-2 text-mist">
            Dropped: {ds.summary.dropped.noTime} without a date, {ds.summary.dropped.noLocation} without a location, {ds.summary.dropped.lowConfidence} low confidence.
          </p>
          <Link href={`/studio/${id}`} className="mt-6 inline-block text-glow">
            Add sources in Studio
          </Link>
        </div>
      </main>
    );
  }
  const library = await storyLibrary(session);
  return (
    <Explorer
      dataset={ds}
      defaultTheme={ds.theme || sample?.theme || "arctic"}
      mode={mode}
      editable={editable}
      user={clientSession(session)}
      library={library}
      shared={shared}
    />
  );
}

// The stories the story switcher lists: the organization's, plus, for
// superusers, the public stories and stories from before organizations.
export async function storyLibrary(session: Awaited<ReturnType<typeof getSession>>) {
  const own = session?.org ? await listStories(session.org.id) : [];
  if (!session?.superAdmin) return own;
  const seen = new Set(own.map((d) => d.id));
  const pub = (await listPublicStories()).filter((d) => !seen.has(d.id)).map((d) => ({ id: d.id, name: d.name, count: d.events }));
  const legacy = (await listDatasets()).filter((d) => !d.org && !d.id.startsWith("sample-") && !seen.has(d.id));
  return [...own, ...pub, ...legacy];
}
