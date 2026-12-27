import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { normalizeEsaEvent } from "./normalize";
import { recClassOf, distanceFromParcel, isUndated, isYearOnly } from "./astm";
import type { GeoEvent } from "../types";

const base = (over: Partial<GeoEvent> = {}): GeoEvent => ({
  id: "e1",
  title: "Hit",
  summary: "",
  place: "Austin",
  placeType: "address",
  lat: 30.27,
  lng: -97.74,
  start: "1987-01-01T00:00:00.000Z",
  end: null,
  t: Date.parse("1987-01-01"),
  tEnd: null,
  category: "lust",
  value: null,
  unit: null,
  entities: [],
  confidence: 0.8,
  sourceQuote: "Acme Cleaners 0.12 mi N",
  sourceFile: "edr.pdf",
  geocoder: "source",
  ...over,
});

describe("ESA field adapters", () => {
  it("maps ingest finding and distanceMi onto recClass and distanceMiles", () => {
    const n = normalizeEsaEvent(base({ finding: "REC", distanceMi: 0.12, datePrecision: "year", start: "1987", t: Date.parse("1987-01-01") }));
    assert.equal(n.recClass, "REC");
    assert.equal(n.distanceMiles, 0.12);
    assert.equal(n.yearOnly, true);
    assert.equal(recClassOf(n as GeoEvent), "REC");
    assert.equal(distanceFromParcel(n as GeoEvent, null)?.miles, 0.12);
  });

  it("treats datePrecision unknown as undated", () => {
    const n = normalizeEsaEvent(base({ datePrecision: "unknown", start: "1970-01-01T00:00:00.000Z", t: 0 }));
    assert.equal(isUndated(n as GeoEvent), true);
  });
});
