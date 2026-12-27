import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildDocx, extractDocxText } from "./docx";
import { chunkPages, parseFile, parsePdfPages, buildTestPdf } from "./parse";
import { classifyPages, detectVendor, inferDatePrecision, looksLikeEsaPacket } from "./classify";
import { resolveRecordTime } from "./pipeline";

describe("page-aware PDF chunking and citation preservation", () => {
  it("keeps 1-based page numbers, section headers and table context on every chunk", async () => {
    const pdf = buildTestPdf([
      "EXECUTIVE SUMMARY\nSubject property at 100 Main Street.",
      "LEAKING UNDERGROUND STORAGE TANKS\nTable 3 LUST sites\nAcme Cleaners 0.12 mi N 1987 release.",
      "SANBORN MAP 1921\nNorth side occupied by a dry cleaner.",
    ]);
    const pages = await parsePdfPages(pdf);
    assert.equal(pages.length, 3);
    assert.equal(pages[0].page, 1);
    assert.equal(pages[1].page, 2);
    assert.equal(pages[2].page, 3);
    assert.match(pages[1].text, /LUST/);
    assert.ok(pages[1].section);
    assert.ok(pages[1].table);

    const chunks = chunkPages(pages);
    assert.ok(chunks.length >= 3);
    for (const c of chunks) {
      assert.ok(c.page != null && c.page >= 1);
      assert.match(c.text, new RegExp(`\\[page ${c.page}`));
    }
    const lust = chunks.find((c) => c.page === 2);
    assert.ok(lust);
    assert.match(lust!.text, /page 2/);
    if (lust!.section) assert.match(lust!.text, /section:/);
    if (lust!.table) assert.match(lust!.text, /table:/);
  });

  it("parseFile no longer merges PDF pages into one blob", async () => {
    const pdf = buildTestPdf(["Page one findings", "Page two findings"]);
    const parsed = await parseFile("packet.pdf", pdf, "application/pdf");
    assert.equal(parsed.kind, "text");
    if (parsed.kind !== "text") return;
    assert.equal(parsed.pages?.length, 2);
    assert.equal(parsed.pageCount, 2);
    assert.equal(parsed.file.kind, "pdf");
    assert.equal(parsed.pages?.[1].page, 2);
  });
});

describe("DOCX parsing", () => {
  it("extracts paragraph text from a .docx and assigns page indexes", async () => {
    const bytes = buildDocx(["PHASE I ESA", "Historical dry cleaner at 12 Oak Street, listed in 1964.", "No further action letter dated March 1998."]);
    const text = extractDocxText(bytes);
    assert.match(text, /PHASE I ESA/);
    assert.match(text, /dry cleaner/);
    const parsed = await parseFile("prior-phase1.docx", bytes, "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
    assert.equal(parsed.kind, "text");
    if (parsed.kind !== "text") return;
    assert.equal(parsed.file.kind, "docx");
    assert.ok((parsed.pages?.length ?? 0) >= 1);
    assert.equal(parsed.pages?.[0].page, 1);
    assert.match(parsed.text, /Oak Street/);
  });
});

describe("EDR/ERIS section classification", () => {
  it("labels radius map, orphan summary, database hits, city directories and Sanborn maps", () => {
    const pages = classifyPages([
      { page: 1, text: "EDR Radius Map Report\nOverview Map with 1 mile radius" },
      { page: 2, text: "Orphan Summary\nOrphan sites with poor address quality" },
      { page: 3, text: "LUST\nLeaking Underground Storage Tank sites within 0.5 mile" },
      { page: 4, text: "City Directory Report\nPolk Directory listings for Main Street" },
      { page: 5, text: "Sanborn Map 1921\nFire insurance map plate 12" },
    ]);
    assert.equal(pages[0].packetSection, "radius_map");
    assert.equal(pages[1].packetSection, "orphan_summary");
    assert.equal(pages[2].packetSection, "database_hits");
    assert.equal(pages[2].database, "lust");
    assert.equal(pages[3].packetSection, "city_directory");
    assert.equal(pages[3].database, "city_directory");
    assert.equal(pages[4].packetSection, "sanborn");
    assert.equal(pages[4].database, "sanborn");
    assert.equal(detectVendor("EDR_Radius.pdf", "Environmental Data Resources"), "edr");
    assert.equal(detectVendor("ERIS_Report.pdf", "Environmental Risk Information Services"), "eris");
    assert.equal(looksLikeEsaPacket("site.pdf", "LightBox EDR Radius Report"), true);
  });
});

describe("undated and year-only historical records", () => {
  it("retains year-only dates with datePrecision year", () => {
    const r = resolveRecordTime("1964", undefined, "city directory listing");
    assert.equal(r.datePrecision, "year");
    assert.equal(new Date(r.t).getUTCFullYear(), 1964);
    assert.equal(inferDatePrecision("1964"), "year");
  });

  it("retains undated records with datePrecision unknown instead of dropping them", () => {
    const r = resolveRecordTime(null, undefined, "historical dry cleaner, date not reported");
    assert.equal(r.datePrecision, "unknown");
    assert.ok(Number.isFinite(r.t));
    const withDoc = resolveRecordTime(null, "2020-06-15", "orphan site");
    assert.equal(withDoc.datePrecision, "unknown");
    assert.equal(new Date(withDoc.t).getUTCFullYear(), 2020);
  });

  it("keeps month precision", () => {
    const r = resolveRecordTime("1987-03", undefined, undefined);
    assert.equal(r.datePrecision, "month");
    assert.equal(new Date(r.t).getUTCMonth(), 2);
  });
});
