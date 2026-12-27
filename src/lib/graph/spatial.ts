import { ASTM_DEFAULT_RADIUS_MILES } from "./types";

export const METERS_PER_MILE = 1609.344;
export const METERS_PER_FOOT = 0.3048;
export const FEET_PER_METER = 1 / METERS_PER_FOOT;

const EARTH_RADIUS_M = 6_371_000;

export function milesToMeters(miles: number): number {
  return miles * METERS_PER_MILE;
}

export function feetToMeters(feet: number): number {
  return feet * METERS_PER_FOOT;
}

export function metersToMiles(meters: number): number {
  return meters / METERS_PER_MILE;
}

export function metersToFeet(meters: number): number {
  return meters * FEET_PER_METER;
}

export function astmRadiusMeters(miles = ASTM_DEFAULT_RADIUS_MILES): number {
  return milesToMeters(miles);
}

export function haversineMeters(a: { lat: number; lng: number }, b: { lat: number; lng: number }): number {
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;
  return 2 * EARTH_RADIUS_M * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function withinRadius(
  origin: { lat: number; lng: number },
  point: { lat: number; lng: number },
  radiusMeters: number,
): boolean {
  return haversineMeters(origin, point) <= radiusMeters;
}

// Axis-aligned box that contains the circle, used as a cheap prefilter.
export function bboxForRadius(lat: number, lng: number, radiusMeters: number): { minLat: number; maxLat: number; minLng: number; maxLng: number } {
  const dLat = (radiusMeters / EARTH_RADIUS_M) * (180 / Math.PI);
  const cos = Math.cos(toRad(lat));
  const dLng = dLat / Math.max(0.01, Math.abs(cos));
  return { minLat: lat - dLat, maxLat: lat + dLat, minLng: lng - dLng, maxLng: lng + dLng };
}

export function parseRadius(input: { radiusMeters?: unknown; radiusFeet?: unknown; radiusMiles?: unknown }, fallbackMiles = ASTM_DEFAULT_RADIUS_MILES): number {
  const meters = asPositive(input.radiusMeters);
  if (meters != null) return meters;
  const feet = asPositive(input.radiusFeet);
  if (feet != null) return feetToMeters(feet);
  const miles = asPositive(input.radiusMiles);
  if (miles != null) return milesToMeters(miles);
  return milesToMeters(fallbackMiles);
}

function asPositive(v: unknown): number | null {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : NaN;
  return Number.isFinite(n) && n > 0 ? n : null;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}
