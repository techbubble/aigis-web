import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { loadView } from "@/lib/views";
import { loadDataset } from "@/lib/store";
import { inBounds } from "@/components/explorer-state";
import { NOTE_COLORS } from "@/lib/share-types";

export const dynamic = "force-dynamic";

const W = 1200,
  H = 630;
const MAP = { x: 676, y: 48, w: 476, h: 534 };
const month = (t: number) => new Date(t).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
const clip = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
const fonts = Promise.all(["Geist-Regular", "Geist-SemiBold", "Geist-Bold"].map((f) => readFile(path.join(process.cwd(), "assets", "fonts", `${f}.ttf`))));

// Web Mercator y for a latitude, in the same units as longitude degrees.
const mercY = (lat: number) => (Math.log(Math.tan(Math.PI / 4 + (Math.max(-85, Math.min(85, lat)) * Math.PI) / 360)) * 180) / Math.PI;

const MARK = (stroke: string, dot: string) =>
  `data:image/svg+xml;base64,${Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none"><circle cx="16" cy="16" r="14" stroke="${stroke}" stroke-width="1.6"/><ellipse cx="16" cy="16" rx="3.8" ry="14" stroke="${stroke}" stroke-width="1.1" opacity="0.75"/><path d="M2 16h28" stroke="${stroke}" stroke-width="1.1" opacity="0.75"/><circle cx="21" cy="11" r="3" fill="${dot}"/></svg>`,
  ).toString("base64")}`;

// GET /s/<id>/image: the link preview for a shared view. The story, the
// window and the briefing's headline and top findings on the left; the
// events in view, plotted where they sit on the map, on the right.
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const view = await loadView(id);
  const ds = view && (await loadDataset(view.datasetId));
  if (!view || !ds) return new Response("Not found", { status: 404 });

  const [from, to] = view.window;
  const [w, s, e, n] = view.bbox;
  const inView = inBounds(ds.events, view.bbox).filter((ev) => ev.t <= to && (ev.tEnd ?? ev.t) >= from);
  const hl = view.filter.eventIds ? new Set(view.filter.eventIds) : null;
  const color = ds.marker?.color ?? "#1769ff";

  // Fit the region into the map panel, keeping its shape.
  const x0 = w,
    x1 = e,
    y0 = mercY(n),
    y1 = mercY(s);
  const k = Math.min(MAP.w / Math.max(1e-9, x1 - x0), MAP.h / Math.max(1e-9, y0 - y1));
  const ox = (MAP.w - (x1 - x0) * k) / 2,
    oy = (MAP.h - (y0 - y1) * k) / 2;
  const px = (lng: number, lat: number) => [ox + (lng - x0) * k, oy + (y0 - mercY(lat)) * k];

  // Events at the same spot become one dot sized by how many there are, and
  // the busiest places are named, so a sparse view still reads as a map.
  const spots = new Map<string, { x: number; y: number; n: number; lit: number; place: string }>();
  for (const ev of inView) {
    const [x, y] = px(ev.lng, ev.lat);
    const k = `${Math.round(x / 6)}:${Math.round(y / 6)}`;
    const sp = spots.get(k) ?? { x, y, n: 0, lit: 0, place: ev.place.split(",")[0].trim() };
    sp.n++;
    if (!hl || hl.has(ev.id)) sp.lit++;
    spots.set(k, sp);
  }
  const list = [...spots.values()].sort((a, b) => b.n - a.n);
  const rad = (n: number) => Math.min(26, 4.5 + Math.sqrt(n) * 2.2);
  const dots = list
    .slice(0, 1500)
    .reverse()
    .map((sp) => {
      const r = rad(sp.n),
        dim = sp.lit === 0;
      return `<circle cx="${sp.x.toFixed(1)}" cy="${sp.y.toFixed(1)}" r="${(r * 2.2).toFixed(1)}" fill="${color}" opacity="${dim ? 0.04 : 0.14}"/><circle cx="${sp.x.toFixed(1)}" cy="${sp.y.toFixed(1)}" r="${r.toFixed(1)}" fill="${color}" stroke="#ffffff" stroke-width="1.4" opacity="${dim ? 0.25 : 0.92}"/>`;
    });
  const labels: { x: number; y: number; text: string }[] = [];
  for (const sp of list) {
    if (labels.length >= 6) break;
    const lx = sp.x + rad(sp.n) + 6,
      ly = sp.y - 10;
    if (lx > MAP.w - 90 || ly < 8 || ly > MAP.h - 70) continue;
    if (labels.some((l) => Math.abs(l.y - ly) < 24 && Math.abs(l.x - lx) < 150) || labels.some((l) => l.text === sp.place)) continue;
    labels.push({ x: lx, y: ly, text: clip(sp.place, 22) });
  }
  const notes = view.notes.slice(0, 12).map((nt) => {
    const [x, y] = px(nt.lng, nt.lat);
    return `<g transform="translate(${x.toFixed(1)} ${(y - 30).toFixed(1)}) rotate(-4)"><rect width="30" height="30" rx="2" fill="${NOTE_COLORS[nt.color]}"/><rect width="30" height="6" fill="#000" opacity="0.06"/></g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="4" fill="#f43f5e" stroke="#fff" stroke-width="1.5"/>`;
  });
  const grid = Array.from({ length: 9 }, (_, i) => `<path d="M${((i + 1) * MAP.w) / 10} 0V${MAP.h}" stroke="#ffffff" opacity="0.05"/><path d="M0 ${((i + 1) * MAP.h) / 10}H${MAP.w}" stroke="#ffffff" opacity="0.05"/>`).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${MAP.w}" height="${MAP.h}" viewBox="0 0 ${MAP.w} ${MAP.h}"><rect width="${MAP.w}" height="${MAP.h}" fill="#111a2e"/>${grid}${dots.join("")}${notes.join("")}</svg>`;
  const mapUrl = `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`;

  const brief = view.brief;
  const headline = clip(brief?.headline || ds.name, 110);
  const size = headline.length > 80 ? 40 : headline.length > 55 ? 46 : 54;
  const stats = (brief?.findings ?? [])
    .filter((f) => f.metric?.value)
    .slice(0, 2)
    .map((f) => ({ value: clip(f.metric.value, 14), label: clip(f.title, 70), up: f.metric.direction === "up", down: f.metric.direction === "down" }));
  if (!stats.length) {
    stats.push({ value: inView.length.toLocaleString("en-US"), label: "events in this view", up: false, down: false });
    const places = new Set(inView.map((ev) => ev.place)).size;
    stats.push({ value: places.toLocaleString("en-US"), label: places === 1 ? "place" : "places", up: false, down: false });
  }

  const [regular, semibold, bold] = await fonts;
  return new ImageResponse(
    (
      <div style={{ width: W, height: H, display: "flex", background: "#0b1220", color: "#ffffff", fontFamily: "Geist", position: "relative" }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: W, height: H, display: "flex", background: "radial-gradient(circle at 78% 30%, rgba(23,105,255,0.28), rgba(11,18,32,0) 55%)" }} />
        <div style={{ position: "absolute", left: 64, top: 52, width: 576, height: 526, display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={MARK("#ffffff", "#a98bff")} width={40} height={40} alt="" />
            <div style={{ marginLeft: 12, fontSize: 22, fontWeight: 600, letterSpacing: 4.4 }}>TELLIGIS</div>
            <div style={{ marginLeft: 12, fontSize: 18, color: "rgba(255,255,255,0.6)" }}>{view.by ? `Shared by ${clip(view.by, 24)}` : "Shared view"}</div>
          </div>
          <div style={{ marginTop: 34, display: "flex", alignSelf: "flex-start", fontSize: 17, fontWeight: 600, padding: "6px 14px", borderRadius: 999, background: "#1769ff" }}>
            {clip(ds.name, 46)}
          </div>
          <div style={{ marginTop: 18, fontSize: size, lineHeight: 1.08, fontWeight: 700, letterSpacing: -1.2, display: "flex" }}>{headline}</div>
          <div style={{ marginTop: 16, fontSize: 19, color: "rgba(255,255,255,0.65)", display: "flex" }}>
            {month(from)} to {month(to)}
            {view.notes.length ? ` · ${view.notes.length} ${view.notes.length === 1 ? "note" : "notes"}` : ""}
          </div>
          <div style={{ marginTop: "auto", display: "flex", gap: 14 }}>
            {stats.map((st, i) => (
              <div key={i} style={{ width: 281, display: "flex", flexDirection: "column", padding: "14px 18px", borderRadius: 16, background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.16)" }}>
                <div style={{ fontSize: 34, fontWeight: 700, letterSpacing: -0.8, color: st.up ? "#4ade80" : st.down ? "#fb7185" : "#ffffff", display: "flex" }}>{st.value}</div>
                <div style={{ marginTop: 4, fontSize: 15, lineHeight: 1.3, color: "rgba(255,255,255,0.72)", display: "flex" }}>{st.label}</div>
              </div>
            ))}
          </div>
        </div>
        <div style={{ position: "absolute", left: MAP.x, top: MAP.y, width: MAP.w, height: MAP.h, display: "flex", borderRadius: 24, overflow: "hidden", border: "1px solid rgba(255,255,255,0.14)" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={mapUrl} width={MAP.w} height={MAP.h} alt="" />
          {labels.map((l, i) => (
            <div key={i} style={{ position: "absolute", left: l.x, top: l.y, display: "flex", fontSize: 15, fontWeight: 600, color: "rgba(255,255,255,0.9)", textShadow: "0 1px 3px rgba(0,0,0,0.8)" }}>
              {l.text}
            </div>
          ))}
          <div style={{ position: "absolute", right: 16, bottom: 16, display: "flex", fontSize: 15, fontWeight: 600, padding: "7px 13px", borderRadius: 999, background: "rgba(11,18,32,0.75)", border: "1px solid rgba(255,255,255,0.18)" }}>
            Open this view on the map
          </div>
        </div>
      </div>
    ),
    {
      width: W,
      height: H,
      fonts: [
        { name: "Geist", data: regular, weight: 400, style: "normal" },
        { name: "Geist", data: semibold, weight: 600, style: "normal" },
        { name: "Geist", data: bold, weight: 700, style: "normal" },
      ],
      headers: { "cache-control": "public, max-age=31536000, immutable" },
    },
  );
}
