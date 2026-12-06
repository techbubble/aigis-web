import { randomBytes } from "node:crypto";
import { sql } from "./db";
import type { SharedView } from "./share-types";

const ALPHABET = "abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export function newViewId(): string {
  const b = randomBytes(10);
  return Array.from(b, (x) => ALPHABET[x % ALPHABET.length]).join("");
}

export async function saveView(v: SharedView, orgId: string | null, createdBy: string | null): Promise<void> {
  await sql`insert into shared_views (id, story_id, org_id, created_by, view) values (${v.id}, ${v.datasetId}, ${orgId}, ${createdBy}, ${JSON.stringify(v)}::jsonb)`;
}

export async function loadView(id: string): Promise<SharedView | null> {
  if (!/^[a-zA-Z0-9]{6,20}$/.test(id)) return null;
  const r = (await sql`select view from shared_views where id = ${id}`)[0];
  return r ? (r.view as SharedView) : null;
}

// A shared link opens its story for whoever holds it, so requests made from
// a shared view (briefing, answers, the story itself) carry its id.
export async function viewGrants(viewId: string | null | undefined, storyId: string): Promise<boolean> {
  if (!viewId || !/^[a-zA-Z0-9]{6,20}$/.test(viewId)) return false;
  const r = (await sql`select 1 from shared_views where id = ${viewId} and story_id = ${storyId}`)[0];
  return !!r;
}
