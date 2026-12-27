-- Telligis schema. Organizations own stories; people belong to exactly one
-- organization, as admin or member. Story contents (events, sources) stay in
-- Blob; these tables are the index, the permissions and the small records.

create table if not exists organizations (
  id text primary key,
  name text not null,
  industry text not null,
  plan text not null default 'free' check (plan in ('free', 'solo', 'pro')),
  -- Seats bought on top of what the plan includes.
  extra_seats integer not null default 0 check (extra_seats >= 0),
  created_at timestamptz not null default now()
);

create table if not exists members (
  email text primary key,
  org_id text not null references organizations(id) on delete cascade,
  role text not null check (role in ('admin', 'member')),
  name text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz
);
create index if not exists members_org on members(org_id);

-- One pending invitation per address, since an address joins one organization.
create table if not exists invitations (
  email text primary key,
  org_id text not null references organizations(id) on delete cascade,
  role text not null check (role in ('admin', 'member')),
  invited_by text not null,
  created_at timestamptz not null default now()
);
create index if not exists invitations_org on invitations(org_id);

create table if not exists stories (
  id text primary key,
  org_id text not null references organizations(id) on delete cascade,
  created_by text not null,
  name text not null,
  event_count integer not null default 0,
  position integer,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists stories_org on stories(org_id);

-- Post-it notes. story_id may be a gallery story (sample-...), which has no
-- row in stories, so it is not a foreign key.
create table if not exists notes (
  id text primary key,
  story_id text not null,
  org_id text not null references organizations(id) on delete cascade,
  author text not null,
  lng double precision not null,
  lat double precision not null,
  t_from bigint not null,
  t_to bigint not null,
  body text not null default '',
  color text not null default 'yellow',
  -- Visible to everyone in the organization, not only the author.
  shared boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists notes_story_org on notes(story_id, org_id);

-- Shared links: the frozen view a link opens on.
create table if not exists shared_views (
  id text primary key,
  story_id text not null,
  org_id text references organizations(id) on delete cascade,
  created_by text,
  view jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists shared_views_story on shared_views(story_id);

-- Outreach: one row per company website the operator ran through /outreach.
-- `data` holds what the scan found (company, markets, people, documents),
-- the recipients chosen and the email drafts.
create table if not exists outreach (
  id text primary key,
  url text not null,
  domain text not null,
  company text not null default '',
  status text not null default 'scanned',
  org_id text references organizations(id) on delete set null,
  story_id text,
  view_id text,
  data jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists outreach_domain on outreach(domain);

-- Every outreach email sent, so no address is emailed twice.
create table if not exists outreach_sent (
  email text primary key,
  outreach_id text not null,
  subject text not null,
  sent_at timestamptz not null default now()
);

-- Addresses that unsubscribed from outreach. Checked before every send.
create table if not exists suppressions (
  email text primary key,
  created_at timestamptz not null default now()
);

-- Public stories are listed in Market Reports and open to everyone;
-- superusers edit them. Gallery stories have no organization, so org_id is
-- optional. A deleted gallery story keeps its row as a tombstone so the
-- copy bundled in the repo does not come back.
alter table stories alter column org_id drop not null;
alter table stories add column if not exists public boolean not null default false;
alter table stories add column if not exists subtitle text;
alter table stories add column if not exists region text;
alter table stories add column if not exists blurb text;
alter table stories add column if not exists cover text;
alter table stories add column if not exists accent text;
alter table stories add column if not exists source_count integer not null default 0;
alter table stories add column if not exists deleted boolean not null default false;
create index if not exists stories_public on stories(public) where public;

-- Documents are read once and kept in a library: their events live in Blob
-- (aigis/documents/<id>.json), these rows say who may see them. A story is
-- either a list of documents (story_documents) or a rule (stories.rule =
-- 'organization': every organization and public document of its
-- organization, gathered each time it is opened).
create table if not exists documents (
  id text primary key,
  org_id text references organizations(id) on delete cascade,
  uploaded_by text not null default '',
  name text not null,
  kind text not null,
  bytes integer not null default 0,
  rows integer,
  chunks integer,
  dropped jsonb not null default '{"noTime":0,"noLocation":0,"lowConfidence":0}'::jsonb,
  visibility text not null default 'organization' check (visibility in ('private', 'organization', 'public')),
  event_count integer not null default 0,
  media_key text,
  created_at timestamptz not null default now()
);
create index if not exists documents_org on documents(org_id);

create table if not exists story_documents (
  story_id text not null,
  doc_id text not null references documents(id) on delete cascade,
  position integer not null default 0,
  primary key (story_id, doc_id)
);
create index if not exists story_documents_doc on story_documents(doc_id);

alter table stories add column if not exists rule text;

-- The Solo plan.
alter table organizations drop constraint if exists organizations_plan_check;
alter table organizations add constraint organizations_plan_check check (plan in ('free', 'solo', 'pro'));

-- Firm-scoped private regional graph. Full DDL also lives in
-- db/migrations/20261227_firm_scoped_graph.sql.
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
