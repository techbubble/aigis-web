"use client";

import { useState } from "react";
import { ASTM_RINGS, type AstmRingId } from "@/lib/esa/astm";
import { parcelCaption } from "@/lib/map/astm-layers";
import type { MapCamera, TargetParcel } from "@/lib/types";

export function TargetParcelPanel({
  parcel,
  stored,
  editable,
  camera,
  rings,
  onRings,
  onSave,
  saving,
  error,
}: {
  parcel: TargetParcel | null;
  stored: boolean;
  editable: boolean;
  camera: MapCamera | null;
  rings: Record<AstmRingId, boolean>;
  onRings: (next: Record<AstmRingId, boolean>) => void;
  onSave: (parcel: TargetParcel) => Promise<void> | void;
  saving?: boolean;
  error?: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [address, setAddress] = useState(parcel?.address ?? "");
  const [parcelId, setParcelId] = useState(parcel?.parcelId ?? "");
  const [lat, setLat] = useState(parcel ? String(parcel.lat) : "");
  const [lng, setLng] = useState(parcel ? String(parcel.lng) : "");
  const [localError, setLocalError] = useState<string | null>(null);

  const toggleForm = () => {
    if (!open) {
      setAddress(parcel?.address ?? "");
      setParcelId(parcel?.parcelId ?? "");
      setLat(parcel ? String(parcel.lat) : "");
      setLng(parcel ? String(parcel.lng) : "");
      setLocalError(null);
    }
    setOpen((v) => !v);
  };

  const useCenter = () => {
    if (!camera) return;
    setLat(camera.latitude.toFixed(6));
    setLng(camera.longitude.toFixed(6));
  };

  const submit = async () => {
    const la = Number(lat);
    const ln = Number(lng);
    if (!Number.isFinite(la) || !Number.isFinite(ln) || Math.abs(la) > 90 || Math.abs(ln) > 180) {
      setLocalError("Enter a latitude between -90 and 90 and a longitude between -180 and 180.");
      return;
    }
    setLocalError(null);
    await onSave({
      lat: la,
      lng: ln,
      ...(address.trim() ? { address: address.trim() } : {}),
      ...(parcelId.trim() ? { parcelId: parcelId.trim() } : {}),
    });
    setOpen(false);
  };

  return (
    <div className="pointer-events-auto w-[min(100%,320px)] rounded-xl border border-line bg-ink/90 p-3 shadow-lg backdrop-blur">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="text-[10px] font-medium uppercase tracking-[0.2em] text-dim">Target parcel</div>
          <div className="mt-0.5 truncate text-sm font-medium text-fog">{parcel ? parcelCaption(parcel, stored) : "Not set"}</div>
          {parcel && (
            <div className="mt-0.5 font-mono text-[10px] text-mist">
              {parcel.lat.toFixed(5)}, {parcel.lng.toFixed(5)}
            </div>
          )}
        </div>
        {editable && (
          <button onClick={toggleForm} className="shrink-0 rounded-md border border-line px-2 py-1 text-[11px] text-mist hover:border-mist/60 hover:text-fog">
            {open ? "Close" : stored ? "Edit" : "Set"}
          </button>
        )}
      </div>

      {parcel && (
        <div className="mt-2 flex flex-wrap gap-1">
          {ASTM_RINGS.map((r) => (
            <button
              key={r.id}
              onClick={() => onRings({ ...rings, [r.id]: !rings[r.id] })}
              className={`rounded-full border px-2 py-0.5 text-[10px] ${rings[r.id] ? "border-transparent text-ink" : "border-line text-mist hover:text-fog"}`}
              style={rings[r.id] ? { background: r.color } : undefined}
              aria-pressed={rings[r.id]}
              title={`${r.label} (${r.miles} mi)`}
            >
              {r.label}
            </button>
          ))}
        </div>
      )}

      {open && editable && (
        <form
          className="mt-3 space-y-2 border-t border-line pt-3"
          onSubmit={(e) => {
            e.preventDefault();
            void submit();
          }}
        >
          <label className="block text-[11px] text-mist">
            Address
            <input value={address} onChange={(e) => setAddress(e.target.value)} className="mt-0.5 w-full rounded-md border border-line bg-ink-2 px-2 py-1.5 text-sm text-fog outline-none focus:border-glow" />
          </label>
          <label className="block text-[11px] text-mist">
            Parcel ID
            <input value={parcelId} onChange={(e) => setParcelId(e.target.value)} className="mt-0.5 w-full rounded-md border border-line bg-ink-2 px-2 py-1.5 text-sm text-fog outline-none focus:border-glow" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <label className="block text-[11px] text-mist">
              Latitude
              <input value={lat} onChange={(e) => setLat(e.target.value)} inputMode="decimal" className="mt-0.5 w-full rounded-md border border-line bg-ink-2 px-2 py-1.5 font-mono text-sm text-fog outline-none focus:border-glow" />
            </label>
            <label className="block text-[11px] text-mist">
              Longitude
              <input value={lng} onChange={(e) => setLng(e.target.value)} inputMode="decimal" className="mt-0.5 w-full rounded-md border border-line bg-ink-2 px-2 py-1.5 font-mono text-sm text-fog outline-none focus:border-glow" />
            </label>
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={useCenter} disabled={!camera} className="rounded-md border border-line px-2 py-1 text-[11px] text-mist hover:text-fog disabled:opacity-50">
              Use map center
            </button>
            <button type="submit" disabled={saving} className="ml-auto rounded-md bg-glow px-3 py-1 text-[11px] font-semibold text-ink hover:opacity-90 disabled:opacity-60">
              {saving ? "Saving" : "Save parcel"}
            </button>
          </div>
          {(localError || error) && <div className="text-[11px] text-rose-600">{localError || error}</div>}
        </form>
      )}
    </div>
  );
}
