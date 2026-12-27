// Firm-scoped private regional graph. Every record carries organizationId
// and is never readable across tenants.

export type GraphEntityKind = "organization" | "person" | "facility" | "llc" | "other";
export type GraphAliasKind = "name" | "dba" | "address" | "parcel" | "llc" | "other";
export type GraphFindingType =
  | "phase_i"
  | "phase_ii"
  | "soil_boring"
  | "groundwater"
  | "plume"
  | "rec"
  | "ust"
  | "other";
export type GraphMedia = "soil" | "groundwater" | "soil_gas" | "sediment" | "other";

export type GraphBBox = [number, number, number, number]; // [minLng, minLat, maxLng, maxLat]

export type GraphSite = {
  id: string;
  organizationId: string;
  canonicalName: string;
  normalizedAddress: string | null;
  rawAddress: string | null;
  parcelId: string | null;
  normalizedParcelId: string | null;
  lat: number | null;
  lng: number | null;
  bbox: GraphBBox | null;
  city: string | null;
  region: string | null;
  postalCode: string | null;
  country: string;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

export type GraphEntity = {
  id: string;
  organizationId: string;
  canonicalName: string;
  normalizedName: string;
  entityKind: GraphEntityKind;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
};

export type GraphAlias = {
  id: string;
  organizationId: string;
  entityId: string | null;
  siteId: string | null;
  aliasKind: GraphAliasKind;
  rawValue: string;
  normalizedValue: string;
  validFrom: string | null;
  validTo: string | null;
  confidence: number;
  sourceDocumentId: string | null;
  sourcePage: number | null;
  sourceQuote: string | null;
  createdAt: string;
};

export type GraphFinding = {
  id: string;
  organizationId: string;
  siteId: string | null;
  entityId: string | null;
  sourceDocumentId: string | null;
  sourceDocumentName: string | null;
  sourcePage: number | null;
  sourceQuote: string | null;
  findingType: GraphFindingType;
  contaminant: string | null;
  media: GraphMedia | null;
  title: string;
  summary: string;
  dateFrom: string | null;
  dateTo: string | null;
  lat: number | null;
  lng: number | null;
  confidence: number;
  metadata: Record<string, unknown>;
  createdAt: string;
};

export type SiteResolveInput = {
  name?: string | null;
  address?: string | null;
  parcelId?: string | null;
  lat?: number | null;
  lng?: number | null;
  city?: string | null;
  region?: string | null;
  postalCode?: string | null;
  bbox?: GraphBBox | null;
  observedAt?: string | null;
  sourceDocumentId?: string | null;
  sourcePage?: number | null;
  sourceQuote?: string | null;
};

export type EntityResolveInput = {
  name: string;
  kind?: GraphEntityKind;
  observedAt?: string | null;
  sourceDocumentId?: string | null;
  sourcePage?: number | null;
  sourceQuote?: string | null;
};

export type FindingInput = {
  title: string;
  summary?: string;
  findingType?: GraphFindingType;
  contaminant?: string | null;
  media?: GraphMedia | null;
  dateFrom?: string | null;
  dateTo?: string | null;
  lat?: number | null;
  lng?: number | null;
  confidence?: number;
  sourceDocumentId?: string | null;
  sourceDocumentName?: string | null;
  sourcePage?: number | null;
  sourceQuote?: string | null;
  metadata?: Record<string, unknown>;
};

export type ExtractedGraphRecord = {
  site: SiteResolveInput;
  entities: EntityResolveInput[];
  finding: FindingInput;
};

export type ResolveScore = {
  score: number;
  reasons: string[];
};

export type ResolvedSite = {
  site: GraphSite;
  created: boolean;
  score: number;
  reasons: string[];
};

export type ResolvedEntity = {
  entity: GraphEntity;
  created: boolean;
  score: number;
  reasons: string[];
};

export type NearbyQuery = {
  lat: number;
  lng: number;
  radiusMeters: number;
};

export type NearbyCitation = {
  documentId: string | null;
  documentName: string | null;
  page: number | null;
  quote: string | null;
};

export type NearbyFinding = {
  finding: GraphFinding;
  distanceMeters: number;
  distanceMiles: number;
  site: GraphSite | null;
  entities: GraphEntity[];
  aliases: GraphAlias[];
  citation: NearbyCitation;
};

export type NearbyResult = {
  origin: { lat: number; lng: number };
  radiusMeters: number;
  radiusMiles: number;
  findings: NearbyFinding[];
};

export type IndexResult = {
  sitesCreated: number;
  sitesLinked: number;
  entitiesCreated: number;
  entitiesLinked: number;
  findingsIndexed: number;
  aliasesRecorded: number;
};

export type GraphViewer = {
  email: string | null;
  orgId: string | null;
  superuser: boolean;
};

export type ResolveOptions = {
  // Same-site clustering tolerance. Default 40 m (~131 ft).
  spatialToleranceMeters?: number;
  siteScoreThreshold?: number;
  entityScoreThreshold?: number;
};

export const DEFAULT_SPATIAL_TOLERANCE_METERS = 40;
export const DEFAULT_SITE_SCORE_THRESHOLD = 0.82;
export const DEFAULT_ENTITY_SCORE_THRESHOLD = 0.86;
export const ASTM_DEFAULT_RADIUS_MILES = 1.0;
