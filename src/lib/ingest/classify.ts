import type { DatePrecision, DocVendor } from "../types";
import type { PageText } from "./parse";

export const PACKET_SECTIONS = [
  "radius_map",
  "orphan_summary",
  "database_hits",
  "city_directory",
  "sanborn",
  "executive_summary",
  "physical_setting",
  "historical",
  "other",
] as const;
export type PacketSection = (typeof PACKET_SECTIONS)[number];

export type ClassifiedPage = PageText & { packetSection: PacketSection; database: string | null };

const SECTION_RULES: { section: PacketSection; database: string | null; re: RegExp }[] = [
  { section: "sanborn", database: "sanborn", re: /\bsanborn\b|\bfire insurance map|\b(?:sanborn|fire insurance)\s+map/i },
  { section: "city_directory", database: "city_directory", re: /\bcity director(?:y|ies)\b|\bcole(?:'s)? directory\b|\bpolk(?:'s)? directory\b|\bhaines directory\b/i },
  { section: "orphan_summary", database: "orphan", re: /\borphan(?:ed)?\s+(?:summary|site|facilit)/i },
  { section: "radius_map", database: null, re: /\bradius\s+map\b|\boverview\s+map\b|\bsite vicinity\b|\b1[\s-]?mile\s+radius\b/i },
  { section: "executive_summary", database: null, re: /\bexecutive summary\b|\bfindings?\s+summary\b/i },
  { section: "physical_setting", database: null, re: /\bphysical setting\b|\bgeologic\b|\bhydrogeolog/i },
  { section: "database_hits", database: "lust", re: /\bLUST\b|\bleaking underground storage|\bLTANKS?\b/i },
  { section: "database_hits", database: "ust", re: /\bUST\b|\bunderground storage tank/i },
  { section: "database_hits", database: "spills", re: /\bspills?\b|\bNY Spills\b|\bhazardous material spill/i },
  { section: "database_hits", database: "dry_cleaner", re: /\bdry[\s-]?clean/i },
  { section: "database_hits", database: "rcra", re: /\bRCRA\b|\bCORRACTS\b|\bTSDF\b/i },
  { section: "database_hits", database: "brownfields", re: /\bbrownfield/i },
  { section: "database_hits", database: "sems", re: /\bSEMS\b|\bCERCLIS\b|\bNPL\b|\bsuperfund\b/i },
  { section: "database_hits", database: "austins", re: /\bAIRS\b|\bFINDS\b|\bECHO\b/i },
  { section: "historical", database: null, re: /\bhistorical\s+(?:topo|aerial|use)\b|\baerial photograph/i },
];

const PACKET_HINT = /\b(?:EDR|ERIS|LightBox|environmental data resources|radius report|database report)\b/i;

export function looksLikeEsaPacket(fileName: string, sampleText: string): boolean {
  return PACKET_HINT.test(fileName) || PACKET_HINT.test(sampleText.slice(0, 8000));
}

export function detectVendor(fileName: string, sampleText: string): DocVendor {
  const hay = `${fileName}\n${sampleText.slice(0, 6000)}`;
  if (/\bEDR\b|environmental data resources|lightbox/i.test(hay) && !/\bERIS\b/i.test(fileName)) return "edr";
  if (/\bERIS\b|environmental risk information/i.test(hay)) return "eris";
  if (/\bphase\s*ii\b|\bphase\s*2\b/i.test(hay)) return "phase2";
  if (/\bphase\s*i\b|\bphase\s*1\b|\bESA\b|\bE1527\b/i.test(hay)) return "phase1";
  if (/\bboring\s+log|\bgeotechnical\b/i.test(hay)) return "boring";
  if (/\bgroundwater\b|\bmonitoring well\b/i.test(hay)) return "groundwater";
  return "other";
}

export function classifyPage(text: string, carried: PacketSection = "other"): { packetSection: PacketSection; database: string | null } {
  const head = text.slice(0, 1500);
  for (const rule of SECTION_RULES) {
    if (rule.re.test(head) || rule.re.test(text.slice(0, 4000))) return { packetSection: rule.section, database: rule.database };
  }
  return { packetSection: carried, database: databaseOf(carried) };
}

function databaseOf(section: PacketSection): string | null {
  if (section === "sanborn") return "sanborn";
  if (section === "city_directory") return "city_directory";
  if (section === "orphan_summary") return "orphan";
  if (section === "database_hits") return "regulatory";
  return null;
}

// Classify every page of an EDR/ERIS packet (or any PDF) before extraction.
// Section labels carry forward until a new heading appears, which matches
// how these packets are bound: a Sanborn appendix runs for many pages.
export function classifyPages(pages: PageText[]): ClassifiedPage[] {
  let carried: PacketSection = "other";
  return pages.map((p) => {
    const hit = classifyPage(p.text, carried);
    if (hit.packetSection !== "other") carried = hit.packetSection;
    return { ...p, packetSection: hit.packetSection, database: hit.database ?? p.database ?? null, section: p.section ?? sectionTitle(hit.packetSection) };
  });
}

function sectionTitle(section: PacketSection): string | null {
  if (section === "other") return null;
  return section.replace(/_/g, " ");
}

export function inferDatePrecision(start: string | null | undefined): DatePrecision {
  if (!start || !String(start).trim()) return "unknown";
  const s = String(start).trim();
  if (/^\d{3,4}$/.test(s) || /^\d{1,4}\s*(BC|BCE)$/i.test(s)) return "year";
  if (/^\d{3,4}-\d{2}$/.test(s)) return "month";
  if (/^\d{3,4}-\d{2}-\d{2}/.test(s) || /^\d{1,2}\/\d{1,2}\/\d{2,4}/.test(s)) return "exact";
  const d = new Date(s);
  if (!Number.isNaN(d.getTime())) {
    if (/^\d{4}$/.test(s)) return "year";
    return "exact";
  }
  if (/\b(19|20)\d{2}\b/.test(s) && !/\b\d{1,2}[/-]\d{1,2}/.test(s)) return "year";
  return "unknown";
}

export function yearFromText(text: string | null | undefined): string | null {
  if (!text) return null;
  const m = /\b((?:18|19|20)\d{2})\b/.exec(text);
  return m ? m[1] : null;
}
