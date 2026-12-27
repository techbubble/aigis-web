import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BriefSchema, emptyBrief, type Brief } from "../ai/brief";
import type { Dataset, GeoEvent } from "../types";
import { describeEsaEvents, finalizeBrief } from "../ai/brief";
import { attachCitationFlags, validateBrief, verifyBriefCitations } from "./verify";

const event = (over: Partial<GeoEvent> = {}): GeoEvent => ({
  id: "e1",
  title: "LUST listing",
  summary: "Closed LUST case",
  place: "100 Main St",
  placeType: "address",
  lat: 30.27,
  lng: -97.74,
  start: "1998-04-01",
  end: null,
  t: Date.parse("1998-04-01"),
  tEnd: null,
  category: "lust",
  value: null,
  unit: null,
  entities: [],
  confidence: 0.9,
  sourceQuote: "LUST ID 1234 closed 1998",
  sourceFile: "edr.pdf",
  geocoder: "source",
  recClass: "HREC",
  database: "lust",
  page: 12,
  table: "4",
  docId: "doc1",
  ...over,
});

const ds = (): Pick<Dataset, "events" | "sources"> => ({
  events: [event()],
  sources: [{ name: "edr.pdf", kind: "pdf", bytes: 10, docId: "doc1" }],
});

const finding = (over: Partial<Brief["recs"][number]> = {}): Brief["recs"][number] => ({
  title: "Closed LUST",
  summary: "A closed LUST case is listed at the adjoining parcel.",
  recClass: "HREC",
  distance: "0.04 miles",
  direction: "N",
  dates: "1998",
  database: "LUST",
  citations: [{ eventId: "e1", document: "edr.pdf", page: 12, table: "4", section: null, quote: "LUST ID 1234 closed 1998" }],
  ...over,
});

describe("ASTM BriefSchema", () => {
  it("accepts a complete Phase I briefing", () => {
    const brief = emptyBrief("No RECs identified at 100 Main St");
    brief.subjectProperty = { summary: "The subject property is a vacant lot.", citations: [{ eventId: "e1", document: "edr.pdf", page: 12, table: null, section: "1.0", quote: null }] };
    brief.hrecs = [finding()];
    const parsed = BriefSchema.safeParse(brief);
    assert.equal(parsed.success, true);
    assert.equal(validateBrief(brief).ok, true);
  });

  it("rejects a finding without distance, direction, dates or citations", () => {
    const brief = emptyBrief();
    brief.recs = [{ title: "x", summary: "y", recClass: "REC", distance: "", direction: "", dates: "", database: null, citations: [] } as Brief["recs"][number]];
    const parsed = BriefSchema.safeParse(brief);
    assert.equal(parsed.success, false);
  });

  it("rejects an unknown REC class", () => {
    const brief = emptyBrief();
    brief.recs = [finding({ recClass: "maybe" as Brief["recs"][number]["recClass"] })];
    assert.equal(BriefSchema.safeParse(brief).success, false);
  });
});

describe("citation verification", () => {
  it("passes when every citation resolves to an event and page", () => {
    const brief = emptyBrief("HREC identified");
    brief.hrecs = [finding()];
    const result = verifyBriefCitations(brief, ds());
    assert.equal(result.ok, true);
    assert.equal(result.flags.length, 0);
  });

  it("flags a citation whose event id is not in the project", () => {
    const brief = emptyBrief();
    brief.recs = [finding({ citations: [{ eventId: "missing", document: "edr.pdf", page: 12, table: null, section: null, quote: null }] })];
    const result = verifyBriefCitations(brief, ds());
    assert.equal(result.ok, false);
    assert.match(result.flags[0].reason, /No event missing/);
  });

  it("flags a citation whose page does not match the event", () => {
    const brief = emptyBrief();
    brief.hrecs = [finding({ citations: [{ eventId: "e1", document: "edr.pdf", page: 99, table: "4", section: null, quote: null }] })];
    const result = verifyBriefCitations(brief, ds());
    assert.equal(result.ok, false);
    assert.match(result.flags[0].reason, /page 12/);
  });

  it("flags a document/page pair that matches no event", () => {
    const brief = emptyBrief();
    brief.dataGaps = [{ description: "Sanborn 1922 not obtained", citations: [{ eventId: null, document: "sanborn.pdf", page: 3, table: null, section: null, quote: null }] }];
    const result = verifyBriefCitations(brief, ds());
    assert.equal(result.ok, false);
  });

  it("flags a citation with no document name", () => {
    const brief = emptyBrief();
    brief.subjectProperty = { summary: "Vacant lot.", citations: [{ eventId: "e1", document: "  ", page: 12, table: null, section: null, quote: null }] };
    const result = verifyBriefCitations(brief, ds());
    assert.equal(result.ok, false);
    assert.match(result.flags[0].reason, /document name/);
  });

  it("attaches citationFlags onto a copy of the brief", () => {
    const brief = emptyBrief();
    brief.recs = [finding({ citations: [{ eventId: "missing", document: "edr.pdf", page: 12, table: null, section: null, quote: null }] })];
    const attached = attachCitationFlags(brief, ds());
    assert.equal(attached.citationFlags.length, 1);
    assert.equal(attached.headline, brief.headline);
  });
});

describe("brief prompt helpers", () => {
  it("fills narrative from the subject property summary", () => {
    const brief = emptyBrief("RECs identified at 100 Main St");
    brief.narrative = "";
    brief.subjectProperty = { summary: "The subject property is a vacant lot.", citations: [] };
    assert.equal(finalizeBrief(brief).narrative, "The subject property is a vacant lot.");
  });

  it("describes events with distance, direction, database and citation fields", () => {
    const text = describeEsaEvents([event()], {
      events: [event()],
      sources: [{ name: "edr.pdf" }],
      summary: { bbox: [-97.75, 30.26, -97.73, 30.28] },
      targetParcel: { address: "100 Main St", lat: 30.27, lng: -97.74 },
    });
    assert.match(text, /100 Main St/);
    assert.match(text, /id=e1/);
    assert.match(text, /HREC/);
    assert.match(text, /LUST/);
    assert.match(text, /edr\.pdf/);
    assert.match(text, /p\. 12/);
    assert.match(text, /table 4/);
    assert.match(text, /LUST ID 1234 closed 1998/);
  });
});
