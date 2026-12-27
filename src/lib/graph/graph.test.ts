import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { addressesMatch, normalizeAddress, normalizeOrgName, normalizeParcelId } from "./normalize";
import { resolveEntity, resolveSite } from "./resolve";
import { astmRadiusMeters, haversineMeters, milesToMeters, parseRadius } from "./spatial";
import { createMemoryStore } from "./store";
import { indexRecords, nearbyPriorFindings } from "./engine";
import type { ExtractedGraphRecord } from "./types";

const HOUSTON = { lat: 29.743, lng: -95.392 };

function record(partial: {
  address: string;
  parcelId?: string;
  entities?: string[];
  title: string;
  lat?: number;
  lng?: number;
  date?: string;
  quote?: string;
  page?: number;
  doc?: string;
}): ExtractedGraphRecord {
  return {
    site: {
      address: partial.address,
      parcelId: partial.parcelId ?? null,
      lat: partial.lat ?? HOUSTON.lat,
      lng: partial.lng ?? HOUSTON.lng,
      observedAt: partial.date ?? null,
      sourceDocumentId: partial.doc ?? "doc-1",
      sourcePage: partial.page ?? 4,
      sourceQuote: partial.quote ?? partial.title,
    },
    entities: (partial.entities ?? []).map((name) => ({ name, observedAt: partial.date ?? null, sourceDocumentId: partial.doc ?? "doc-1", sourcePage: partial.page ?? 4 })),
    finding: {
      title: partial.title,
      summary: partial.title,
      findingType: "phase_i",
      dateFrom: partial.date ?? null,
      lat: partial.lat ?? HOUSTON.lat,
      lng: partial.lng ?? HOUSTON.lng,
      sourceDocumentId: partial.doc ?? "doc-1",
      sourceDocumentName: "Phase I ESA",
      sourcePage: partial.page ?? 4,
      sourceQuote: partial.quote ?? partial.title,
    },
  };
}

describe("address normalization", () => {
  it("applies USPS suffixes, directionals and unit stripping", () => {
    const a = normalizeAddress("1200 Westheimer Road, Suite 200, Houston, TX 77006");
    const b = normalizeAddress("1200 Westheimer Rd Ste 200, Houston, Texas 77006");
    assert.equal(a.streetName, "WESTHEIMER RD");
    assert.equal(a.unit, "SUITE 200");
    assert.equal(a.normalized, b.normalized);
    assert.equal(normalizeAddress("45 North Main Street").streetName, "N MAIN ST");
    assert.equal(normalizeAddress("45 N. Main St. #2").unit, "2");
  });

  it("treats street-number ranges as the same site as a number inside the range", () => {
    const range = normalizeAddress("1200-1204 Westheimer Rd, Houston, TX");
    const mid = normalizeAddress("1202 Westheimer Road, Houston, TX");
    const start = normalizeAddress("1200 Westheimer Road, Houston, TX");
    assert.equal(range.streetNumber, 1200);
    assert.equal(range.streetNumberEnd, 1204);
    assert.equal(addressesMatch(range, mid), true);
    assert.equal(addressesMatch(range, start), true);
    assert.equal(addressesMatch(range, normalizeAddress("1300 Westheimer Road, Houston, TX")), false);
  });
});

describe("LLC and parcel normalization", () => {
  it("strips legal suffixes, punctuation and extracts DBA names", () => {
    const a = normalizeOrgName("Westheimer Cleaners, Inc.");
    const b = normalizeOrgName("WESTHEIMER CLEANERS INC");
    const c = normalizeOrgName("Westheimer Holdings LLC d/b/a Westheimer Cleaners");
    assert.equal(a.normalized, "WESTHEIMER CLEANERS");
    assert.equal(a.normalized, b.normalized);
    assert.equal(c.normalized, "WESTHEIMER HOLDINGS");
    assert.equal(c.dbaNormalized, "WESTHEIMER CLEANERS");
    assert.equal(c.kindHint, "llc");
    assert.equal(normalizeOrgName("The Acme Company, L.L.C.").normalized, "ACME");
  });

  it("normalizes parcel IDs across punctuation", () => {
    assert.equal(normalizeParcelId("042-123-004"), "042123004");
    assert.equal(normalizeParcelId("042 123 004"), "042123004");
    assert.equal(normalizeParcelId("042.123.004"), normalizeParcelId("042-123-004"));
  });
});

describe("cross-decade entity resolution", () => {
  it("links mismatched addresses, parcels and LLC names onto one site and entity history", async () => {
    const store = createMemoryStore();
    const org = "org-firm";
    await indexRecords(org, [
      record({
        address: "1200 Westheimer Road, Suite 200, Houston, TX 77006",
        parcelId: "042-123-004",
        entities: ["Westheimer Cleaners, Inc."],
        title: "1994 Phase I ESA",
        date: "1994-06-01",
        page: 12,
        doc: "doc-1994",
      }),
    ], { store });
    await indexRecords(org, [
      record({
        address: "1200-1204 Westheimer Rd, Houston TX",
        entities: ["WESTHEIMER CLEANERS INC"],
        title: "2008 Phase II groundwater",
        date: "2008-03-15",
        page: 7,
        doc: "doc-2008",
      }),
    ], { store });
    await indexRecords(org, [
      record({
        address: "1200 Westheimer Rd Ste 200",
        parcelId: "042123004",
        entities: ["Westheimer Holdings LLC d/b/a Westheimer Cleaners"],
        title: "2019 soil boring PCE",
        date: "2019-11-02",
        page: 3,
        doc: "doc-2019",
      }),
    ], { store });

    const sites = await store.listSites(org);
    const findings = await store.listFindings(org);
    const aliases = await store.listAliases(org);
    assert.equal(sites.length, 1);
    assert.equal(findings.length, 3);
    assert.ok(aliases.some((a) => a.aliasKind === "address" && /Suite 200/i.test(a.rawValue)));
    assert.ok(aliases.some((a) => a.aliasKind === "address" && /1200-1204/.test(a.rawValue)));
    assert.ok(aliases.some((a) => a.aliasKind === "parcel" && a.normalizedValue === "042123004"));
    assert.ok(aliases.some((a) => a.aliasKind === "dba" && a.normalizedValue === "WESTHEIMER CLEANERS"));
    // Canonical history is preserved: the first recorded address stays on the site.
    assert.match(sites[0].rawAddress ?? "", /Suite 200/);
  });

  it("does not collapse unrelated operators that only share a city", async () => {
    const store = createMemoryStore();
    const a = await resolveEntity(store, "org-firm", { name: "Westheimer Cleaners, Inc." });
    const b = await resolveEntity(store, "org-firm", { name: "Gulf Coast Plating LLC" });
    assert.equal(a.created, true);
    assert.equal(b.created, true);
    assert.notEqual(a.entity.id, b.entity.id);
  });
});

describe("organization isolation", () => {
  it("never returns another firm's sites, aliases or findings", async () => {
    const store = createMemoryStore();
    await indexRecords("org-a", [
      record({ address: "1200 Westheimer Road, Houston, TX", entities: ["Alpha LLC"], title: "Firm A Phase I", doc: "a-doc" }),
    ], { store });
    await indexRecords("org-b", [
      record({ address: "1200 Westheimer Road, Houston, TX", entities: ["Alpha LLC"], title: "Firm B Phase I", doc: "b-doc" }),
    ], { store });

    const nearA = await nearbyPriorFindings("org-a", { ...HOUSTON, radiusMeters: astmRadiusMeters(1) }, { email: "a@firm.test", orgId: "org-a", superuser: false }, { store });
    const nearB = await nearbyPriorFindings("org-b", { ...HOUSTON, radiusMeters: astmRadiusMeters(1) }, { email: "b@firm.test", orgId: "org-b", superuser: false }, { store });
    assert.equal(nearA.findings.length, 1);
    assert.equal(nearA.findings[0].finding.title, "Firm A Phase I");
    assert.equal(nearB.findings.length, 1);
    assert.equal(nearB.findings[0].finding.title, "Firm B Phase I");
    assert.equal((await store.listSites("org-a")).length, 1);
    const siteB = (await store.listSites("org-b"))[0];
    const siteA = (await store.listSites("org-a"))[0];
    assert.equal(await store.getSite("org-a", siteB.id), null);
    await assert.rejects(() => store.upsertSite({ ...siteA, organizationId: "org-b" }));
  });
});

describe("spatial radius queries", () => {
  it("defaults to the ASTM 1.0 mile radius and sorts by distance", async () => {
    const store = createMemoryStore();
    const org = "org-firm";
    // ~0.4 mi north, ~0.8 mi east, ~1.6 mi north of the target.
    await indexRecords(org, [
      record({ address: "Near site", title: "0.4 mi boring", lat: HOUSTON.lat + 0.0058, lng: HOUSTON.lng, doc: "n1" }),
      record({ address: "Mid site", title: "0.8 mi well", lat: HOUSTON.lat, lng: HOUSTON.lng + 0.013, doc: "n2" }),
      record({ address: "Far site", title: "1.6 mi plume", lat: HOUSTON.lat + 0.023, lng: HOUSTON.lng, doc: "n3" }),
    ], { store });

    const oneMile = await nearbyPriorFindings(org, { ...HOUSTON, radiusMeters: parseRadius({}) }, viewer(org), { store });
    assert.equal(oneMile.radiusMiles, 1);
    assert.deepEqual(
      oneMile.findings.map((f) => f.finding.title),
      ["0.4 mi boring", "0.8 mi well"],
    );
    assert.ok(oneMile.findings[0].distanceMeters < oneMile.findings[1].distanceMeters);
    assert.equal(oneMile.findings[0].citation.page, 4);
    assert.equal(oneMile.findings[0].citation.documentName, "Phase I ESA");

    const half = await nearbyPriorFindings(org, { ...HOUSTON, radiusMeters: milesToMeters(0.5) }, viewer(org), { store });
    assert.deepEqual(
      half.findings.map((f) => f.finding.title),
      ["0.4 mi boring"],
    );

    const feet = parseRadius({ radiusFeet: 5280 });
    assert.ok(Math.abs(feet - milesToMeters(1)) < 2);
    assert.ok(haversineMeters(HOUSTON, { lat: HOUSTON.lat + 0.0058, lng: HOUSTON.lng }) < milesToMeters(0.5));
  });

  it("clusters coordinates inside the configured meter tolerance when the street matches", async () => {
    const store = createMemoryStore();
    const first = await resolveSite(store, "org-firm", { address: "100 Main Street", lat: 29.76, lng: -95.36 }, { spatialToleranceMeters: 40 });
    const second = await resolveSite(store, "org-firm", { address: "100 Main St", lat: 29.7602, lng: -95.3601 }, { spatialToleranceMeters: 40 });
    assert.equal(first.created, true);
    assert.equal(second.created, false);
    assert.equal(first.site.id, second.site.id);
  });
});

function viewer(orgId: string) {
  return { email: "member@firm.test", orgId, superuser: false };
}
