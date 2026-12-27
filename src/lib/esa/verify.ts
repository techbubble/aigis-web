import { BriefSchema, type Brief, type BriefCitation, type CitationFlag } from "../ai/brief";
import type { Dataset } from "../types";
import { resolveCitation } from "./citations";

export type VerifyResult = {
  ok: boolean;
  flags: CitationFlag[];
};

function walkCitations(brief: Brief): { path: string; citation: BriefCitation }[] {
  const out: { path: string; citation: BriefCitation }[] = [];
  const add = (path: string, cites: BriefCitation[] | undefined) => {
    (cites ?? []).forEach((c, i) => out.push({ path: `${path}[${i}]`, citation: c }));
  };
  add("subjectProperty.citations", brief.subjectProperty.citations);
  brief.adjoiningProperties.findings.forEach((f, i) => add(`adjoiningProperties.findings[${i}].citations`, f.citations));
  brief.regulatoryRecords.forEach((db, i) => db.findings.forEach((f, j) => add(`regulatoryRecords[${i}].findings[${j}].citations`, f.citations)));
  brief.historicalUse.findings.forEach((f, i) => add(`historicalUse.findings[${i}].citations`, f.citations));
  brief.recs.forEach((f, i) => add(`recs[${i}].citations`, f.citations));
  brief.hrecs.forEach((f, i) => add(`hrecs[${i}].citations`, f.citations));
  brief.crecs.forEach((f, i) => add(`crecs[${i}].citations`, f.citations));
  brief.deMinimis.forEach((f, i) => add(`deMinimis[${i}].citations`, f.citations));
  brief.dataGaps.forEach((g, i) => add(`dataGaps[${i}].citations`, g.citations));
  brief.orphanSites.forEach((f, i) => add(`orphanSites[${i}].citations`, f.citations));
  return out;
}

export function validateBrief(raw: unknown): { ok: true; brief: Brief } | { ok: false; error: string } {
  const parsed = BriefSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  return { ok: true, brief: parsed.data };
}

// Flags any briefing claim whose citation does not resolve to an actual event or page in the project.
export function verifyBriefCitations(brief: Brief, ds: Pick<Dataset, "events" | "sources">): VerifyResult {
  const flags: CitationFlag[] = [];
  for (const { path, citation } of walkCitations(brief)) {
    if (!citation.document?.trim()) {
      flags.push({ path, citation, reason: "Citation is missing a document name" });
      continue;
    }
    const resolved = resolveCitation(ds, citation);
    if (!resolved.ok) flags.push({ path, citation, reason: resolved.reason });
  }
  return { ok: flags.length === 0, flags };
}

export function attachCitationFlags(brief: Brief, ds: Pick<Dataset, "events" | "sources">): Brief & { citationFlags: CitationFlag[] } {
  const { flags } = verifyBriefCitations(brief, ds);
  return { ...brief, citationFlags: flags };
}
