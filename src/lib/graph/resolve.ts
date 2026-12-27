import {
  addressSimilarity,
  addressesMatch,
  normalizeAddress,
  normalizeOrgName,
  normalizeParcelId,
  orgNameSimilarity,
} from "./normalize";
import { haversineMeters } from "./spatial";
import { newGraphId, nowIso, type GraphStore } from "./store";
import {
  DEFAULT_ENTITY_SCORE_THRESHOLD,
  DEFAULT_SITE_SCORE_THRESHOLD,
  DEFAULT_SPATIAL_TOLERANCE_METERS,
  type EntityResolveInput,
  type GraphAlias,
  type GraphEntity,
  type GraphFinding,
  type GraphSite,
  type ResolveOptions,
  type ResolvedEntity,
  type ResolvedSite,
  type SiteResolveInput,
} from "./types";

export type { GraphStore };

// Link a newly extracted site into the firm's existing canonical parcels.
// History is kept as aliases; a match never overwrites an earlier address,
// parcel id or coordinate that the firm already recorded.
export async function resolveSite(
  store: GraphStore,
  organizationId: string,
  input: SiteResolveInput,
  opts: ResolveOptions = {},
): Promise<ResolvedSite> {
  const threshold = opts.siteScoreThreshold ?? DEFAULT_SITE_SCORE_THRESHOLD;
  const tolerance = opts.spatialToleranceMeters ?? DEFAULT_SPATIAL_TOLERANCE_METERS;
  const sites = await store.listSites(organizationId);
  const aliases = await store.listAliases(organizationId);
  const addr = normalizeAddress(input.address);
  const parcel = normalizeParcelId(input.parcelId);

  let best: { site: GraphSite; score: number; reasons: string[] } | null = null;
  for (const site of sites) {
    const scored = scoreSite(site, aliases.filter((a) => a.siteId === site.id), { addr, parcel, input, tolerance });
    if (!best || scored.score > best.score) best = { site, ...scored };
  }

  if (best && best.score >= threshold) {
    const updated = mergeSite(best.site, input, addr, parcel);
    await store.upsertSite(updated);
    await recordSiteAliases(store, organizationId, updated, input, addr, parcel, best.score);
    return { site: updated, created: false, score: best.score, reasons: best.reasons };
  }

  const created = blankSite(organizationId, input, addr, parcel);
  await store.upsertSite(created);
  await recordSiteAliases(store, organizationId, created, input, addr, parcel, 1);
  return { site: created, created: true, score: 1, reasons: ["new-site"] };
}

export async function resolveEntity(
  store: GraphStore,
  organizationId: string,
  input: EntityResolveInput,
  opts: ResolveOptions = {},
): Promise<ResolvedEntity> {
  const threshold = opts.entityScoreThreshold ?? DEFAULT_ENTITY_SCORE_THRESHOLD;
  const name = normalizeOrgName(input.name);
  const entities = await store.listEntities(organizationId);
  const aliases = await store.listAliases(organizationId);

  let best: { entity: GraphEntity; score: number; reasons: string[] } | null = null;
  for (const entity of entities) {
    const scored = scoreEntity(entity, aliases.filter((a) => a.entityId === entity.id), name);
    if (!best || scored.score > best.score) best = { entity, ...scored };
  }

  if (best && best.score >= threshold) {
    await recordEntityAliases(store, organizationId, best.entity, input, name, best.score);
    return { entity: best.entity, created: false, score: best.score, reasons: best.reasons };
  }

  const created: GraphEntity = {
    id: newGraphId(),
    organizationId,
    canonicalName: input.name.trim(),
    normalizedName: name.normalized || input.name.trim().toUpperCase(),
    entityKind: input.kind ?? name.kindHint,
    metadata: name.dba ? { dba: name.dba } : {},
    createdAt: nowIso(),
    updatedAt: nowIso(),
  };
  await store.upsertEntity(created);
  await recordEntityAliases(store, organizationId, created, input, name, 1);
  return { entity: created, created: true, score: 1, reasons: ["new-entity"] };
}

export async function recordFinding(
  store: GraphStore,
  organizationId: string,
  finding: Omit<GraphFinding, "id" | "organizationId" | "createdAt"> & { id?: string },
): Promise<GraphFinding> {
  const row: GraphFinding = {
    ...finding,
    id: finding.id ?? newGraphId(),
    organizationId,
    createdAt: nowIso(),
  };
  await store.insertFinding(row);
  return row;
}

function scoreSite(
  site: GraphSite,
  aliases: GraphAlias[],
  q: { addr: ReturnType<typeof normalizeAddress>; parcel: string; input: SiteResolveInput; tolerance: number },
): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0;

  if (q.parcel && site.normalizedParcelId && q.parcel === site.normalizedParcelId) {
    score = Math.max(score, 1);
    reasons.push("parcel-exact");
  }
  if (q.parcel && aliases.some((a) => a.aliasKind === "parcel" && a.normalizedValue === q.parcel)) {
    score = Math.max(score, 0.98);
    reasons.push("parcel-alias");
  }

  const siteAddr = normalizeAddress(site.rawAddress ?? site.normalizedAddress);
  if (q.addr.normalized && siteAddr.normalized && addressesMatch(q.addr, siteAddr)) {
    score = Math.max(score, q.addr.normalized === siteAddr.normalized ? 0.96 : 0.93);
    reasons.push("address-normalized");
  }
  for (const a of aliases.filter((x) => x.aliasKind === "address")) {
    const aliasAddr = normalizeAddress(a.rawValue);
    if (q.addr.normalized && addressesMatch(q.addr, aliasAddr)) {
      score = Math.max(score, 0.92);
      reasons.push("address-alias");
    }
  }

  const sim = addressSimilarity(q.addr, siteAddr);
  if (sim >= 0.7) {
    score = Math.max(score, sim * 0.9);
    reasons.push("address-similar");
  }

  if (q.input.lat != null && q.input.lng != null && site.lat != null && site.lng != null) {
    const d = haversineMeters({ lat: q.input.lat, lng: q.input.lng }, { lat: site.lat, lng: site.lng });
    if (d <= q.tolerance) {
      const streetClose = q.addr.streetName && siteAddr.streetName && q.addr.streetName === siteAddr.streetName;
      if (streetClose || q.parcel) {
        score = Math.max(score, 0.88);
        reasons.push("spatial-cluster");
      } else if (d <= Math.min(15, q.tolerance)) {
        score = Math.max(score, 0.84);
        reasons.push("spatial-near");
      }
    }
  }

  return { score, reasons };
}

function scoreEntity(entity: GraphEntity, aliases: GraphAlias[], name: ReturnType<typeof normalizeOrgName>): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0;
  const canonical = normalizeOrgName(entity.canonicalName);
  const sim = orgNameSimilarity(name, canonical);
  if (name.normalized && name.normalized === entity.normalizedName) {
    score = 1;
    reasons.push("name-exact");
  } else if (sim >= 0.99) {
    score = Math.max(score, 0.97);
    reasons.push("name-normalized");
  } else if (sim >= 0.9) {
    score = Math.max(score, sim);
    reasons.push("name-similar");
  }

  if (name.dbaNormalized && (name.dbaNormalized === entity.normalizedName || name.dbaNormalized === canonical.dbaNormalized)) {
    score = Math.max(score, 0.93);
    reasons.push("dba");
  }
  if (canonical.dbaNormalized && canonical.dbaNormalized === name.normalized) {
    score = Math.max(score, 0.93);
    reasons.push("dba-canonical");
  }

  for (const a of aliases) {
    if (a.aliasKind !== "name" && a.aliasKind !== "dba" && a.aliasKind !== "llc") continue;
    const aliasName = normalizeOrgName(a.rawValue);
    if (name.normalized && name.normalized === aliasName.normalized) {
      score = Math.max(score, 0.96);
      reasons.push("name-alias");
    } else if (name.dbaNormalized && name.dbaNormalized === aliasName.normalized) {
      score = Math.max(score, 0.92);
      reasons.push("dba-alias");
    } else {
      const asim = orgNameSimilarity(name, aliasName);
      if (asim >= 0.9) {
        score = Math.max(score, asim * 0.95);
        reasons.push("alias-similar");
      }
    }
  }
  return { score, reasons };
}

function blankSite(
  organizationId: string,
  input: SiteResolveInput,
  addr: ReturnType<typeof normalizeAddress>,
  parcel: string,
): GraphSite {
  const t = nowIso();
  return {
    id: newGraphId(),
    organizationId,
    canonicalName: (input.name || input.address || parcel || "Unnamed site").slice(0, 200),
    normalizedAddress: addr.normalized || null,
    rawAddress: input.address ?? null,
    parcelId: input.parcelId ?? null,
    normalizedParcelId: parcel || null,
    lat: input.lat ?? null,
    lng: input.lng ?? null,
    bbox: input.bbox ?? null,
    city: input.city ?? addr.city,
    region: input.region ?? addr.region,
    postalCode: input.postalCode ?? addr.postalCode,
    country: "US",
    metadata: {},
    createdAt: t,
    updatedAt: t,
  };
}

function mergeSite(site: GraphSite, input: SiteResolveInput, addr: ReturnType<typeof normalizeAddress>, parcel: string): GraphSite {
  return {
    ...site,
    canonicalName: site.canonicalName || input.name || input.address || site.canonicalName,
    normalizedAddress: site.normalizedAddress || addr.normalized || null,
    rawAddress: site.rawAddress || input.address || null,
    parcelId: site.parcelId || input.parcelId || null,
    normalizedParcelId: site.normalizedParcelId || parcel || null,
    lat: site.lat ?? input.lat ?? null,
    lng: site.lng ?? input.lng ?? null,
    bbox: site.bbox ?? input.bbox ?? null,
    city: site.city || input.city || addr.city,
    region: site.region || input.region || addr.region,
    postalCode: site.postalCode || input.postalCode || addr.postalCode,
    updatedAt: nowIso(),
  };
}

async function recordSiteAliases(
  store: GraphStore,
  organizationId: string,
  site: GraphSite,
  input: SiteResolveInput,
  addr: ReturnType<typeof normalizeAddress>,
  parcel: string,
  confidence: number,
) {
  if (input.address && addr.normalized) {
    await store.insertAlias(aliasRow(organizationId, { siteId: site.id, kind: "address", raw: input.address, normalized: addr.normalized, input, confidence }));
  }
  if (input.parcelId && parcel) {
    await store.insertAlias(aliasRow(organizationId, { siteId: site.id, kind: "parcel", raw: input.parcelId, normalized: parcel, input, confidence }));
  }
}

async function recordEntityAliases(
  store: GraphStore,
  organizationId: string,
  entity: GraphEntity,
  input: EntityResolveInput,
  name: ReturnType<typeof normalizeOrgName>,
  confidence: number,
) {
  if (name.normalized) {
    const kind = name.kindHint === "llc" ? "llc" : "name";
    await store.insertAlias(aliasRow(organizationId, { entityId: entity.id, kind, raw: input.name, normalized: name.normalized, input, confidence }));
  }
  if (name.dba && name.dbaNormalized) {
    await store.insertAlias(aliasRow(organizationId, { entityId: entity.id, kind: "dba", raw: name.dba, normalized: name.dbaNormalized, input, confidence }));
  }
}

function aliasRow(
  organizationId: string,
  o: {
    siteId?: string;
    entityId?: string;
    kind: GraphAlias["aliasKind"];
    raw: string;
    normalized: string;
    input: { observedAt?: string | null; sourceDocumentId?: string | null; sourcePage?: number | null; sourceQuote?: string | null };
    confidence: number;
  },
): GraphAlias {
  return {
    id: newGraphId(),
    organizationId,
    entityId: o.entityId ?? null,
    siteId: o.siteId ?? null,
    aliasKind: o.kind,
    rawValue: o.raw,
    normalizedValue: o.normalized,
    validFrom: o.input.observedAt ? o.input.observedAt.slice(0, 10) : null,
    validTo: null,
    confidence: o.confidence,
    sourceDocumentId: o.input.sourceDocumentId ?? null,
    sourcePage: o.input.sourcePage ?? null,
    sourceQuote: o.input.sourceQuote ?? null,
    createdAt: nowIso(),
  };
}
