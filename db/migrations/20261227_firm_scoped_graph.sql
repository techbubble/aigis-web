-- Firm-scoped private regional spatio-temporal graph.
-- Every row is owned by organization_id. Application queries must always
-- filter on that column; there is no cross-tenant read path.

create table if not exists graph_sites (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  canonical_name text not null default '',
  normalized_address text,
  raw_address text,
  parcel_id text,
  normalized_parcel_id text,
  lat double precision,
  lng double precision,
  -- Optional [minLng, minLat, maxLng, maxLat] for the parcel or campus.
  bbox jsonb,
  city text,
  region text,
  postal_code text,
  country text not null default 'US',
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists graph_sites_org on graph_sites(organization_id);
create index if not exists graph_sites_org_addr on graph_sites(organization_id, normalized_address);
create index if not exists graph_sites_org_parcel on graph_sites(organization_id, normalized_parcel_id);
create index if not exists graph_sites_org_geo on graph_sites(organization_id, lat, lng);

create table if not exists graph_entities (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  canonical_name text not null,
  normalized_name text not null,
  entity_kind text not null default 'organization'
    check (entity_kind in ('organization', 'person', 'facility', 'llc', 'other')),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists graph_entities_org on graph_entities(organization_id);
create index if not exists graph_entities_org_name on graph_entities(organization_id, normalized_name);

-- Historical names, mismatched street addresses, parcel IDs and LLCs.
-- New evidence is appended as aliases; canonical rows keep their history.
create table if not exists graph_entity_aliases (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  entity_id text references graph_entities(id) on delete cascade,
  site_id text references graph_sites(id) on delete cascade,
  alias_kind text not null check (alias_kind in ('name', 'dba', 'address', 'parcel', 'llc', 'other')),
  raw_value text not null,
  normalized_value text not null,
  valid_from date,
  valid_to date,
  confidence real not null default 1.0,
  source_document_id text,
  source_page integer,
  source_quote text,
  created_at timestamptz not null default now(),
  constraint graph_alias_target check (entity_id is not null or site_id is not null)
);
create index if not exists graph_aliases_org on graph_entity_aliases(organization_id);
create index if not exists graph_aliases_org_norm on graph_entity_aliases(organization_id, alias_kind, normalized_value);
create unique index if not exists graph_aliases_entity_uq
  on graph_entity_aliases(organization_id, entity_id, alias_kind, normalized_value)
  where entity_id is not null;
create unique index if not exists graph_aliases_site_uq
  on graph_entity_aliases(organization_id, site_id, alias_kind, normalized_value)
  where site_id is not null;

create table if not exists graph_findings (
  id text primary key,
  organization_id text not null references organizations(id) on delete cascade,
  site_id text references graph_sites(id) on delete set null,
  entity_id text references graph_entities(id) on delete set null,
  source_document_id text,
  source_document_name text,
  source_page integer,
  source_quote text,
  finding_type text not null default 'other',
  contaminant text,
  media text,
  title text not null default '',
  summary text not null default '',
  date_from date,
  date_to date,
  lat double precision,
  lng double precision,
  confidence real not null default 1.0,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists graph_findings_org on graph_findings(organization_id);
create index if not exists graph_findings_org_site on graph_findings(organization_id, site_id);
create index if not exists graph_findings_org_doc on graph_findings(organization_id, source_document_id);
create index if not exists graph_findings_org_geo on graph_findings(organization_id, lat, lng);
