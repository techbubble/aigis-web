import type { Brief, BriefSource } from "./ai/brief";
import type { Period } from "./period";
import type { MapCamera } from "./types";

// A Post-it pinned to a place and a span of time. It shows on the map while
// the time window overlaps [from, to].
export const NOTE_COLORS = { yellow: "#fde68a", pink: "#fbcfe8", blue: "#bfdbfe", green: "#bbf7d0" } as const;
export type NoteColor = keyof typeof NOTE_COLORS;
export type Note = {
  id: string;
  lng: number;
  lat: number;
  from: number;
  to: number;
  text: string;
  color: NoteColor;
  createdAt: string;
  updatedAt: string;
  // Shown to everyone in the organization, not only the author.
  shared?: boolean;
  // Set on notes written by someone else (a teammate, or the sender of a
  // shared link), which the reader sees but cannot change.
  author?: string;
};

// Everything a shared link restores: where the map was, which window and
// filter, and the briefing exactly as the sharer read it. The recipient sees
// this frozen view until they move the map or the timeline.
export type SharedView = {
  id: string;
  datasetId: string;
  createdAt: string;
  by?: string;
  camera: MapCamera;
  bbox: [number, number, number, number];
  window: [number, number];
  period?: Period;
  selectedId?: string | null;
  filter: { timeRange: [number, number] | null; categories: string[] | null; placeContains: string | null; eventIds: string[] | null; recClasses?: string[] | null; databases?: string[] | null };
  caption?: string | null;
  contexts: string[];
  brief?: Brief;
  sources?: BriefSource[];
  notes: Note[];
};

const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

// Accepts a note from the browser only in the shape above, trimmed to size.
export function cleanNote(raw: unknown): Note | null {
  const n = raw as Partial<Note> | null;
  if (!n || typeof n !== "object") return null;
  if (typeof n.id !== "string" || !/^[a-zA-Z0-9_-]{4,40}$/.test(n.id)) return null;
  if (!num(n.lng) || !num(n.lat) || Math.abs(n.lat) > 90 || Math.abs(n.lng) > 180) return null;
  if (!num(n.from) || !num(n.to) || n.to < n.from) return null;
  if (typeof n.text !== "string") return null;
  const color = n.color && n.color in NOTE_COLORS ? n.color : "yellow";
  const now = new Date().toISOString();
  return {
    id: n.id,
    lng: n.lng,
    lat: n.lat,
    from: n.from,
    to: n.to,
    text: n.text.slice(0, 2000),
    color,
    createdAt: typeof n.createdAt === "string" ? n.createdAt.slice(0, 40) : now,
    updatedAt: typeof n.updatedAt === "string" ? n.updatedAt.slice(0, 40) : now,
    ...(n.shared === true ? { shared: true } : {}),
    ...(typeof n.author === "string" ? { author: n.author.slice(0, 80) } : {}),
  };
}

export const noteVisible = (n: Note, from: number, to: number) => n.from <= to && n.to >= from;
