import { deleteDataset, loadDataset, saveDataset } from "@/lib/store";
import { themeById } from "@/lib/map/styles";
import { canEdit, canView, getSession, viewerOf } from "@/lib/tenancy";
import { hasFeature } from "@/lib/plans";
import { viewGrants } from "@/lib/views";
import { SHAPE_IDS } from "@/lib/markers";
import { DEFAULT_MARKER, type MarkerShape, type TargetParcel } from "@/lib/types";

export const dynamic = "force-dynamic";

// GET /api/datasets/:id[?via=<shared view id>]  -> the story, for its
// organization, or for anyone holding a shared link to it.
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const session = await getSession();
  const grant = await viewGrants(new URL(req.url).searchParams.get("via"), id);
  const ds = await loadDataset(id, viewerOf(session, grant));
  if (!ds) return Response.json({ error: "Not found" }, { status: 404 });
  if (!canView(ds, session) && !grant) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(ds);
}

// PATCH /api/datasets/:id  { theme?, marker?, name?, subtitle?, contexts?, view?, public?, region?, blurb?, targetParcel? }
// -> Studio save. Editors only; public, region and blurb (the public example card) superusers only.
export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const ds = await loadDataset(id);
  if (!ds) return Response.json({ error: "Not found" }, { status: 404 });
  const user = await getSession();
  if (!user) return Response.json({ error: "Sign in" }, { status: 401 });
  if (!canEdit(ds, user)) return Response.json({ error: "Not allowed" }, { status: 403 });
  const body = (await req.json().catch(() => ({}))) as { theme?: unknown; marker?: unknown; name?: unknown; subtitle?: unknown; contexts?: unknown; view?: unknown; public?: unknown; region?: unknown; blurb?: unknown; targetParcel?: unknown };
  // Publishing a public Phase I example and its card are for superusers.
  const listing = body.public !== undefined || body.region !== undefined || body.blurb !== undefined;
  if (listing && !user.superAdmin) return Response.json({ error: "Not allowed" }, { status: 403 });
  if (typeof body.public === "boolean") ds.public = body.public;
  if (typeof body.region === "string") ds.region = body.region.trim().slice(0, 40) || undefined;
  if (typeof body.blurb === "string") ds.blurb = body.blurb.trim().slice(0, 600) || undefined;
  // Map design (theme, markers, default view) is a Pro feature; public stories without an organization are edited by the Telligis admin.
  const design = body.theme !== undefined || body.marker !== undefined || body.view !== undefined;
  if (design && ds.org && !user.superAdmin && !hasFeature(user.org?.plan, "design")) return Response.json({ error: "Map design is part of Pro.", code: "pro" }, { status: 403 });
  if (typeof body.theme === "string" && themeById(body.theme).id === body.theme) ds.theme = body.theme;
  if (body.marker && typeof body.marker === "object") {
    const m = body.marker as { shape?: unknown; color?: unknown; sizeByValue?: unknown; glow?: unknown; trail?: unknown };
    const shape = SHAPE_IDS.includes(m.shape as MarkerShape) ? (m.shape as MarkerShape) : ds.marker?.shape ?? DEFAULT_MARKER.shape;
    const color = typeof m.color === "string" && /^#[0-9a-f]{6}$/i.test(m.color) ? m.color : ds.marker?.color ?? DEFAULT_MARKER.color;
    ds.marker = {
      shape,
      color,
      sizeByValue: typeof m.sizeByValue === "boolean" ? m.sizeByValue : ds.marker?.sizeByValue ?? true,
      glow: typeof m.glow === "boolean" ? m.glow : ds.marker?.glow ?? true,
      trail: typeof m.trail === "boolean" ? m.trail : ds.marker?.trail ?? false,
    };
  }
  if (typeof body.name === "string" && body.name.trim()) ds.name = body.name.trim().slice(0, 120);
  if (typeof body.subtitle === "string") ds.subtitle = body.subtitle.trim().slice(0, 200) || undefined;
  // Which proposed context topics are on. Only the flags change; topics come from ingest.
  if (Array.isArray(body.contexts) && ds.contexts) {
    const on = new Set(body.contexts.filter((c): c is string => typeof c === "string"));
    ds.contexts = ds.contexts.map((t) => ({ ...t, enabled: on.has(t.id) }));
  }
  // The default camera: center and zoom, nothing else.
  if (body.view && typeof body.view === "object") {
    const v = body.view as { longitude?: unknown; latitude?: unknown; zoom?: unknown };
    if ([v.longitude, v.latitude, v.zoom].every((n) => typeof n === "number" && Number.isFinite(n))) {
      ds.view = { longitude: v.longitude as number, latitude: v.latitude as number, zoom: v.zoom as number };
    }
  }
  // Phase I ESA subject property. Editors set address, parcel id and coordinates.
  if (body.targetParcel !== undefined) {
    const parcel = parseTargetParcel(body.targetParcel);
    if (!parcel) return Response.json({ error: "targetParcel needs a finite lat and lng" }, { status: 400 });
    ds.targetParcel = parcel;
  }
  if (!ds.owner) ds.owner = user.user.id;
  ds.savedAt = new Date().toISOString();
  await saveDataset(ds);
  return Response.json({ ok: true, name: ds.name, subtitle: ds.subtitle ?? null, theme: ds.theme ?? null, marker: ds.marker ?? null, contexts: ds.contexts ?? [], view: ds.view ?? null, public: !!ds.public, region: ds.region ?? null, blurb: ds.blurb ?? null, cover: ds.cover ?? null, savedAt: ds.savedAt, targetParcel: ds.targetParcel ?? null });
}

function parseTargetParcel(raw: unknown): TargetParcel | null {
  if (!raw || typeof raw !== "object") return null;
  const p = raw as { address?: unknown; parcelId?: unknown; lat?: unknown; lng?: unknown };
  const lat = typeof p.lat === "number" ? p.lat : typeof p.lat === "string" ? Number(p.lat) : NaN;
  const lng = typeof p.lng === "number" ? p.lng : typeof p.lng === "string" ? Number(p.lng) : NaN;
  if (!Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;
  const address = typeof p.address === "string" ? p.address.trim().slice(0, 200) : "";
  const parcelId = typeof p.parcelId === "string" ? p.parcelId.trim().slice(0, 80) : "";
  return { lat, lng, ...(address ? { address } : {}), ...(parcelId ? { parcelId } : {}) };
}

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const ds = await loadDataset(id);
  const user = await getSession();
  if (!user) return Response.json({ error: "Sign in" }, { status: 401 });
  if (ds && !canEdit(ds, user)) return Response.json({ error: "Not allowed" }, { status: 403 });
  await deleteDataset(id);
  return Response.json({ ok: true });
}
