import { nanoid } from "nanoid";
import { sql } from "../db";
import type { GraphAlias, GraphEntity, GraphFinding, GraphSite } from "./types";

// Every method takes organizationId and must refuse to read or write another
// tenant's rows. Callers never pass a client-supplied organization id.
export type GraphStore = {
  listSites(organizationId: string): Promise<GraphSite[]>;
  getSite(organizationId: string, id: string): Promise<GraphSite | null>;
  upsertSite(site: GraphSite): Promise<void>;
  listEntities(organizationId: string): Promise<GraphEntity[]>;
  getEntity(organizationId: string, id: string): Promise<GraphEntity | null>;
  upsertEntity(entity: GraphEntity): Promise<void>;
  listAliases(organizationId: string): Promise<GraphAlias[]>;
  aliasesFor(organizationId: string, opts: { siteId?: string | null; entityId?: string | null }): Promise<GraphAlias[]>;
  findAlias(organizationId: string, kind: GraphAlias["aliasKind"], normalized: string): Promise<GraphAlias[]>;
  insertAlias(alias: GraphAlias): Promise<boolean>;
  listFindings(organizationId: string): Promise<GraphFinding[]>;
  insertFinding(finding: GraphFinding): Promise<void>;
};

export function newGraphId(): string {
  return nanoid(12);
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function createMemoryStore(seed?: {
  sites?: GraphSite[];
  entities?: GraphEntity[];
  aliases?: GraphAlias[];
  findings?: GraphFinding[];
}): GraphStore {
  const sites = new Map<string, GraphSite>();
  const entities = new Map<string, GraphEntity>();
  const aliases = new Map<string, GraphAlias>();
  const findings = new Map<string, GraphFinding>();
  for (const s of seed?.sites ?? []) sites.set(s.id, s);
  for (const e of seed?.entities ?? []) entities.set(e.id, e);
  for (const a of seed?.aliases ?? []) aliases.set(a.id, a);
  for (const f of seed?.findings ?? []) findings.set(f.id, f);

  const ofOrg = <T extends { organizationId: string }>(rows: Iterable<T>, organizationId: string) =>
    [...rows].filter((r) => r.organizationId === organizationId);

  return {
    async listSites(organizationId) {
      return ofOrg(sites.values(), organizationId);
    },
    async getSite(organizationId, id) {
      const s = sites.get(id);
      return s && s.organizationId === organizationId ? s : null;
    },
    async upsertSite(site) {
      const existing = sites.get(site.id);
      if (existing && existing.organizationId !== site.organizationId) {
        throw new Error("cross-tenant site write refused");
      }
      sites.set(site.id, site);
    },
    async listEntities(organizationId) {
      return ofOrg(entities.values(), organizationId);
    },
    async getEntity(organizationId, id) {
      const e = entities.get(id);
      return e && e.organizationId === organizationId ? e : null;
    },
    async upsertEntity(entity) {
      const existing = entities.get(entity.id);
      if (existing && existing.organizationId !== entity.organizationId) {
        throw new Error("cross-tenant entity write refused");
      }
      entities.set(entity.id, entity);
    },
    async listAliases(organizationId) {
      return ofOrg(aliases.values(), organizationId);
    },
    async aliasesFor(organizationId, opts) {
      return ofOrg(aliases.values(), organizationId).filter((a) => (opts.siteId && a.siteId === opts.siteId) || (opts.entityId && a.entityId === opts.entityId));
    },
    async findAlias(organizationId, kind, normalized) {
      return ofOrg(aliases.values(), organizationId).filter((a) => a.aliasKind === kind && a.normalizedValue === normalized);
    },
    async insertAlias(alias) {
      const dup = ofOrg(aliases.values(), alias.organizationId).some(
        (a) =>
          a.aliasKind === alias.aliasKind &&
          a.normalizedValue === alias.normalizedValue &&
          a.entityId === alias.entityId &&
          a.siteId === alias.siteId,
      );
      if (dup) return false;
      aliases.set(alias.id, alias);
      return true;
    },
    async listFindings(organizationId) {
      return ofOrg(findings.values(), organizationId);
    },
    async insertFinding(finding) {
      const existing = findings.get(finding.id);
      if (existing && existing.organizationId !== finding.organizationId) {
        throw new Error("cross-tenant finding write refused");
      }
      findings.set(finding.id, finding);
    },
  };
}

const toSite = (r: Record<string, unknown>): GraphSite => ({
  id: String(r.id),
  organizationId: String(r.organization_id),
  canonicalName: String(r.canonical_name ?? ""),
  normalizedAddress: (r.normalized_address as string) ?? null,
  rawAddress: (r.raw_address as string) ?? null,
  parcelId: (r.parcel_id as string) ?? null,
  normalizedParcelId: (r.normalized_parcel_id as string) ?? null,
  lat: r.lat == null ? null : Number(r.lat),
  lng: r.lng == null ? null : Number(r.lng),
  bbox: (r.bbox as GraphSite["bbox"]) ?? null,
  city: (r.city as string) ?? null,
  region: (r.region as string) ?? null,
  postalCode: (r.postal_code as string) ?? null,
  country: String(r.country ?? "US"),
  metadata: (r.metadata as Record<string, unknown>) ?? {},
  createdAt: new Date(r.created_at as string).toISOString(),
  updatedAt: new Date(r.updated_at as string).toISOString(),
});

const toEntity = (r: Record<string, unknown>): GraphEntity => ({
  id: String(r.id),
  organizationId: String(r.organization_id),
  canonicalName: String(r.canonical_name),
  normalizedName: String(r.normalized_name),
  entityKind: r.entity_kind as GraphEntity["entityKind"],
  metadata: (r.metadata as Record<string, unknown>) ?? {},
  createdAt: new Date(r.created_at as string).toISOString(),
  updatedAt: new Date(r.updated_at as string).toISOString(),
});

const toAlias = (r: Record<string, unknown>): GraphAlias => ({
  id: String(r.id),
  organizationId: String(r.organization_id),
  entityId: (r.entity_id as string) ?? null,
  siteId: (r.site_id as string) ?? null,
  aliasKind: r.alias_kind as GraphAlias["aliasKind"],
  rawValue: String(r.raw_value),
  normalizedValue: String(r.normalized_value),
  validFrom: r.valid_from ? String(r.valid_from).slice(0, 10) : null,
  validTo: r.valid_to ? String(r.valid_to).slice(0, 10) : null,
  confidence: Number(r.confidence ?? 1),
  sourceDocumentId: (r.source_document_id as string) ?? null,
  sourcePage: r.source_page == null ? null : Number(r.source_page),
  sourceQuote: (r.source_quote as string) ?? null,
  createdAt: new Date(r.created_at as string).toISOString(),
});

const toFinding = (r: Record<string, unknown>): GraphFinding => ({
  id: String(r.id),
  organizationId: String(r.organization_id),
  siteId: (r.site_id as string) ?? null,
  entityId: (r.entity_id as string) ?? null,
  sourceDocumentId: (r.source_document_id as string) ?? null,
  sourceDocumentName: (r.source_document_name as string) ?? null,
  sourcePage: r.source_page == null ? null : Number(r.source_page),
  sourceQuote: (r.source_quote as string) ?? null,
  findingType: r.finding_type as GraphFinding["findingType"],
  contaminant: (r.contaminant as string) ?? null,
  media: (r.media as GraphFinding["media"]) ?? null,
  title: String(r.title ?? ""),
  summary: String(r.summary ?? ""),
  dateFrom: r.date_from ? String(r.date_from).slice(0, 10) : null,
  dateTo: r.date_to ? String(r.date_to).slice(0, 10) : null,
  lat: r.lat == null ? null : Number(r.lat),
  lng: r.lng == null ? null : Number(r.lng),
  confidence: Number(r.confidence ?? 1),
  metadata: (r.metadata as Record<string, unknown>) ?? {},
  createdAt: new Date(r.created_at as string).toISOString(),
});

export const postgresStore: GraphStore = {
  async listSites(organizationId) {
    const rows = await sql`select * from graph_sites where organization_id = ${organizationId}`;
    return rows.map(toSite);
  },
  async getSite(organizationId, id) {
    const r = (await sql`select * from graph_sites where organization_id = ${organizationId} and id = ${id}`)[0];
    return r ? toSite(r) : null;
  },
  async upsertSite(site) {
    await sql`insert into graph_sites (
        id, organization_id, canonical_name, normalized_address, raw_address, parcel_id, normalized_parcel_id,
        lat, lng, bbox, city, region, postal_code, country, metadata, created_at, updated_at
      ) values (
        ${site.id}, ${site.organizationId}, ${site.canonicalName}, ${site.normalizedAddress}, ${site.rawAddress},
        ${site.parcelId}, ${site.normalizedParcelId}, ${site.lat}, ${site.lng}, ${site.bbox ? JSON.stringify(site.bbox) : null}::jsonb,
        ${site.city}, ${site.region}, ${site.postalCode}, ${site.country}, ${JSON.stringify(site.metadata)}::jsonb,
        ${site.createdAt}, ${site.updatedAt}
      )
      on conflict (id) do update set
        canonical_name = excluded.canonical_name,
        normalized_address = coalesce(graph_sites.normalized_address, excluded.normalized_address),
        raw_address = coalesce(graph_sites.raw_address, excluded.raw_address),
        parcel_id = coalesce(graph_sites.parcel_id, excluded.parcel_id),
        normalized_parcel_id = coalesce(graph_sites.normalized_parcel_id, excluded.normalized_parcel_id),
        lat = coalesce(graph_sites.lat, excluded.lat),
        lng = coalesce(graph_sites.lng, excluded.lng),
        bbox = coalesce(graph_sites.bbox, excluded.bbox),
        city = coalesce(graph_sites.city, excluded.city),
        region = coalesce(graph_sites.region, excluded.region),
        postal_code = coalesce(graph_sites.postal_code, excluded.postal_code),
        metadata = excluded.metadata,
        updated_at = excluded.updated_at
      where graph_sites.organization_id = ${site.organizationId}`;
  },
  async listEntities(organizationId) {
    const rows = await sql`select * from graph_entities where organization_id = ${organizationId}`;
    return rows.map(toEntity);
  },
  async getEntity(organizationId, id) {
    const r = (await sql`select * from graph_entities where organization_id = ${organizationId} and id = ${id}`)[0];
    return r ? toEntity(r) : null;
  },
  async upsertEntity(entity) {
    await sql`insert into graph_entities (
        id, organization_id, canonical_name, normalized_name, entity_kind, metadata, created_at, updated_at
      ) values (
        ${entity.id}, ${entity.organizationId}, ${entity.canonicalName}, ${entity.normalizedName},
        ${entity.entityKind}, ${JSON.stringify(entity.metadata)}::jsonb, ${entity.createdAt}, ${entity.updatedAt}
      )
      on conflict (id) do update set
        metadata = excluded.metadata,
        updated_at = excluded.updated_at
      where graph_entities.organization_id = ${entity.organizationId}`;
  },
  async listAliases(organizationId) {
    const rows = await sql`select * from graph_entity_aliases where organization_id = ${organizationId}`;
    return rows.map(toAlias);
  },
  async aliasesFor(organizationId, opts) {
    const rows = await sql`select * from graph_entity_aliases
      where organization_id = ${organizationId}
        and ((${opts.siteId ?? null}::text is not null and site_id = ${opts.siteId ?? null})
          or (${opts.entityId ?? null}::text is not null and entity_id = ${opts.entityId ?? null}))`;
    return rows.map(toAlias);
  },
  async findAlias(organizationId, kind, normalized) {
    const rows = await sql`select * from graph_entity_aliases
      where organization_id = ${organizationId} and alias_kind = ${kind} and normalized_value = ${normalized}`;
    return rows.map(toAlias);
  },
  async insertAlias(alias) {
    const existing = await sql`select id from graph_entity_aliases
      where organization_id = ${alias.organizationId}
        and alias_kind = ${alias.aliasKind}
        and normalized_value = ${alias.normalizedValue}
        and entity_id is not distinct from ${alias.entityId}
        and site_id is not distinct from ${alias.siteId}`;
    if (existing.length) return false;
    await sql`insert into graph_entity_aliases (
        id, organization_id, entity_id, site_id, alias_kind, raw_value, normalized_value,
        valid_from, valid_to, confidence, source_document_id, source_page, source_quote, created_at
      ) values (
        ${alias.id}, ${alias.organizationId}, ${alias.entityId}, ${alias.siteId}, ${alias.aliasKind},
        ${alias.rawValue}, ${alias.normalizedValue}, ${alias.validFrom}, ${alias.validTo}, ${alias.confidence},
        ${alias.sourceDocumentId}, ${alias.sourcePage}, ${alias.sourceQuote}, ${alias.createdAt}
      )`;
    return true;
  },
  async listFindings(organizationId) {
    const rows = await sql`select * from graph_findings where organization_id = ${organizationId}`;
    return rows.map(toFinding);
  },
  async insertFinding(finding) {
    await sql`insert into graph_findings (
        id, organization_id, site_id, entity_id, source_document_id, source_document_name, source_page, source_quote,
        finding_type, contaminant, media, title, summary, date_from, date_to, lat, lng, confidence, metadata, created_at
      ) values (
        ${finding.id}, ${finding.organizationId}, ${finding.siteId}, ${finding.entityId}, ${finding.sourceDocumentId},
        ${finding.sourceDocumentName}, ${finding.sourcePage}, ${finding.sourceQuote}, ${finding.findingType},
        ${finding.contaminant}, ${finding.media}, ${finding.title}, ${finding.summary}, ${finding.dateFrom}, ${finding.dateTo},
        ${finding.lat}, ${finding.lng}, ${finding.confidence}, ${JSON.stringify(finding.metadata)}::jsonb, ${finding.createdAt}
      )
      on conflict (id) do nothing`;
  },
};

export function defaultStore(): GraphStore {
  return postgresStore;
}
