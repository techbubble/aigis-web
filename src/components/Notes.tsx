"use client";

import { useEffect, useRef } from "react";
import { Marker } from "react-map-gl/maplibre";
import { NOTE_COLORS, type Note, type NoteColor } from "@/lib/share-types";

// A slight, stable tilt per note so a board of them reads as paper.
function tilt(id: string) {
  let h = 0;
  for (const c of id) h = (h * 31 + c.charCodeAt(0)) | 0;
  return ((Math.abs(h) % 7) - 3) * 0.6;
}
const month = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
export const noteSpan = (n: Pick<Note, "from" | "to">) => (month(n.from) === month(n.to) ? month(n.from) : `${month(n.from)} to ${month(n.to)}`);

const SHADOW = "0 14px 22px -12px rgba(15,23,42,0.5), 0 1px 2px rgba(15,23,42,0.18)";

// Post-it notes on the map. Each sits with its lower-left corner on the
// place it is about. The reader's own notes can be edited, recolored,
// re-dated to the current window and dragged; notes that came with a shared
// link are read-only and carry their author.
export function NotesLayer({
  notes,
  openId,
  window: win,
  onOpen,
  onChange,
  onDelete,
}: {
  notes: Note[];
  openId: string | null;
  window: [number, number];
  onOpen: (id: string | null) => void;
  onChange: (n: Note) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <>
      {notes.map((n) => {
        const own = !n.author;
        const open = openId === n.id;
        return (
          <Marker
            key={n.id}
            longitude={n.lng}
            latitude={n.lat}
            anchor="bottom-left"
            draggable={own && !open}
            onDragEnd={(e) => onChange({ ...n, lng: e.lngLat.lng, lat: e.lngLat.lat, updatedAt: new Date().toISOString() })}
            onClick={(e) => {
              e.originalEvent.stopPropagation();
              if (!open) onOpen(n.id);
            }}
            style={{ zIndex: open ? 5 : 1 }}
          >
            {open ? <NoteEditor note={n} own={own} window={win} onChange={onChange} onDelete={onDelete} onClose={() => onOpen(null)} /> : <NoteCard note={n} />}
          </Marker>
        );
      })}
    </>
  );
}

function Pin() {
  return <span className="absolute -bottom-1.5 -left-1.5 h-3 w-3 rounded-full border-2 border-white bg-rose-500 shadow-[0_1px_3px_rgba(0,0,0,0.4)]" />;
}

function NoteCard({ note }: { note: Note }) {
  return (
    <div
      className="relative w-[176px] cursor-pointer select-none rounded-[3px] px-3 pb-2 pt-3 text-[12.5px] leading-snug text-slate-900 transition-transform hover:scale-[1.03]"
      style={{ background: NOTE_COLORS[note.color], transform: `rotate(${tilt(note.id)}deg)`, transformOrigin: "bottom left", boxShadow: SHADOW }}
    >
      <div className="absolute inset-x-0 top-0 h-2.5 rounded-t-[3px] bg-black/[0.05]" />
      <p className="line-clamp-5 whitespace-pre-wrap break-words">{note.text.trim() || <span className="italic text-slate-500">Empty note</span>}</p>
      <div className="mt-1.5 truncate text-[10px] text-slate-600">
        {note.author ? `${note.author} · ` : note.shared ? "Team · " : ""}
        {noteSpan(note)}
      </div>
      <Pin />
    </div>
  );
}

function NoteEditor({
  note,
  own,
  window: win,
  onChange,
  onDelete,
  onClose,
}: {
  note: Note;
  own: boolean;
  window: [number, number];
  onChange: (n: Note) => void;
  onDelete: (id: string) => void;
  onClose: () => void;
}) {
  // The map's pan and keyboard handlers are off while a note is open (see
  // MapView's `locked`); scrolling inside the note must not zoom the map.
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const stop = (e: Event) => e.stopPropagation();
    el.addEventListener("wheel", stop);
    return () => el.removeEventListener("wheel", stop);
  }, []);
  const set = (p: Partial<Note>) => onChange({ ...note, ...p, updatedAt: new Date().toISOString() });
  const sameWindow = note.from === win[0] && note.to === win[1];

  return (
    <div ref={ref} className="relative w-[248px] cursor-auto rounded-[3px] text-slate-900" style={{ background: NOTE_COLORS[note.color], boxShadow: SHADOW }}>
      <div className="absolute inset-x-0 top-0 h-2.5 rounded-t-[3px] bg-black/[0.05]" />
      {own ? (
        <textarea
          autoFocus
          value={note.text}
          onChange={(e) => set({ text: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Escape" || (e.key === "Enter" && (e.metaKey || e.ctrlKey))) onClose();
          }}
          placeholder="What do you see here?"
          rows={5}
          maxLength={2000}
          className="block w-full resize-none bg-transparent px-3 pb-1 pt-4 text-[13px] leading-snug outline-none placeholder:text-slate-500"
        />
      ) : (
        <p className="max-h-64 overflow-auto whitespace-pre-wrap break-words px-3 pb-1 pt-4 text-[13px] leading-snug">{note.text}</p>
      )}
      <div className="px-3 pb-2 text-[10px] text-slate-600">
        {note.author ? `${note.author} · ` : ""}
        Shows {noteSpan(note)}
        {own && !sameWindow && (
          <button onClick={() => set({ from: win[0], to: win[1] })} className="ml-1 underline decoration-slate-400 underline-offset-2 hover:text-slate-900">
            use this window
          </button>
        )}
      </div>
      {own && (
        <label className="flex cursor-pointer items-center gap-1.5 px-3 pb-2 text-[11px] text-slate-700">
          <input type="checkbox" checked={!!note.shared} onChange={(e) => set({ shared: e.target.checked })} className="accent-slate-800" />
          Share with my team
        </label>
      )}
      <div className="flex items-center gap-1.5 border-t border-black/10 px-2.5 py-2">
        {own &&
          (Object.keys(NOTE_COLORS) as NoteColor[]).map((c) => (
            <button
              key={c}
              onClick={() => set({ color: c })}
              aria-label={`${c} note`}
              className={`h-4 w-4 rounded-full border ${note.color === c ? "border-slate-800" : "border-black/15"}`}
              style={{ background: NOTE_COLORS[c] }}
            />
          ))}
        <span className="flex-1" />
        {own && (
          <button onClick={() => onDelete(note.id)} className="rounded px-1.5 py-0.5 text-[11px] text-slate-600 hover:bg-black/10 hover:text-slate-900">
            Delete
          </button>
        )}
        <button onClick={onClose} className="rounded bg-slate-900 px-2.5 py-0.5 text-[11px] font-semibold text-white hover:bg-slate-700">
          Done
        </button>
      </div>
      <Pin />
    </div>
  );
}
