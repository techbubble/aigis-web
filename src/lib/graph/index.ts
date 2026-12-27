import { canSeeDoc, getDocument, loadDocEvents, type Viewer } from "../documents";
import { loadDataset } from "../store";
import { EMPTY_INDEX, GraphAccessError, indexEvents, nearbyPriorFindings as nearbyFromStore } from "./engine";
import { defaultStore, type GraphStore } from "./store";
import type { GeoEvent } from "../types";
import type { GraphViewer, IndexResult, NearbyQuery, NearbyResult, ResolveOptions } from "./types";

export type { GraphStore } from "./store";
export { createMemoryStore, defaultStore, postgresStore } from "./store";
export { resolveEntity, resolveSite, recordFinding } from "./resolve";
export * from "./normalize";
export * from "./spatial";
export * from "./types";
export * from "./engine";

export async function indexDocument(
  organizationId: string,
  documentId: string,
  viewer: GraphViewer,
  opts: ResolveOptions & { store?: GraphStore } = {},
): Promise<IndexResult> {
  const doc = await getDocument(documentId);
  if (!doc || doc.orgId !== organizationId) throw new GraphAccessError("Document not found", 404);
  if (!canSeeDoc(doc, asViewer(viewer), organizationId)) throw new GraphAccessError("Document not found", 404);
  const events = await loadDocEvents(documentId);
  return indexEvents(organizationId, events, { id: doc.id, name: doc.name }, opts);
}

export async function indexStory(
  organizationId: string,
  storyId: string,
  viewer: GraphViewer,
  opts: ResolveOptions & { store?: GraphStore } = {},
): Promise<IndexResult> {
  const ds = await loadDataset(storyId, asViewer(viewer));
  if (!ds || (ds.org && ds.org !== organizationId)) throw new GraphAccessError("Story not found", 404);
  const totals = { ...EMPTY_INDEX };
  const byDoc = new Map<string, GeoEvent[]>();
  for (const e of ds.events) {
    const src = ds.sources.find((s) => s.name === e.sourceFile);
    const key = src?.docId ?? e.sourceFile;
    const list = byDoc.get(key) ?? [];
    list.push(e);
    byDoc.set(key, list);
  }
  for (const [key, events] of byDoc) {
    const src = ds.sources.find((s) => s.docId === key || s.name === key);
    const part = await indexEvents(organizationId, events, { id: src?.docId ?? null, name: src?.name ?? key }, opts);
    totals.sitesCreated += part.sitesCreated;
    totals.sitesLinked += part.sitesLinked;
    totals.entitiesCreated += part.entitiesCreated;
    totals.entitiesLinked += part.entitiesLinked;
    totals.findingsIndexed += part.findingsIndexed;
  }
  totals.aliasesRecorded = (await (opts.store ?? defaultStore()).listAliases(organizationId)).length;
  return totals;
}

export async function nearbyPriorFindings(
  organizationId: string,
  query: NearbyQuery,
  viewer: GraphViewer,
  opts: { store?: GraphStore } = {},
): Promise<NearbyResult> {
  return nearbyFromStore(organizationId, query, viewer, {
    store: opts.store,
    canSeeDocument: opts.store
      ? undefined
      : async (documentId) => {
          const doc = await getDocument(documentId);
          if (!doc) return false;
          if (doc.orgId !== organizationId) return false;
          return canSeeDoc(doc, asViewer(viewer), organizationId);
        },
  });
}

function asViewer(v: GraphViewer): Viewer {
  return { email: v.email, orgId: v.orgId, superuser: v.superuser, grant: false };
}
