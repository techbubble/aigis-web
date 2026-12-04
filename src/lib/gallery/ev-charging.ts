import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from afdc_dc_fast_ports_by_county.csv and
// afdc_nevi_funded_fast_chargers.csv, both built from the DOE Alternative
// Fuels Data Center Station Locator download of December 3, 2026 (public,
// open or temporarily unavailable stations with DC fast ports, dated by open
// date, assigned to counties with Census 2024 boundaries), or is quoted from
// the CRS and Joint Office reports in the folder. State totals and per-state
// growth use the same station file; county coverage uses the Census county
// list. Stations that closed before the download are not in the locator, so
// early totals are a floor.

export const sample: Sample = {
  id: "ev-charging",
  title: "U.S. EV Fast Charging",
  tagline: "DOE Station Locator + CRS and Joint Office reports",
  blurb: "Every public DC fast charging port in the DOE Alternative Fuels Data Center Station Locator, counted by county and quarter from 2020 through September 2026, plus every NEVI-funded fast charger. Read with the Congressional Research Service review of the federal charging programs and the Joint Office freight corridor strategy, it shows where fast charging spread, who built it, and which states and counties are still waiting.",
  files: [
    "afdc_dc_fast_ports_by_county.csv",
    "afdc_nevi_funded_fast_chargers.csv",
    "crs_ev_charging_programs_cfi_nevi_2026.pdf",
    "joint_office_zero_emission_freight_corridor_strategy.pdf",
  ],
  sources: [
    { label: "DOE Station Locator, public DC fast ports by county, quarterly 2020 to 2026", kind: "table" },
    { label: "DOE Station Locator, NEVI-funded fast chargers, 2022 to 2026", kind: "table" },
    { label: "CRS, Implementation of EV Charging Infrastructure Programs: CFI and NEVI, June 2026", kind: "pdf" },
    { label: "Joint Office, National Zero-Emission Freight Corridor Strategy", kind: "pdf" },
  ],
  questions: [
    "Which counties added the most fast charging ports in this window?",
    "Where did NEVI-funded chargers open, and how large are they?",
    "Which regions added the most fast ports in this window, and how fast?",
    "Which states and corridors still have the thinnest fast charging coverage?",
  ],
  accent: "#ff8a00",
  theme: "arctic",
  topic: "Energy",
  cover: "/samples/ev-charging/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2020-03", 11.0, 1010], ["2020-06", 11.7, 742], ["2020-09", 12.5, 822], ["2020-12", 14.2, 1697],
  ["2021-03", 15.3, 1076], ["2021-06", 16.9, 1550], ["2021-09", 18.0, 1102], ["2021-12", 19.5, 1592],
  ["2022-03", 20.8, 1213], ["2022-06", 22.4, 1678], ["2022-09", 24.2, 1753], ["2022-12", 26.3, 2137],
  ["2023-03", 28.4, 2120], ["2023-06", 31.5, 3036], ["2023-09", 34.0, 2490], ["2023-12", 37.3, 3353],
  ["2024-03", 40.1, 2795], ["2024-06", 43.1, 2959], ["2024-09", 46.2, 3121], ["2024-12", 50.4, 4224],
  ["2025-03", 53.5, 3050], ["2025-06", 57.9, 4414], ["2025-09", 62.5, 4596], ["2025-12", 67.5, 4998],
  ["2026-03", 70.9, 3459], ["2026-06", 75.5, 4570], ["2026-09", 79.3, 3756],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "ev-charging",
  kicker: "Energy · 3,144 counties · 2020 to 2026",
  headline: "Fast charging grew eightfold, and two in five counties still have none",
  dek: "Public DC fast charging ports went from under 10,000 to more than 79,000 in less than seven years, and the build-out moved beyond California and beyond Tesla. Federal money played a small part, and most of the rural Plains still has no fast charger at all. Station Locator data for every county, read with CRS and Joint Office reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "79,270", label: "Public fast ports", detail: "DC fast ports in service at the end of September 2026, up from 9,957 at the end of 2019" },
    { value: "4,998", label: "Record quarter", detail: "Ports opened in the fourth quarter of 2025, the most of any quarter" },
    { value: "68% to 29%", label: "Tesla's share", detail: "Share of newly opened fast ports on Tesla's network, 2022 vs January to September 2026" },
    { value: "1,224", label: "Counties with none", detail: "Of 3,144 counties, 38.9% had no public DC fast port in September 2026" },
  ],
  sections: [
    {
      heading: "Eight times the ports in under seven years",
      blocks: [
        { kind: "p", text: "At the end of 2019 the Station Locator listed 9,957 public DC fast charging ports that are still open today. By the end of September 2026 there were 79,270. Openings rose every year: 4,271 ports in 2020, 5,320 in 2021, 6,781 in 2022, 10,999 in 2023, 13,099 in 2024 and 17,058 in 2025. The fourth quarter of 2025 set the record with 4,998." },
        { kind: "p", text: "The pace has leveled off. In the first nine months of 2026 operators opened 11,785 ports, 2.3% fewer than the 12,060 they opened in the same months of 2025. The number of counties adding ports in a quarter peaked at 441 in June 2024 and was 336 in September 2026." },
        { kind: "chart" },
      ],
    },
    {
      heading: "The build-out left California and Tesla behind",
      blocks: [
        { kind: "p", text: "California still has the most fast ports by far, 19,635 or 24.8% of the national total, and its counties top the list for ports added since 2022: Los Angeles 2,521, San Diego 1,294, Orange 1,023 and San Bernardino 998. But its share of new ports fell from 35.9% in 2020 to 19.9% in 2026. Texas went the other way, from 1.4% of new ports in 2020 to 8.2% in 2026, and now has 5,674, second to California. Harris County added 816 ports since 2022, more than any county outside California." },
        { kind: "p", text: "Tesla's dominance faded at the same time. Its network opened 67.9% of new fast ports in 2022, 42.2% in 2024 and 29.1% in the first nine months of 2026. Other operators opened 8,356 of the 11,785 ports added in 2026, more than all networks combined opened in any year before 2023." },
        {
          kind: "ranks",
          title: "Growth in public DC fast ports, December 2021 to September 2026",
          leaders: [
            { place: "Alabama", value: 667.8 },
            { place: "Texas", value: 615.5 },
            { place: "Hawaii", value: 600.0 },
            { place: "Alaska", value: 535.7 },
            { place: "Illinois", value: 512.4 },
          ],
          laggards: [
            { place: "Oklahoma", value: 142.6 },
            { place: "South Dakota", value: 147.7 },
            { place: "Wyoming", value: 150.0 },
            { place: "Montana", value: 167.3 },
            { place: "Connecticut", value: 188.3 },
          ],
          note: "DOE Station Locator, public DC fast ports open or temporarily unavailable, 50 states. National growth over the period was 305.5%.",
        },
      ],
    },
    {
      heading: "Federal money arrived late and small",
      blocks: [
        { kind: "p", text: "The NEVI formula program was meant to fill the highway gaps that private networks skipped. Its chargers came slowly. By the end of 2025 the Station Locator tagged 157 NEVI-funded fast charger listings at 146 sites in 20 states. By September 2026 there were 264 listings with 1,245 DC fast ports in 23 states, about 2.1% of the 59,722 fast ports opened since the start of 2022. Pennsylvania led with 58 listings and 248 ports, followed by Wisconsin with 27 and Texas with 23." },
        { kind: "quote", text: "Pennsylvania (36 charging stations) and Ohio (21 charging stations) have deployed the largest number of operational stations and were among the 12 states with fully built out AFCs as certified by FHWA.", source: "CRS, Implementation of EV Charging Infrastructure Programs, June 2026" },
        { kind: "quote", text: "Subsequent documentation indicates that obligations increased to $1.4 billion of the $4.2 billion total available as of December 31, 2025.", source: "CRS, Implementation of EV Charging Infrastructure Programs, June 2026" },
        { kind: "p", text: "Congress then took some of the money back. The appropriations act passed in February 2026 moved unobligated NEVI funds to other highway programs." },
        { kind: "quote", text: "The Consolidated Appropriations Act, 2026 (P.L. 119-75), enacted in February 2026, transferred $503,756,000 of unobligated NEVI formula funds to other highway programs and activities.", source: "CRS, Implementation of EV Charging Infrastructure Programs, June 2026" },
      ],
    },
    {
      heading: "Where the map is still empty",
      blocks: [
        { kind: "p", text: "In September 2026, 1,224 of the 3,144 counties in the 50 states and the District of Columbia had no public DC fast port. The gaps cluster on the Great Plains: 75% of counties in North Dakota had none, 71% in Montana and South Dakota, 70% in Kansas and Alaska, 66% in Nebraska and 64% in Iowa. Texas, despite its growth, had 116 of its 254 counties without a fast charger, the most of any state." },
        { kind: "p", text: "Per resident, the gap runs along a different line. Vermont had 51.7 public fast ports per 100,000 residents and California 49.9, against a national 23.2; Louisiana had 9.4, Arkansas 9.7 and Kentucky 10.1." },
        { kind: "p", text: "Freight is the next test. The Joint Office strategy for zero-emission trucks starts with a handful of interstates and port regions, and leaves the rest of the network to later phases." },
        { kind: "quote", text: "In Phase 1, a total of 12,000 miles (23% of the NHFN) are prioritized as ZEF corridors, including I-5, I-10, I-25, I-75, I-80, I-95, and the Texas Triangle (I-10, I-45, and I-35).", source: "Joint Office, National Zero-Emission Freight Corridor Strategy" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Public DC fast charging ports in service, in thousands (line), and ports opened in each quarter (bars), 50 states and D.C. Counted by open date among stations listed as open or temporarily unavailable in the DOE Station Locator on December 3, 2026; stations that have since closed are not included.",
  lineLabel: "Public DC fast ports in service, thousands",
  barLabel: "Ports opened",
  unit: "k",
  explore: [
    "Move the timeline to 2023 and watch fast charging spread into Texas and the Southeast",
    "Zoom to the Great Plains and ask which corridors still have no fast charger",
    "Filter to NEVI-funded chargers and compare them with private openings nearby",
    "Select any window and ask which counties added the most ports relative to what they had",
  ],
  sources: [
    { label: "DOE Alternative Fuels Data Center Station Locator", detail: "Public DC fast ports by county and quarter, 2020 to September 2026, downloaded December 3, 2026" },
    { label: "DOE Station Locator, NEVI funding field", detail: "264 NEVI-funded fast charger listings, 2022 to September 2026" },
    { label: "CRS report R48996, June 2026", detail: "Status of the NEVI and CFI programs, obligations and rescissions" },
    { label: "Joint Office of Energy and Transportation", detail: "National Zero-Emission Freight Corridor Strategy, phased corridors and hubs" },
    { label: "Census Bureau", detail: "2024 county boundaries for county assignment; Vintage 2025 state population estimates for ports per resident" },
  ],
};
