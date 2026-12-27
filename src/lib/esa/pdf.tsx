import { Document, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { Brief, BriefCitation, BriefFinding, CitationFlag } from "../ai/brief";
import { REC_CLASS_LABEL } from "./astm";
import { citationLabel } from "./citations";
import type { Dataset, RecClass, TargetParcel } from "../types";

const DISCLAIMER =
  "This document is a briefing aid compiled from project records. It is not a signed Phase I ESA report by an Environmental Professional.";

const s = StyleSheet.create({
  page: {
    paddingTop: 56,
    paddingBottom: 64,
    paddingHorizontal: 56,
    fontFamily: "Times-Roman",
    fontSize: 10.5,
    lineHeight: 1.4,
    color: "#1a1a1a",
  },
  coverKicker: { fontSize: 9, letterSpacing: 1.4, textTransform: "uppercase", color: "#444", marginBottom: 10 },
  coverTitle: { fontFamily: "Times-Bold", fontSize: 20, lineHeight: 1.25, marginBottom: 6 },
  coverSub: { fontSize: 12, marginBottom: 18, color: "#333" },
  coverRule: { borderBottomWidth: 1, borderBottomColor: "#1a1a1a", marginBottom: 16 },
  metaTable: { borderWidth: 1, borderColor: "#1a1a1a", borderBottomWidth: 0, marginBottom: 16 },
  metaRow: { flexDirection: "row", borderBottomWidth: 1, borderBottomColor: "#1a1a1a" },
  metaK: { width: "32%", padding: 6, fontFamily: "Times-Bold", borderRightWidth: 1, borderRightColor: "#1a1a1a", fontSize: 10 },
  metaV: { flex: 1, padding: 6, fontSize: 10 },
  headline: { fontFamily: "Times-Italic", fontSize: 11, marginBottom: 12, lineHeight: 1.4 },
  h1: { fontFamily: "Times-Bold", fontSize: 13, marginTop: 14, marginBottom: 6, textTransform: "uppercase", letterSpacing: 0.4 },
  h2: { fontFamily: "Times-Bold", fontSize: 11, marginTop: 10, marginBottom: 4 },
  p: { marginBottom: 8, textAlign: "justify" },
  muted: { fontSize: 10, color: "#444", marginBottom: 8, fontFamily: "Times-Italic" },
  finding: { borderWidth: 1, borderColor: "#ccc", padding: 8, marginBottom: 8 },
  findingTitle: { fontFamily: "Times-Bold", fontSize: 11, marginBottom: 4 },
  findingMeta: { fontSize: 9.5, marginBottom: 4, color: "#222" },
  cite: { marginTop: 4, paddingLeft: 8, borderLeftWidth: 1.5, borderLeftColor: "#888" },
  citeLabel: { fontSize: 9, fontFamily: "Times-Bold" },
  quote: { fontSize: 9, fontFamily: "Times-Italic", marginTop: 2, color: "#333" },
  flag: { borderWidth: 1, borderColor: "#ccc", padding: 8, marginBottom: 6 },
  flagPath: { fontFamily: "Times-Bold", fontSize: 9.5, marginBottom: 2 },
  flagReason: { fontSize: 10, marginBottom: 2 },
  disclaimerBox: { borderWidth: 1, borderColor: "#1a1a1a", padding: 8, marginTop: 8, marginBottom: 12 },
  disclaimerText: { fontSize: 9, lineHeight: 1.35 },
  footer: {
    position: "absolute",
    bottom: 28,
    left: 56,
    right: 56,
    fontSize: 8,
    color: "#555",
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
  },
  footerNote: { flex: 1, paddingRight: 12 },
});

export type BriefPdfInput = {
  dataset: Pick<Dataset, "id" | "name" | "subtitle" | "targetParcel">;
  brief: Brief;
  citationFlags: CitationFlag[];
  preparedOn?: Date;
};

function recLabel(c: RecClass): string {
  return REC_CLASS_LABEL[c] ?? c;
}

function fmtDate(d: Date): string {
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

function fmtCoord(n: number): string {
  return n.toFixed(6);
}

function parcelOf(ds: BriefPdfInput["dataset"]): TargetParcel | null {
  const p = ds.targetParcel;
  if (p && Number.isFinite(p.lat) && Number.isFinite(p.lng)) return p;
  return null;
}

function dash(v: string | null | undefined): string {
  const t = v?.trim();
  return t ? t : "Not recorded";
}

export function briefPdfFilename(projectName: string): string {
  const slug =
    projectName
      .replace(/[^\w\s-]+/g, "")
      .trim()
      .replace(/\s+/g, "-")
      .slice(0, 80) || "project";
  return `Phase-I-ESA-Briefing-${slug}.pdf`;
}

function Footer() {
  return (
    <View style={s.footer} fixed>
      <Text style={s.footerNote}>{DISCLAIMER}</Text>
      <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </View>
  );
}

function CitationBlock({ citation }: { citation: BriefCitation }) {
  const bits = [citationLabel(citation)];
  if (citation.eventId) bits.push(`Event ${citation.eventId}`);
  return (
    <View style={s.cite}>
      <Text style={s.citeLabel}>{bits.join(" · ")}</Text>
      {citation.quote?.trim() ? <Text style={s.quote}>“{citation.quote.trim()}”</Text> : null}
    </View>
  );
}

function Citations({ citations }: { citations: BriefCitation[] | undefined }) {
  if (!citations?.length) return <Text style={s.muted}>No citation is recorded for this item.</Text>;
  return (
    <View>
      {citations.map((c, i) => (
        <CitationBlock key={`${c.document}-${c.page ?? "x"}-${i}`} citation={c} />
      ))}
    </View>
  );
}

function FindingBlock({ finding, index }: { finding: BriefFinding; index: number }) {
  return (
    <View style={s.finding}>
      <Text style={s.findingTitle}>
        {index + 1}. {finding.title}
      </Text>
      <Text style={s.findingMeta}>
        Distance: {dash(finding.distance)} · Direction: {dash(finding.direction)} · Dates: {dash(finding.dates)} · REC class:{" "}
        {recLabel(finding.recClass)}
        {finding.database?.trim() ? ` · Database: ${finding.database.trim()}` : ""}
      </Text>
      <Text style={s.p}>{finding.summary}</Text>
      <Citations citations={finding.citations} />
    </View>
  );
}

function FindingList({ findings, empty }: { findings: BriefFinding[]; empty: string }) {
  if (!findings.length) return <Text style={s.muted}>{empty}</Text>;
  return (
    <View>
      {findings.map((f, i) => (
        <FindingBlock key={`${f.title}-${i}`} finding={f} index={i} />
      ))}
    </View>
  );
}

function Cover({ dataset, brief, preparedOn }: { dataset: BriefPdfInput["dataset"]; brief: Brief; preparedOn: Date }) {
  const parcel = parcelOf(dataset);
  const rows: [string, string][] = [
    ["Project", dataset.name],
    ["Subject property address", dash(parcel?.address)],
    ["Parcel identifier", dash(parcel?.parcelId)],
    ["Coordinates", parcel ? `${fmtCoord(parcel.lat)}, ${fmtCoord(parcel.lng)}` : "Not recorded"],
    ["Date of briefing", fmtDate(preparedOn)],
    ["Standard", "ASTM E1527-21 Phase I ESA briefing"],
  ];
  return (
    <Page size="LETTER" style={s.page}>
      <Text style={s.coverKicker}>Telligis · Phase I Environmental Site Assessment</Text>
      <Text style={s.coverTitle}>Phase I ESA Briefing</Text>
      <Text style={s.coverSub}>{dataset.name}</Text>
      {dataset.subtitle?.trim() ? <Text style={s.p}>{dataset.subtitle.trim()}</Text> : null}
      <View style={s.coverRule} />
      <View style={s.metaTable}>
        {rows.map(([k, v]) => (
          <View key={k} style={s.metaRow}>
            <Text style={s.metaK}>{k}</Text>
            <Text style={s.metaV}>{v}</Text>
          </View>
        ))}
      </View>
      {brief.headline?.trim() ? <Text style={s.headline}>{brief.headline.trim()}</Text> : null}
      {brief.narrative?.trim() ? <Text style={s.p}>{brief.narrative.trim()}</Text> : null}
      <View style={s.disclaimerBox}>
        <Text style={s.disclaimerText}>{DISCLAIMER}</Text>
        <Text style={[s.disclaimerText, { marginTop: 6 }]}>
          Distances, directions, dates, classifications, and quotations in this briefing are taken from the project records as
          cited. Unresolved citations are listed in the citation-verification appendix.
        </Text>
      </View>
      <Footer />
    </Page>
  );
}

function Body({ brief, citationFlags }: { brief: Brief; citationFlags: CitationFlag[] }) {
  return (
    <Page size="LETTER" style={s.page}>
      <Text style={s.h1}>1. Subject Property</Text>
      <Text style={s.p}>{brief.subjectProperty.summary.trim() || "No subject-property summary is recorded in this briefing."}</Text>
      <Citations citations={brief.subjectProperty.citations} />

      <Text style={s.h1}>2. Adjoining Properties</Text>
      <Text style={s.p}>{brief.adjoiningProperties.summary.trim() || "No adjoining-property summary is recorded in this briefing."}</Text>
      <FindingList findings={brief.adjoiningProperties.findings} empty="No adjoining-property findings are listed in this briefing." />

      <Text style={s.h1}>3. Regulatory Records Review</Text>
      {brief.regulatoryRecords.length === 0 ? (
        <Text style={s.muted}>No regulatory databases are listed in this briefing.</Text>
      ) : (
        brief.regulatoryRecords.map((db, i) => (
          <View key={`${db.database}-${i}`}>
            <Text style={s.h2}>
              3.{i + 1} {db.database}
            </Text>
            <Text style={s.p}>{db.summary.trim() || "No summary is recorded for this database."}</Text>
            <FindingList findings={db.findings} empty="This database was reviewed and no findings are listed." />
          </View>
        ))
      )}

      <Text style={s.h1}>4. Historical Use</Text>
      <Text style={s.p}>{brief.historicalUse.summary.trim() || "No historical-use summary is recorded in this briefing."}</Text>
      <FindingList findings={brief.historicalUse.findings} empty="No historical-use findings are listed in this briefing." />

      <Text style={s.h1}>5. Recognized Environmental Conditions (RECs)</Text>
      <FindingList findings={brief.recs} empty="No RECs are listed in this briefing." />

      <Text style={s.h1}>6. Historical RECs (HRECs)</Text>
      <FindingList findings={brief.hrecs} empty="No HRECs are listed in this briefing." />

      <Text style={s.h1}>7. Controlled RECs (CRECs)</Text>
      <FindingList findings={brief.crecs} empty="No CRECs are listed in this briefing." />

      <Text style={s.h1}>8. De Minimis Conditions</Text>
      <FindingList findings={brief.deMinimis} empty="No de minimis conditions are listed in this briefing." />

      <Text style={s.h1}>9. Data Gaps</Text>
      {brief.dataGaps.length === 0 ? (
        <Text style={s.muted}>No data gaps are listed in this briefing.</Text>
      ) : (
        brief.dataGaps.map((gap, i) => (
          <View key={`gap-${i}`} style={s.finding}>
            <Text style={s.findingTitle}>
              {i + 1}. {gap.description}
            </Text>
            <Citations citations={gap.citations} />
          </View>
        ))
      )}

      <Text style={s.h1}>10. Orphan Sites</Text>
      <FindingList findings={brief.orphanSites} empty="No orphan sites are listed in this briefing." />

      <Text style={s.h1}>Appendix A. Citation Verification</Text>
      {citationFlags.length === 0 ? (
        <Text style={s.p}>Every citation in this briefing resolved to a document or event in the project records.</Text>
      ) : (
        <View>
          <Text style={s.p}>
            The following citations did not resolve to a document or event in the project records. Each item should be checked
            against the source files before this briefing is relied upon.
          </Text>
          {citationFlags.map((flag, i) => (
            <View key={`${flag.path}-${i}`} style={s.flag}>
              <Text style={s.flagPath}>
                {i + 1}. {flag.path}
              </Text>
              <Text style={s.flagReason}>{flag.reason}</Text>
              <CitationBlock citation={flag.citation} />
            </View>
          ))}
        </View>
      )}

      <View style={s.disclaimerBox}>
        <Text style={s.disclaimerText}>{DISCLAIMER}</Text>
      </View>
      <Footer />
    </Page>
  );
}

export function BriefPdfDocument({ dataset, brief, citationFlags, preparedOn = new Date() }: BriefPdfInput) {
  return (
    <Document
      title={`Phase I ESA Briefing — ${dataset.name}`}
      author="Telligis"
      subject="ASTM E1527-21 Phase I ESA briefing aid compiled from project records"
      creator="Telligis"
    >
      <Cover dataset={dataset} brief={brief} preparedOn={preparedOn} />
      <Body brief={brief} citationFlags={citationFlags} />
    </Document>
  );
}

export async function renderBriefPdf(input: BriefPdfInput): Promise<Buffer> {
  return renderToBuffer(<BriefPdfDocument {...input} />);
}
