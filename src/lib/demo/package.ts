import type { Brief } from "../ai/brief";
import { buildTestPdf } from "../ingest/parse";
import { normalizeEsaEvent } from "../esa/normalize";
import type { Dataset, GeoEvent, OrphanSite } from "../types";

export const DEMO_ID = "demo-phase-i";
export const DEMO_DOC_ID = "demo-edr";
export const DEMO_PDF_NAME = "EDR-Radius-Map-1840-W-Fulton.pdf";

export const DEMO_PAGES = [
  "EDR RADIUS MAP REPORT\nSubject property: 1840 W Fulton Street, Chicago, IL\nParcel 17-07-226-014\nSample environmental records for a Phase I site review.",
  "TABLE 3 LEAKING UNDERGROUND STORAGE TANKS\nAcme Cleaners, 1812 W Fulton St, 0.12 mi N\n1987 gasoline release. Case closed 1994 with residual contamination noted.\nLUST ID 1987-4412.",
  "DRY CLEANERS\nFulton Street Cleaners, 1840 W Fulton Street, subject property\nCity directory listing 1968-1984. Chlorinated solvent use reported.",
  "SPILLS\nERNS spill 12 May 2003, 0.04 mi E adjoining alley\n55 gallons mineral spirits released during drum transfer.",
  "SANBORN MAP 1921\nPlate 12. North half of subject occupied by a dry cleaner and boiler house.\nSouth half vacant industrial yard.",
  "CITY DIRECTORY REPORT\n1958 Polk Directory: 1840 W Fulton - Fulton Street Cleaners\n1973: same occupant. 1991: warehouse / light assembly.",
  "ORPHAN SUMMARY\nUnmapped listing: Former Acme Solvents, address incomplete, Chicago IL\nPoor geocode quality. Listed on the state hazardous waste inventory.",
  "PRIOR PHASE I ESA 2014\nRecognized Environmental Condition: historical dry cleaning on the subject property.\nHREC: closed LUST at 1812 W Fulton with residual groundwater impact.",
];

const t = (iso: string) => Date.parse(iso);

function event(partial: Partial<GeoEvent> & Pick<GeoEvent, "id" | "title" | "place" | "lat" | "lng" | "start" | "category" | "sourceQuote" | "page" | "database" | "recClass">): GeoEvent {
  return normalizeEsaEvent({
    summary: partial.summary ?? partial.title,
    placeType: "address",
    end: null,
    t: t(partial.start.length === 4 ? `${partial.start}-01-01` : partial.start),
    tEnd: null,
    value: null,
    unit: null,
    entities: partial.entities ?? [],
    confidence: 0.92,
    sourceFile: DEMO_PDF_NAME,
    geocoder: "source",
    docId: DEMO_DOC_ID,
    direction: partial.direction ?? null,
    distanceMiles: partial.distanceMiles ?? null,
    table: partial.table ?? null,
    section: partial.section ?? null,
    datePrecision: partial.datePrecision ?? (partial.start.length === 4 ? "year" : "exact"),
    ...partial,
  }) as GeoEvent;
}

export function demoPdfBytes(): Uint8Array {
  return buildTestPdf(DEMO_PAGES);
}

export function demoOrphans(): OrphanSite[] {
  return [
    {
      id: "orphan-1",
      title: "Former Acme Solvents orphan listing",
      summary: "State hazardous waste inventory lists Former Acme Solvents with an incomplete Chicago address.",
      place: "Chicago, IL (address incomplete)",
      sourceFile: DEMO_PDF_NAME,
      sourceQuote: "Unmapped listing: Former Acme Solvents, address incomplete, Chicago IL",
      docId: DEMO_DOC_ID,
      page: 7,
      table: "Orphan Summary",
      section: "ORPHAN SUMMARY",
      database: "orphan",
      recClass: "unreviewed",
      datePrecision: "unknown",
      start: null,
    },
  ];
}

export function demoDataset(): Dataset {
  const events: GeoEvent[] = [
    event({
      id: "e-subject",
      title: "Historical dry cleaner on the subject property",
      summary: "City directories list Fulton Street Cleaners at 1840 W Fulton from 1968 to 1984.",
      place: "1840 W Fulton Street, Chicago, IL",
      lat: 41.8864,
      lng: -87.6712,
      start: "1968",
      category: "dry_cleaners",
      sourceQuote: "Fulton Street Cleaners, 1840 W Fulton Street, subject property",
      page: 3,
      database: "dry_cleaners",
      recClass: "REC",
      distanceMiles: 0,
      direction: "on site",
      table: "Dry Cleaners",
      section: "DRY CLEANERS",
      entities: ["Fulton Street Cleaners"],
    }),
    event({
      id: "e-lust",
      title: "Closed LUST at adjoining Acme Cleaners",
      summary: "1987 gasoline release 0.12 mile north; case closed 1994 with residual contamination noted.",
      place: "1812 W Fulton Street, Chicago, IL",
      lat: 41.8881,
      lng: -87.6714,
      start: "1987",
      category: "lust",
      sourceQuote: "Acme Cleaners, 1812 W Fulton St, 0.12 mi N",
      page: 2,
      database: "lust",
      recClass: "HREC",
      distanceMiles: 0.12,
      direction: "N",
      table: "Table 3",
      section: "TABLE 3 LEAKING UNDERGROUND STORAGE TANKS",
      entities: ["Acme Cleaners"],
    }),
    event({
      id: "e-spill",
      title: "2003 mineral spirits spill in adjoining alley",
      summary: "ERNS reports 55 gallons of mineral spirits released during drum transfer.",
      place: "Alley east of 1840 W Fulton Street, Chicago, IL",
      lat: 41.8864,
      lng: -87.6704,
      start: "2003-05-12",
      category: "spills",
      sourceQuote: "ERNS spill 12 May 2003, 0.04 mi E adjoining alley",
      page: 4,
      database: "spills",
      recClass: "de_minimis",
      distanceMiles: 0.04,
      direction: "E",
      table: "Spills",
      section: "SPILLS",
      datePrecision: "exact",
    }),
    event({
      id: "e-sanborn",
      title: "1921 Sanborn shows dry cleaner and boiler house",
      summary: "Sanborn plate 12 maps a dry cleaner and boiler house on the north half of the subject property.",
      place: "1840 W Fulton Street, Chicago, IL",
      lat: 41.8867,
      lng: -87.6709,
      start: "1921",
      category: "sanborn",
      sourceQuote: "North half of subject occupied by a dry cleaner and boiler house.",
      page: 5,
      database: "sanborn",
      recClass: "REC",
      distanceMiles: 0,
      direction: "on site",
      table: "Plate 12",
      section: "SANBORN MAP 1921",
    }),
    event({
      id: "e-directory",
      title: "City directory occupant history",
      summary: "Polk directories list Fulton Street Cleaners in 1958 and 1973, then warehouse use in 1991.",
      place: "1840 W Fulton Street, Chicago, IL",
      lat: 41.8862,
      lng: -87.6715,
      start: "1958",
      category: "city_directory",
      sourceQuote: "1958 Polk Directory: 1840 W Fulton - Fulton Street Cleaners",
      page: 6,
      database: "city_directory",
      recClass: "REC",
      distanceMiles: 0,
      direction: "on site",
      table: "City Directory",
      section: "CITY DIRECTORY REPORT",
    }),
    event({
      id: "e-crec",
      title: "Engineering control on residual LUST groundwater",
      summary: "Prior Phase I records a closed LUST with residual groundwater impact remaining under an engineering control.",
      place: "1812 W Fulton Street, Chicago, IL",
      lat: 41.8881,
      lng: -87.6714,
      start: "2014",
      category: "phase1",
      sourceQuote: "HREC: closed LUST at 1812 W Fulton with residual groundwater impact.",
      page: 8,
      database: "lust",
      recClass: "CREC",
      distanceMiles: 0.12,
      direction: "N",
      table: "Prior Phase I",
      section: "PRIOR PHASE I ESA 2014",
    }),
  ];

  return {
    id: DEMO_ID,
    name: "1840 W Fulton Street, Chicago",
    subtitle: "Sample site · click a finding to open its source page",
    createdAt: "2026-12-01T00:00:00.000Z",
    public: true,
    targetParcel: { address: "1840 W Fulton Street, Chicago, IL", parcelId: "17-07-226-014", lat: 41.8864, lng: -87.6712 },
    view: { longitude: -87.6712, latitude: 41.8864, zoom: 13.6 },
    sources: [
      {
        name: DEMO_PDF_NAME,
        kind: "pdf",
        bytes: demoPdfBytes().byteLength,
        docId: DEMO_DOC_ID,
        visibility: "public",
        pageCount: DEMO_PAGES.length,
        mimeType: "application/pdf",
        vendor: "edr",
        fileStored: true,
        storageKey: "demo/phase-i.pdf",
      },
    ],
    events,
    orphans: demoOrphans(),
    summary: {
      count: events.length,
      tMin: Math.min(...events.map((e) => e.t)),
      tMax: Math.max(...events.map((e) => e.t)),
      categories: [
        { name: "dry_cleaners", count: 1 },
        { name: "lust", count: 1 },
        { name: "spills", count: 1 },
        { name: "sanborn", count: 1 },
        { name: "city_directory", count: 1 },
        { name: "phase1", count: 1 },
      ],
      topPlaces: [{ name: "1840 W Fulton Street, Chicago, IL", count: 3 }],
      bbox: [-87.672, 41.886, -87.67, 41.889],
      dropped: { noTime: 0, noLocation: 1, lowConfidence: 0 },
    },
  };
}

const cite = (eventId: string, page: number, quote: string, table: string | null = null) => ({
  eventId,
  document: DEMO_PDF_NAME,
  page,
  table,
  section: null,
  quote,
});

export function demoBrief(): Brief {
  return {
    headline: "1840 W Fulton Street: past dry cleaning on this property is a serious environmental risk. A closed leaking fuel tank next door still has leftover groundwater contamination.",
    narrative: "This sample summary is compiled from the radius packet for 1840 W Fulton Street, Chicago. It helps the reviewer; it is not a signed Environmental Professional opinion.",
    subjectProperty: {
      summary: "The subject property is the industrial parcel at 1840 W Fulton Street (parcel 17-07-226-014). Directories and the 1921 Sanborn map show dry-cleaning occupancy.",
      citations: [cite("e-subject", 3, "Fulton Street Cleaners, 1840 W Fulton Street, subject property", "Dry Cleaners")],
    },
    adjoiningProperties: {
      summary: "Adjoining records include a closed LUST 0.12 mile north and a 2003 spill 0.04 mile east.",
      findings: [
        {
          title: "Closed LUST at 1812 W Fulton",
          summary: "A 1987 gasoline release was closed in 1994 with residual contamination noted.",
          recClass: "HREC",
          distance: "0.12 miles",
          direction: "N",
          dates: "1987",
          database: "LUST",
          citations: [cite("e-lust", 2, "Acme Cleaners, 1812 W Fulton St, 0.12 mi N", "Table 3")],
        },
      ],
    },
    regulatoryRecords: [
      {
        database: "LUST",
        summary: "Two LUST-related records fall inside the 0.5 mile search distance: the 1987 release and the 2014 controlled residual.",
        findings: [
          {
            title: "Acme Cleaners LUST",
            summary: "Case closed 1994; residual groundwater impact is noted in the 2014 prior Phase I.",
            recClass: "HREC",
            distance: "0.12 miles",
            direction: "N",
            dates: "1987",
            database: "LUST",
            citations: [cite("e-lust", 2, "1987 gasoline release. Case closed 1994 with residual contamination noted.", "Table 3")],
          },
        ],
      },
      {
        database: "Dry cleaners",
        summary: "The subject property is listed as a dry cleaner.",
        findings: [
          {
            title: "Fulton Street Cleaners",
            summary: "Chlorinated solvent use is reported for the subject occupancy.",
            recClass: "REC",
            distance: "0.00 miles",
            direction: "on site",
            dates: "1968-1984",
            database: "Dry cleaners",
            citations: [cite("e-subject", 3, "City directory listing 1968-1984. Chlorinated solvent use reported.", "Dry Cleaners")],
          },
        ],
      },
    ],
    historicalUse: {
      summary: "Sanborn and city directory sources show dry-cleaning use from at least 1921 through 1984, then warehouse use.",
      findings: [
        {
          title: "1921 Sanborn dry cleaner",
          summary: "Plate 12 maps a dry cleaner and boiler house on the north half of the subject.",
          recClass: "REC",
          distance: "0.00 miles",
          direction: "on site",
          dates: "1921",
          database: "Sanborn",
          citations: [cite("e-sanborn", 5, "North half of subject occupied by a dry cleaner and boiler house.", "Plate 12")],
        },
      ],
    },
    recs: [
      {
        title: "Historical dry cleaning on the subject property",
        summary: "Dry-cleaning occupancy and chlorinated solvent use on the subject property are a recognized environmental condition.",
        recClass: "REC",
        distance: "0.00 miles",
        direction: "on site",
        dates: "1921-1984",
        database: "Sanborn / city directory",
        citations: [
          cite("e-sanborn", 5, "North half of subject occupied by a dry cleaner and boiler house.", "Plate 12"),
          cite("e-directory", 6, "1958 Polk Directory: 1840 W Fulton - Fulton Street Cleaners", "City Directory"),
        ],
      },
    ],
    hrecs: [
      {
        title: "Closed LUST at adjoining Acme Cleaners",
        summary: "The 1987 release was closed in 1994; residual contamination was noted.",
        recClass: "HREC",
        distance: "0.12 miles",
        direction: "N",
        dates: "1987",
        database: "LUST",
        citations: [cite("e-lust", 2, "1987 gasoline release. Case closed 1994 with residual contamination noted.", "Table 3")],
      },
    ],
    crecs: [
      {
        title: "Residual LUST groundwater under engineering control",
        summary: "The 2014 prior Phase I records residual groundwater impact remaining under an engineering control.",
        recClass: "CREC",
        distance: "0.12 miles",
        direction: "N",
        dates: "2014",
        database: "LUST",
        citations: [cite("e-crec", 8, "HREC: closed LUST at 1812 W Fulton with residual groundwater impact.", "Prior Phase I")],
      },
    ],
    deMinimis: [
      {
        title: "2003 mineral spirits spill",
        summary: "A 55-gallon mineral spirits release in the adjoining alley is listed as de minimis in this sample.",
        recClass: "de_minimis",
        distance: "0.04 miles",
        direction: "E",
        dates: "12 May 2003",
        database: "Spills",
        citations: [cite("e-spill", 4, "55 gallons mineral spirits released during drum transfer.", "Spills")],
      },
    ],
    dataGaps: [
      {
        description: "One orphan listing could not be mapped because the packet address is incomplete.",
        citations: [{ eventId: null, document: DEMO_PDF_NAME, page: 7, table: "Orphan Summary", section: "ORPHAN SUMMARY", quote: "Unmapped listing: Former Acme Solvents, address incomplete, Chicago IL" }],
      },
    ],
    orphanSites: [
      {
        title: "Former Acme Solvents orphan listing",
        summary: "State hazardous waste inventory lists Former Acme Solvents with an incomplete Chicago address.",
        recClass: "unreviewed",
        distance: "unmapped",
        direction: "unknown",
        dates: "undated",
        database: "Orphan summary",
        citations: [{ eventId: null, document: DEMO_PDF_NAME, page: 7, table: "Orphan Summary", section: "ORPHAN SUMMARY", quote: "Unmapped listing: Former Acme Solvents, address incomplete, Chicago IL" }],
      },
    ],
  };
}

export function demoPriorFindings() {
  return {
    radiusMiles: 1,
    findings: [
      {
        finding: {
          id: "prior-1",
          title: "2014 Phase I ESA, 1840 W Fulton Street",
          summary: "Prior firm Phase I identified historical dry cleaning as a REC and the closed LUST as an HREC.",
          findingType: "phase_i",
          contaminant: "chlorinated solvents",
          media: "soil",
          dateFrom: "2014-06-18",
          sourceDocumentName: "Phase I ESA 2014.pdf",
        },
        distanceMeters: 12,
        distanceMiles: 0.01,
        site: { id: "site-1", canonicalName: "1840 W Fulton Street", rawAddress: "1840 W Fulton Street, Chicago, IL", parcelId: "17-07-226-014" },
        entities: [{ id: "ent-1", canonicalName: "Fulton Street Cleaners", entityKind: "facility" }],
        aliases: [{ id: "al-1", aliasKind: "name", rawValue: "Fulton St. Cleaners", validFrom: "1968-01-01", confidence: 0.9 }],
        citation: { documentId: DEMO_DOC_ID, documentName: DEMO_PDF_NAME, page: 8, quote: "Recognized Environmental Condition: historical dry cleaning on the subject property." },
      },
    ],
  };
}
