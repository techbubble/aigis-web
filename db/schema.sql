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

-- ESA citation substrate: original consultant files stay private, and each
-- document records where the bytes live plus packet metadata. Additive.
alter table documents add column if not exists storage_key text;
alter table documents add column if not exists page_count integer;
alter table documents add column if not exists mime_type text;
alter table documents add column if not exists vendor text;

-- Chunked ingest jobs so 300–1,000+ page EDR/ERIS packets survive the
-- serverless request limit. Status is also mirrored in Blob / .data.
create table if not exists ingest_jobs (
  id text primary key,
  org_id text references organizations(id) on delete cascade,
  created_by text not null default '',
  story_id text,
  status text not null default 'queued' check (status in ('queued', 'running', 'done', 'error')),
  pct integer not null default 0,
  message text not null default '',
  dataset_id text,
  error text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists ingest_jobs_org on ingest_jobs(org_id, created_at desc);
