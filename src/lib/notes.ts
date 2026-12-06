import { sql } from "./db";
import { cleanNote, type Note } from "./share-types";

const MAX = 500;

const toNote = (r: Record<string, unknown>, me: string): Note => ({
  id: r.id as string,
  lng: Number(r.lng),
  lat: Number(r.lat),
  from: Number(r.t_from),
  to: Number(r.t_to),
  text: r.body as string,
  color: (r.color as Note["color"]) ?? "yellow",
  createdAt: new Date(r.created_at as string).toISOString(),
  updatedAt: new Date(r.updated_at as string).toISOString(),
  ...(r.shared ? { shared: true } : {}),
  ...(r.author !== me ? { author: (r.author_name as string) || (r.author as string).split("@")[0] } : {}),
});

// The reader's own notes on a story plus the ones teammates shared with the
// organization. Teammates' notes carry their author and are read-only.
export async function loadNotes(storyId: string, orgId: string, email: string): Promise<Note[]> {
  const rows = await sql`select n.*, m.name as author_name from notes n left join members m on m.email = n.author
    where n.story_id = ${storyId} and n.org_id = ${orgId} and (n.author = ${email} or n.shared) order by n.created_at`;
  return rows.map((r) => toNote(r, email));
}

// Replaces the reader's own notes on a story with the given set.
export async function saveNotes(storyId: string, orgId: string, email: string, raw: unknown[]): Promise<Note[]> {
  const notes = raw.slice(0, MAX).flatMap((n) => {
    const c = cleanNote(n);
    return c && !c.author ? [c] : [];
  });
  const ids = notes.map((n) => n.id);
  await sql`delete from notes where story_id = ${storyId} and org_id = ${orgId} and author = ${email} and not (id = any(${ids}))`;
  for (const n of notes) {
    await sql`insert into notes (id, story_id, org_id, author, lng, lat, t_from, t_to, body, color, shared, created_at, updated_at)
      values (${n.id}, ${storyId}, ${orgId}, ${email}, ${n.lng}, ${n.lat}, ${n.from}, ${n.to}, ${n.text}, ${n.color}, ${!!n.shared}, ${n.createdAt}, ${n.updatedAt})
      on conflict (id) do update set lng = excluded.lng, lat = excluded.lat, t_from = excluded.t_from, t_to = excluded.t_to, body = excluded.body,
        color = excluded.color, shared = excluded.shared, updated_at = excluded.updated_at
      where notes.author = ${email}`;
  }
  return loadNotes(storyId, orgId, email);
}
