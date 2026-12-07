import { cache } from "react";
import { randomBytes } from "node:crypto";
import { sql } from "./db";
import { currentUser, isOwner, isSuperAdmin, type User } from "./auth";
import { PLANS, seatLimit, toPlan, type Plan } from "./plans";
import type { Dataset } from "./types";

export type Role = "admin" | "member";
export type Org = { id: string; name: string; industry: string; plan: Plan; extraSeats: number; createdAt: string };
export type Session = { user: User; role: Role | null; org: Org | null; superAdmin: boolean };

const toOrg = (r: Record<string, unknown>): Org => ({
  id: String(r.org_id ?? r.id),
  name: String(r.org_name ?? r.name),
  industry: String(r.industry),
  plan: toPlan(r.plan),
  extraSeats: Number(r.extra_seats ?? 0),
  createdAt: new Date(r.created_at as string).toISOString(),
});

// Who is signed in, their organization and role. Cached for the request.
export const getSession = cache(async (): Promise<Session | null> => {
  const user = await currentUser();
  if (!user) return null;
  const rows = await sql`select m.role, m.name as member_name, o.id as org_id, o.name as org_name, o.industry, o.plan, o.extra_seats, o.created_at
    from members m join organizations o on o.id = m.org_id where m.email = ${user.email}`;
  const r = rows[0];
  const name = (r?.member_name as string | null) || user.name;
  return { user: { ...user, name }, role: r ? (r.role as Role) : null, org: r ? toOrg(r) : null, superAdmin: isSuperAdmin(user.email) };
});

// Public stories are open to everyone. A story with an organization is visible to
// that organization (and to anyone holding a shared link, checked apart).
// Stories from before organizations follow the old owner rule.
export function canView(ds: Pick<Dataset, "id" | "org" | "owner" | "public">, s: Session | null): boolean {
  if (ds.public) return true;
  if (s?.superAdmin) return true;
  if (!ds.org) return isOwner(ds.owner, s?.user ?? null);
  return !!s?.org && s.org.id === ds.org;
}

// Admins edit every story of their organization; members edit the ones
// they created or were added to.
export function canEdit(ds: Pick<Dataset, "id" | "org" | "owner" | "editors" | "public">, s: Session | null): boolean {
  if (!s) return false;
  // Superusers edit every public story and every story without an organization.
  if (s.superAdmin && (ds.public || !ds.org)) return true;
  if (!ds.org) return isOwner(ds.owner, s.user) || (ds.editors ?? []).includes(s.user.id);
  if (!s.org || s.org.id !== ds.org) return false;
  return s.role === "admin" || ds.owner === s.user.id || (ds.editors ?? []).includes(s.user.id);
}

const newId = () => randomBytes(9).toString("base64url");

// First sign-in of an address nobody invited: a new organization, with them as its admin.
export async function createOrg(email: string, name: string, industry: string): Promise<string> {
  const id = newId();
  await sql`insert into organizations (id, name, industry) values (${id}, ${name}, ${industry})`;
  try {
    await sql`insert into members (email, org_id, role) values (${email}, ${id}, 'admin')`;
  } catch (err) {
    await sql`delete from organizations where id = ${id}`;
    throw err;
  }
  return id;
}

// Joins the organization that invited this address, if one did.
export async function acceptInvite(email: string): Promise<boolean> {
  const inv = (await sql`select org_id, role from invitations where email = ${email}`)[0];
  if (!inv) return false;
  await sql`insert into members (email, org_id, role) values (${email}, ${inv.org_id as string}, ${inv.role as string}) on conflict (email) do nothing`;
  await sql`delete from invitations where email = ${email}`;
  return true;
}

export async function touchMember(email: string) {
  await sql`update members set last_seen_at = now() where email = ${email}`;
}

export type MemberRow = { email: string; name: string | null; role: Role; createdAt: string; lastSeenAt: string | null };
export type InviteRow = { email: string; role: Role; invitedBy: string; createdAt: string };

export async function listMembers(orgId: string): Promise<MemberRow[]> {
  const rows = await sql`select email, name, role, created_at, last_seen_at from members where org_id = ${orgId} order by created_at`;
  return rows.map((r) => ({ email: r.email as string, name: (r.name as string) ?? null, role: r.role as Role, createdAt: new Date(r.created_at as string).toISOString(), lastSeenAt: r.last_seen_at ? new Date(r.last_seen_at as string).toISOString() : null }));
}

export async function listInvites(orgId: string): Promise<InviteRow[]> {
  const rows = await sql`select email, role, invited_by, created_at from invitations where org_id = ${orgId} order by created_at`;
  return rows.map((r) => ({ email: r.email as string, role: r.role as Role, invitedBy: r.invited_by as string, createdAt: new Date(r.created_at as string).toISOString() }));
}

export async function seatsUsed(orgId: string): Promise<number> {
  const r = (await sql`select (select count(*) from members where org_id = ${orgId}) + (select count(*) from invitations where org_id = ${orgId}) as n`)[0];
  return Number(r.n);
}

export function seatsFor(org: Org) {
  return seatLimit(org.plan, org.extraSeats);
}

export async function invite(org: Org, email: string, role: Role, by: string): Promise<string | null> {
  const member = (await sql`select org_id from members where email = ${email}`)[0];
  if (member) return member.org_id === org.id ? "Already a member." : "That address already belongs to another organization.";
  const pending = (await sql`select org_id from invitations where email = ${email}`)[0];
  if (pending && pending.org_id !== org.id) return "That address has a pending invitation from another organization.";
  if (!pending && (await seatsUsed(org.id)) >= seatsFor(org)) return `All ${seatsFor(org)} seats are in use. ${org.plan === "pro" ? "Add seats to invite more people." : "Upgrade to Pro to invite your team."}`;
  await sql`insert into invitations (email, org_id, role, invited_by) values (${email}, ${org.id}, ${role}, ${by})
    on conflict (email) do update set role = excluded.role, invited_by = excluded.invited_by, created_at = now()`;
  return null;
}

async function adminCount(orgId: string) {
  return Number((await sql`select count(*) as n from members where org_id = ${orgId} and role = 'admin'`)[0].n);
}

export async function setRole(orgId: string, email: string, role: Role): Promise<string | null> {
  const m = (await sql`select role from members where email = ${email} and org_id = ${orgId}`)[0];
  if (!m) {
    const r = await sql`update invitations set role = ${role} where email = ${email} and org_id = ${orgId} returning email`;
    return r.length ? null : "Not a member of this organization.";
  }
  if (m.role === "admin" && role !== "admin" && (await adminCount(orgId)) <= 1) return "An organization needs at least one admin.";
  await sql`update members set role = ${role} where email = ${email} and org_id = ${orgId}`;
  return null;
}

export async function removeMember(orgId: string, email: string): Promise<string | null> {
  const m = (await sql`select role from members where email = ${email} and org_id = ${orgId}`)[0];
  if (!m) {
    await sql`delete from invitations where email = ${email} and org_id = ${orgId}`;
    return null;
  }
  if (m.role === "admin" && (await adminCount(orgId)) <= 1) return "An organization needs at least one admin.";
  await sql`delete from members where email = ${email} and org_id = ${orgId}`;
  await sql`delete from notes where author = ${email} and org_id = ${orgId} and shared = false`;
  return null;
}

export async function storyCount(orgId: string): Promise<number> {
  return Number((await sql`select count(*) as n from stories where org_id = ${orgId}`)[0].n);
}

export function storyLimit(org: Org | null): number {
  return PLANS[org?.plan ?? "free"].stories;
}

export async function orgPlan(orgId: string): Promise<Plan> {
  return toPlan((await sql`select plan from organizations where id = ${orgId}`)[0]?.plan);
}

// For the Telligis operator.
export async function listOrgs(): Promise<(Org & { members: number; stories: number })[]> {
  const rows = await sql`select o.*, (select count(*) from members m where m.org_id = o.id) as members, (select count(*) from stories s where s.org_id = o.id) as stories from organizations o order by o.created_at desc`;
  return rows.map((r) => ({ ...toOrg(r), members: Number(r.members), stories: Number(r.stories) }));
}

// What the browser is told about the signed-in person.
export type ClientSession = { email: string; name: string; org: { name: string; plan: Plan } | null; role: Role | null; superAdmin: boolean } | null;
export function clientSession(s: Session | null): ClientSession {
  return s ? { email: s.user.email, name: s.user.name, org: s.org ? { name: s.org.name, plan: s.org.plan } : null, role: s.role, superAdmin: s.superAdmin } : null;
}

// The reader of a story, for choosing which documents' events they see.
// `grant`: they hold a shared link to it.
export function viewerOf(s: Session | null, grant = false): import("./documents").Viewer {
  return { email: s?.user.email ?? null, orgId: s?.org?.id ?? null, superuser: !!s?.superAdmin, grant };
}
