// Deterministic normalization for the messy identifiers environmental
// reports actually use: USPS street lines, parcel APNs, and LLC names that
// change suffix, punctuation and DBA across decades.

export type NormalizedAddress = {
  raw: string;
  normalized: string;
  streetNumber: number | null;
  streetNumberEnd: number | null;
  streetName: string;
  unit: string | null;
  city: string | null;
  region: string | null;
  postalCode: string | null;
};

export type NormalizedOrgName = {
  raw: string;
  normalized: string;
  dba: string | null;
  dbaNormalized: string | null;
  suffix: string | null;
  kindHint: "llc" | "organization" | "other";
};

const STREET_SUFFIX: Record<string, string> = {
  ALLEY: "ALY", ALY: "ALY",
  AVENUE: "AVE", AVE: "AVE", AV: "AVE",
  BOULEVARD: "BLVD", BLVD: "BLVD",
  CIRCLE: "CIR", CIR: "CIR",
  COURT: "CT", CT: "CT",
  DRIVE: "DR", DR: "DR",
  EXPRESSWAY: "EXPY", EXPY: "EXPY",
  FREEWAY: "FWY", FWY: "FWY",
  HIGHWAY: "HWY", HWY: "HWY",
  LANE: "LN", LN: "LN",
  PARKWAY: "PKWY", PKWY: "PKWY",
  PLACE: "PL", PL: "PL",
  PLAZA: "PLZ", PLZ: "PLZ",
  ROAD: "RD", RD: "RD",
  SQUARE: "SQ", SQ: "SQ",
  STREET: "ST", ST: "ST", STR: "ST",
  TERRACE: "TER", TER: "TER",
  TRAIL: "TRL", TRL: "TRL",
  WAY: "WAY",
};

const DIRECTIONAL: Record<string, string> = {
  NORTH: "N", N: "N",
  SOUTH: "S", S: "S",
  EAST: "E", E: "E",
  WEST: "W", W: "W",
  NORTHEAST: "NE", NE: "NE",
  NORTHWEST: "NW", NW: "NW",
  SOUTHEAST: "SE", SE: "SE",
  SOUTHWEST: "SW", SW: "SW",
};

const UNIT_WORDS = new Set(["STE", "SUITE", "UNIT", "APT", "APARTMENT", "FL", "FLOOR", "RM", "ROOM", "BLDG", "BUILDING", "DEPT", "#"]);

const LEGAL_SUFFIXES = [
  "LIMITED LIABILITY COMPANY",
  "LIMITED LIABILITY CO",
  "PROFESSIONAL LIMITED LIABILITY COMPANY",
  "LIMITED PARTNERSHIP",
  "LIMITED LIABILITY PARTNERSHIP",
  "INCORPORATED",
  "CORPORATION",
  "COMPANY",
  "PLLC",
  "LLC",
  "LLP",
  "LP",
  "INC",
  "CORP",
  "LTD",
  "CO",
  "PC",
  "PA",
  "PLC",
];

const DBA_SPLIT = /\s+(?:D\/B\/A|DBA|DOING BUSINESS AS|T\/A|TRADING AS)\s+/i;

export function normalizeParcelId(raw: string | null | undefined): string {
  if (!raw) return "";
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
}

export function extractParcelId(text: string | null | undefined): string | null {
  if (!text) return null;
  const m = /\b(?:APN|PARCEL(?:\s*(?:ID|NO|NUMBER|#))?|PIN|TAX\s*ID|FOLIO)\s*[:#]?\s*([A-Z0-9][A-Z0-9.\-\/ ]{2,40})/i.exec(text);
  return m ? m[1].trim() : null;
}

export function normalizeOrgName(raw: string | null | undefined): NormalizedOrgName {
  const original = (raw ?? "").trim();
  if (!original) return { raw: "", normalized: "", dba: null, dbaNormalized: null, suffix: null, kindHint: "other" };

  const dbaParts = original.split(DBA_SPLIT);
  const primary = dbaParts[0] ?? original;
  const dba = dbaParts.length > 1 ? dbaParts.slice(1).join(" ").trim() : null;

  const stripped = stripLegal(primary);
  const dbaStripped = dba ? stripLegal(dba) : null;
  return {
    raw: original,
    normalized: stripped.normalized,
    dba,
    dbaNormalized: dbaStripped?.normalized || null,
    suffix: stripped.suffix,
    kindHint: stripped.suffix === "LLC" || stripped.suffix === "PLLC" ? "llc" : stripped.normalized ? "organization" : "other",
  };
}

export function normalizeAddress(raw: string | null | undefined): NormalizedAddress {
  const original = (raw ?? "").trim();
  const empty: NormalizedAddress = {
    raw: original,
    normalized: "",
    streetNumber: null,
    streetNumberEnd: null,
    streetName: "",
    unit: null,
    city: null,
    region: null,
    postalCode: null,
  };
  if (!original) return empty;

  const postal = /\b(\d{5})(?:-\d{4})?\b/.exec(original);
  const postalCode = postal ? postal[1] : null;

  const rawParts = original.split(",").map((p) => p.trim()).filter(Boolean);
  const unitFromParts: string[] = [];
  const parts = rawParts.filter((p, i) => {
    if (i === 0) return true;
    const u = stripUnit(p);
    if (u.unit && !u.street) {
      unitFromParts.push(u.unit);
      return false;
    }
    if (/^(STE|SUITE|UNIT|APT|APARTMENT|FL|FLOOR|RM|ROOM|BLDG|BUILDING|#)\b/i.test(p)) {
      unitFromParts.push(p.toUpperCase().replace(/\s+/g, " "));
      return false;
    }
    return true;
  });
  const line1 = parts[0] ?? original;
  let city = parts.length >= 2 ? cleanPlaceToken(parts[1]) : null;
  let region: string | null = null;
  if (parts.length >= 3) {
    region = normalizeRegion(parts[2].replace(/\b\d{5}(?:-\d{4})?\b/, "").trim());
  } else if (parts.length === 2 && city) {
    const split = splitCityRegion(city);
    city = split.city;
    region = split.region;
  }

  const unitInfo = stripUnit(line1);
  if (!unitInfo.unit && unitFromParts[0]) unitInfo.unit = unitFromParts[0];
  const tokens = tokenizeStreet(unitInfo.street);
  const range = parseStreetNumber(tokens[0] ?? "");
  const rest = range ? tokens.slice(1) : tokens;
  const streetName = rest.join(" ");
  const numberLabel = range ? (range.end != null && range.end !== range.start ? `${range.start}-${range.end}` : String(range.start)) : "";
  const normalized = [numberLabel, streetName, city, region, postalCode].filter(Boolean).join(" ").replace(/\s+/g, " ").trim();

  return {
    raw: original,
    normalized,
    streetNumber: range?.start ?? null,
    streetNumberEnd: range?.end ?? range?.start ?? null,
    streetName,
    unit: unitInfo.unit,
    city,
    region,
    postalCode,
  };
}

export function addressesMatch(a: NormalizedAddress, b: NormalizedAddress): boolean {
  if (!a.normalized || !b.normalized) return false;
  if (a.normalized === b.normalized) return true;
  if (!a.streetName || a.streetName !== b.streetName) return false;
  if (a.city && b.city && a.city !== b.city) return false;
  if (a.region && b.region && a.region !== b.region) return false;
  if (a.postalCode && b.postalCode && a.postalCode !== b.postalCode) return false;
  return rangesOverlap(a.streetNumber, a.streetNumberEnd, b.streetNumber, b.streetNumberEnd);
}

export function addressSimilarity(a: NormalizedAddress, b: NormalizedAddress): number {
  if (!a.normalized || !b.normalized) return 0;
  if (a.normalized === b.normalized) return 1;
  if (addressesMatch(a, b)) return 0.94;
  if (a.streetName && a.streetName === b.streetName) {
    const num = rangesOverlap(a.streetNumber, a.streetNumberEnd, b.streetNumber, b.streetNumberEnd) ? 0.35 : 0;
    const city = a.city && b.city && a.city === b.city ? 0.15 : 0;
    return 0.4 + num + city;
  }
  return jaccard(tokensOf(a.normalized), tokensOf(b.normalized));
}

export function orgNameSimilarity(a: NormalizedOrgName, b: NormalizedOrgName): number {
  if (!a.normalized || !b.normalized) return 0;
  if (a.normalized === b.normalized) return 1;
  if (a.dbaNormalized && (a.dbaNormalized === b.normalized || a.dbaNormalized === b.dbaNormalized)) return 0.93;
  if (b.dbaNormalized && (b.dbaNormalized === a.normalized || b.dbaNormalized === a.dbaNormalized)) return 0.93;
  return jaccard(tokensOf(a.normalized), tokensOf(b.normalized));
}

export function inferPage(text: string | null | undefined): number | null {
  if (!text) return null;
  const m = /\b(?:page|pg|p)\.?\s*(\d{1,4})\b/i.exec(text);
  if (!m) return null;
  const n = Number(m[1]);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function stripLegal(name: string): { normalized: string; suffix: string | null } {
  let s = name.toUpperCase().replace(/&/g, " AND ").replace(/[^A-Z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  s = s.replace(/\bL L C\b/g, "LLC").replace(/\bL L P\b/g, "LLP").replace(/\bP L L C\b/g, "PLLC");
  s = s.replace(/^THE\s+/, "");
  let suffix: string | null = null;
  let changed = true;
  while (changed) {
    changed = false;
    for (const cand of LEGAL_SUFFIXES) {
      const re = new RegExp(`(?:^|\\s)${cand}$`);
      if (re.test(s) && s !== cand) {
        suffix = suffix ?? (cand === "LIMITED LIABILITY COMPANY" || cand === "LIMITED LIABILITY CO" ? "LLC" : cand);
        s = s.replace(re, "").trim();
        changed = true;
        break;
      }
    }
  }
  return { normalized: s, suffix };
}

function stripUnit(line: string): { street: string; unit: string | null } {
  const hash = /^(.*?)(?:\s+#\s*|\s+#|#)([A-Z0-9\-]+)\s*$/i.exec(line);
  if (hash) return { street: hash[1].trim(), unit: hash[2].toUpperCase() };
  const re = /^(.*?)(?:,?\s+)(STE|SUITE|UNIT|APT|APARTMENT|FL|FLOOR|RM|ROOM|BLDG|BUILDING)\.?\s*([A-Z0-9\-]+)\s*$/i;
  const m = re.exec(line);
  if (m) return { street: m[1].trim(), unit: `${m[2].toUpperCase()} ${m[3].toUpperCase()}` };
  return { street: line, unit: null };
}

function tokenizeStreet(line: string): string[] {
  return line
    .toUpperCase()
    .replace(/[.]/g, " ")
    .replace(/,/g, " ")
    .replace(/[^A-Z0-9\-\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean)
    .filter((t) => !UNIT_WORDS.has(t))
    .map((t) => DIRECTIONAL[t] ?? STREET_SUFFIX[t] ?? t);
}

function parseStreetNumber(token: string): { start: number; end: number | null } | null {
  const range = /^(\d+)\s*[-–\/]\s*(\d+)$/.exec(token);
  if (range) {
    const a = Number(range[1]);
    const b = Number(range[2]);
    return { start: Math.min(a, b), end: Math.max(a, b) };
  }
  if (/^\d+[A-Z]?$/.test(token)) return { start: Number(token.replace(/[A-Z]$/, "")), end: null };
  return null;
}

function rangesOverlap(a0: number | null, a1: number | null, b0: number | null, b1: number | null): boolean {
  if (a0 == null || b0 == null) return a0 == null && b0 == null;
  const aEnd = a1 ?? a0;
  const bEnd = b1 ?? b0;
  return a0 <= bEnd && b0 <= aEnd;
}

function cleanPlaceToken(s: string): string | null {
  const t = s.toUpperCase().replace(/[^A-Z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  return t || null;
}

function normalizeRegion(s: string): string | null {
  const t = cleanPlaceToken(s);
  if (!t) return null;
  return US_STATE[t] ?? t;
}

function splitCityRegion(token: string): { city: string | null; region: string | null } {
  const parts = token.split(/\s+/);
  if (parts.length >= 2) {
    const last = parts[parts.length - 1];
    const region = US_STATE[last] ?? (last.length === 2 ? last : null);
    if (region) return { city: parts.slice(0, -1).join(" ") || null, region };
    const lastTwo = parts.slice(-2).join(" ");
    if (US_STATE[lastTwo]) return { city: parts.slice(0, -2).join(" ") || null, region: US_STATE[lastTwo] };
  }
  return { city: token, region: US_STATE[token] ?? null };
}

const US_STATE: Record<string, string> = {
  ALABAMA: "AL", ALASKA: "AK", ARIZONA: "AZ", ARKANSAS: "AR", CALIFORNIA: "CA", COLORADO: "CO",
  CONNECTICUT: "CT", DELAWARE: "DE", FLORIDA: "FL", GEORGIA: "GA", HAWAII: "HI", IDAHO: "ID",
  ILLINOIS: "IL", INDIANA: "IN", IOWA: "IA", KANSAS: "KS", KENTUCKY: "KY", LOUISIANA: "LA",
  MAINE: "ME", MARYLAND: "MD", MASSACHUSETTS: "MA", MICHIGAN: "MI", MINNESOTA: "MN", MISSISSIPPI: "MS",
  MISSOURI: "MO", MONTANA: "MT", NEBRASKA: "NE", NEVADA: "NV", "NEW HAMPSHIRE": "NH", "NEW JERSEY": "NJ",
  "NEW MEXICO": "NM", "NEW YORK": "NY", "NORTH CAROLINA": "NC", "NORTH DAKOTA": "ND", OHIO: "OH",
  OKLAHOMA: "OK", OREGON: "OR", PENNSYLVANIA: "PA", "RHODE ISLAND": "RI", "SOUTH CAROLINA": "SC",
  "SOUTH DAKOTA": "SD", TENNESSEE: "TN", TEXAS: "TX", UTAH: "UT", VERMONT: "VT", VIRGINIA: "VA",
  WASHINGTON: "WA", "WEST VIRGINIA": "WV", WISCONSIN: "WI", WYOMING: "WY", "DISTRICT OF COLUMBIA": "DC",
  AL: "AL", AK: "AK", AZ: "AZ", AR: "AR", CA: "CA", CO: "CO", CT: "CT", DE: "DE", FL: "FL", GA: "GA",
  HI: "HI", ID: "ID", IL: "IL", IN: "IN", IA: "IA", KS: "KS", KY: "KY", LA: "LA", ME: "ME", MD: "MD",
  MA: "MA", MI: "MI", MN: "MN", MS: "MS", MO: "MO", MT: "MT", NE: "NE", NV: "NV", NH: "NH", NJ: "NJ",
  NM: "NM", NY: "NY", NC: "NC", ND: "ND", OH: "OH", OK: "OK", OR: "OR", PA: "PA", RI: "RI", SC: "SC",
  SD: "SD", TN: "TN", TX: "TX", UT: "UT", VT: "VT", VA: "VA", WA: "WA", WV: "WV", WI: "WI", WY: "WY", DC: "DC",
};

function tokensOf(s: string): string[] {
  return s.split(/\s+/).filter(Boolean);
}

function jaccard(a: string[], b: string[]): number {
  if (!a.length || !b.length) return 0;
  const A = new Set(a);
  const B = new Set(b);
  let inter = 0;
  for (const x of A) if (B.has(x)) inter++;
  return inter / (A.size + B.size - inter);
}
