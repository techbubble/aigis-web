import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { bearingDirection, databaseOf, haversineMiles, isUndated, isYearOnly, recClassOf } from "./astm";
import type { GeoEvent } from "../types";

const base = (over: Partial<GeoEvent> = {}): GeoEvent => ({
  id: "e1",
  title: "Hit",
  summary: "",
  place: "Austin",
  placeType: "address",
  lat: 30.27,
  lng: -97.74,
  start: "1952",
  end: null,
  t: Date.parse("1952-01-01"),
  tEnd: null,
  category: "Sanborn",
  value: null,
  unit: null,
  entities: [],
  confidence: 0.8,
  sourceQuote: "filling station",
  sourceFile: "sanborn.pdf",
  geocoder: "source",
  ...over,
});

describe("ASTM helpers", () => {
  it("measures about 0.5 mile north of a parcel", () => {
    const miles = haversineMiles({ lat: 30, lng: -97 }, { lat: 30 + 0.5 / 69.172, lng: -97 });
    assert.ok(Math.abs(miles - 0.5) < 0.02);
    assert.equal(bearingDirection({ lat: 30, lng: -97 }, { lat: 30.01, lng: -97 }), "N");
  });

  it("reads REC class and database from optional fields or category", () => {
    assert.equal(recClassOf(base({ recClass: "CREC" })), "CREC");
    assert.equal(recClassOf(base({ category: "hrec" })), "HREC");
    assert.equal(databaseOf(base()), "sanborn");
    assert.equal(databaseOf(base({ database: "LUST", category: "other" })), "lust");
  });

  it("treats year-only and undated historical records", () => {
    assert.equal(isYearOnly(base()), true);
    assert.equal(isUndated(base({ undated: true, start: "", t: 0 })), true);
    assert.equal(isUndated(base()), false);
  });
});
