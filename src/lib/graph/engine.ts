import { extractParcelId, inferPage, normalizeAddress } from "./normalize";
import { recordFinding, resolveEntity, resolveSite } from "./resolve";
import { haversineMeters, metersToMiles, parseRadius } from "./spatial";
import { defaultStore, type GraphStore } from "./store";
import {
  ASTM_DEFAULT_RADIUS_MILES,
  type ExtractedGraphRecord,
  type FindingInput,
  type GraphFindingType,
  type GraphMedia,
  type GraphViewer,
  type IndexResult,
  type NearbyFinding,
  type NearbyQuery,
  type NearbyResult,
  type ResolveOptions,
} from "./types";
import type { GeoEvent } from "../types";

const EMPTY_INDEX: IndexResult = {
  sitesCreated: 0,
  sitesLinked: 0,
  entitiesCreated: 0,
  entitiesLinked: 0,
  findingsIndexed: 0,
  aliasesRecorded: 0,
};

export function inferFindingType(text: string): GraphFindingType {
  const t = text.toLowerCase();
  if (/\bphase\s*ii\b|\bphase 2\b/.test(t)) return "phase_ii";
  if (/\bphase\s*i\b|\bphase 1\b|\besa\b|environmental site assessment/.test(t)) return "phase_i";
  if (/soil boring|\bboring\b|\bsb-\d/.test(t)) return "soil_boring";
  if (/\bplume\b/.test(t)) return "plume";
  if (/groundwater|monitoring well|\bmw-\d/.test(t)) return "groundwater";
  if (/\brec\b|recognized environmental condition/.test(t)) return "rec";
  if (/\bust\b|underground storage/.test(t)) return "ust";
  return "other";
}

export function inferMedia(text: string): GraphMedia | null {
  const t = text.toLowerCase();
  if (/soil gas|vapor/.test(t)) return "soil_gas";
  if (/groundwater|aquifer|monitoring well/.test(t)) return "groundwater";
  if (/sediment/.test(t)) return "sediment";
  if (/\bsoil\b|boring/.test(t)) return "soil";
  return null;
}

export function inferContaminant(text: string): string | null {
  const hits = [
    ["pce", "PCE"],
    ["tce", "TCE"],
    ["perc", "PCE"],
    ["benzene", "benzene"],
    ["toluene", "toluene"],
    ["vinyl chloride", "vinyl chloride"],
    ["arsenic", "arsenic"],
    ["lead", "lead"],
    ["chromium", "chromium"],
    ["diesel", "diesel"],
    ["gasoline", "gasoline"],
    ["mtbe", "MTBE"],
    ["pcb", "PCB"],
    ["pfas", "PFAS"],
    ["pfoa", "PFOA"],
  ] as const;
  const t = text.toLowerCase();
  for (const [needle, label] of hits) if (t.includes(needle)) return label;
  return null;
}

export function eventToRecord(event: GeoEvent, doc?: { id?: string | null; name?: string | null }): ExtractedGraphRecord {
  const blob = [event.title, event.summary, event.category, event.sourceQuote, event.place, event.sourceFile].join(" ");
  const parcel = extractParcelId(blob);
  const page = event.page ?? null;
  return {
    site: {
      name: event.place,
      address: event.place,
      parcelId: parcel,
      lat: event.lat,
      lng: event.lng,
      observedAt: event.start,
      sourceDocumentId: doc?.id ?? null,
      sourcePage: page,
      sourceQuote: event.sourceQuote,
    },
    entities: event.entities.filter(Boolean).map((name) => ({
      name,
      observedAt: event.start,
      sourceDocumentId: doc?.id ?? null,
      sourcePage: page,
      sourceQuote: event.sourceQuote,
    })),
    finding: {
      title: event.title,
      summary: event.summary,
      findingType: inferFindingType(blob),
      contaminant: inferContaminant(blob),
      media: inferMedia(blob),
      dateFrom: event.start?.slice(0, 10) ?? null,
      dateTo: event.end?.slice(0, 10) ?? null,
      lat: event.lat,
      lng: event.lng,
      confidence: event.confidence,
      sourceDocumentId: doc?.id ?? null,
      sourceDocumentName: doc?.name ?? event.sourceFile,
      sourcePage: page,
      sourceQuote: event.sourceQuote,
      metadata: { eventId: event.id, category: event.category, placeType: event.placeType },
    },
  };
}

export async function indexRecords(
  organizationId: string,
  records: ExtractedGraphRecord[],
  opts: ResolveOptions & { store?: GraphStore } = {},
): Promise<IndexResult> {
  const store = opts.store ?? defaultStore();
  const result = { ...EMPTY_INDEX };
  for (const rec of records) {
    const site = await resolveSite(store, organizationId, rec.site, opts);
    if (site.created) result.sitesCreated++;
    else result.sitesLinked++;

    let primaryEntityId: string | null = null;
    for (const ent of rec.entities) {
      const resolved = await resolveEntity(store, organizationId, ent, opts);
      if (resolved.created) result.entitiesCreated++;
      else result.entitiesLinked++;
      if (!primaryEntityId) primaryEntityId = resolved.entity.id;
    }

    const finding = rec.finding;
    await recordFinding(store, organizationId, {
      siteId: site.site.id,
      entityId: primaryEntityId,
      sourceDocumentId: finding.sourceDocumentId ?? rec.site.sourceDocumentId ?? null,
      sourceDocumentName: finding.sourceDocumentName ?? null,
      sourcePage: finding.sourcePage ?? rec.site.sourcePage ?? null,
      sourceQuote: finding.sourceQuote ?? rec.site.sourceQuote ?? null,
      findingType: finding.findingType ?? "other",
      contaminant: finding.contaminant ?? null,
      media: finding.media ?? null,
      title: finding.title,
      summary: finding.summary ?? "",
      dateFrom: finding.dateFrom ?? null,
      dateTo: finding.dateTo ?? null,
      lat: finding.lat ?? rec.site.lat ?? site.site.lat,
      lng: finding.lng ?? rec.site.lng ?? site.site.lng,
      confidence: finding.confidence ?? 1,
      metadata: finding.metadata ?? {},
    });
    result.findingsIndexed++;
  }
  result.aliasesRecorded = (await store.listAliases(organizationId)).length;
  return result;
}

export async function indexEvents(
  organizationId: string,
  events: GeoEvent[],
  doc?: { id?: string | null; name?: string | null },
  opts: ResolveOptions & { store?: GraphStore } = {},
): Promise<IndexResult> {
  return indexRecords(
    organizationId,
    events.map((e) => eventToRecord(e, doc)),
    opts,
  );
}

export async function nearbyPriorFindings(
  organizationId: string,
  query: NearbyQuery,
  _viewer: GraphViewer,
  opts: { store?: GraphStore; canSeeDocument?: (documentId: string) => Promise<boolean> | boolean } = {},
): Promise<NearbyResult> {
  const store = opts.store ?? defaultStore();
  const [findings, sites, entities, aliases] = await Promise.all([
    store.listFindings(organizationId),
    store.listSites(organizationId),
    store.listEntities(organizationId),
    store.listAliases(organizationId),
  ]);
  const siteById = new Map(sites.map((s) => [s.id, s]));
  const entityById = new Map(entities.map((e) => [e.id, e]));
  const origin = { lat: query.lat, lng: query.lng };

  const hits: NearbyFinding[] = [];
  for (const finding of findings) {
    if (finding.organizationId !== organizationId) continue;
    if (finding.sourceDocumentId && opts.canSeeDocument) {
      const visible = await opts.canSeeDocument(finding.sourceDocumentId);
      if (!visible) continue;
    }
    const site = finding.siteId ? siteById.get(finding.siteId) ?? null : null;
    if (site && site.organizationId !== organizationId) continue;
    const lat = finding.lat ?? site?.lat;
    const lng = finding.lng ?? site?.lng;
    if (lat == null || lng == null) continue;
    const distanceMeters = haversineMeters(origin, { lat, lng });
    if (distanceMeters > query.radiusMeters) continue;
    const relatedEntities = entities.filter((e) => e.organizationId === organizationId && (e.id === finding.entityId || aliases.some((a) => a.entityId === e.id && a.siteId && a.siteId === finding.siteId)));
    const relatedAliases = aliases.filter(
      (a) =>
        a.organizationId === organizationId &&
        ((finding.siteId && a.siteId === finding.siteId) || (finding.entityId && a.entityId === finding.entityId) || relatedEntities.some((e) => e.id === a.entityId)),
    );
    hits.push({
      finding,
      distanceMeters,
      distanceMiles: metersToMiles(distanceMeters),
      site,
      entities: relatedEntities.length ? relatedEntities : finding.entityId && entityById.get(finding.entityId) ? [entityById.get(finding.entityId)!] : [],
      aliases: relatedAliases,
      citation: {
        documentId: finding.sourceDocumentId,
        documentName: finding.sourceDocumentName,
        page: finding.sourcePage,
        quote: finding.sourceQuote,
      },
    });
  }
  hits.sort((a, b) => a.distanceMeters - b.distanceMeters || a.finding.title.localeCompare(b.finding.title));
  return {
    origin,
    radiusMeters: query.radiusMeters,
    radiusMiles: metersToMiles(query.radiusMeters),
    findings: hits,
  };
}

export function nearbyQueryFromParams(params: URLSearchParams | Record<string, unknown>): NearbyQuery {
  const get = (k: string) => (params instanceof URLSearchParams ? params.get(k) : params[k]);
  const lat = Number(get("lat"));
  const lng = Number(get("lng"));
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180) {
    throw new GraphAccessError("lat and lng are required", 400);
  }
  const radiusMeters = parseRadius(
    {
      radiusMeters: get("radiusMeters") ?? undefined,
      radiusFeet: get("radiusFeet") ?? undefined,
      radiusMiles: get("radiusMiles") ?? get("radius") ?? undefined,
    },
    ASTM_DEFAULT_RADIUS_MILES,
  );
  return { lat, lng, radiusMeters };
}

export class GraphAccessError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export function findingFromLoose(input: FindingInput & { address?: string; entities?: string[]; parcelId?: string }): ExtractedGraphRecord {
  const addr = normalizeAddress(input.address);
  return {
    site: {
      address: input.address ?? null,
      parcelId: input.parcelId ?? null,
      lat: input.lat ?? null,
      lng: input.lng ?? null,
      city: addr.city,
      region: addr.region,
      postalCode: addr.postalCode,
      sourceDocumentId: input.sourceDocumentId ?? null,
      sourcePage: input.sourcePage ?? null,
      sourceQuote: input.sourceQuote ?? null,
    },
    entities: (input.entities ?? []).map((name) => ({ name, sourceDocumentId: input.sourceDocumentId, sourcePage: input.sourcePage, sourceQuote: input.sourceQuote })),
    finding: input,
  };
}

export { EMPTY_INDEX };
