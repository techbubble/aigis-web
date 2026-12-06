import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from maricopa_county_commercial_submarkets.csv
// (total vacancy, direct asking rent, direct net absorption, space under
// construction and inventory for 26 Maricopa County industrial submarkets,
// 1Q 2019 to 3Q 2026, and 27 office submarkets, 3Q 2024 to 3Q 2026,
// transcribed from Kidder Mathews' quarterly Phoenix industrial and office
// reports), or is quoted from Kidder Mathews' Phoenix industrial reports for
// 2Q 2023, 4Q 2025, 2Q 2026 and 3Q 2026, its 3Q 2026 Phoenix office report, or
// Lee & Associates' Q3 2026 Metro Phoenix industrial overview. County-level
// rates are inventory-weighted averages of the submarket rates, computed for
// this story. Pinal County and the Falcon Field/Apache Junction submarket,
// which straddles the county line, are left out. Three industrial readings
// printed as 690.0%, 88.0% and 370.0% in the source tables are left out.

export const sample: Sample = {
  id: "maricopa-county",
  title: "Maricopa County Commercial Real Estate",
  tagline: "Kidder Mathews submarket vacancy + Kidder Mathews and Lee & Associates reports",
  blurb: "Industrial vacancy, rents, absorption and construction for 26 Maricopa County submarkets every quarter from 2019 to the third quarter of 2026, and office for 27 submarkets since 2024, read with the latest Kidder Mathews and Lee & Associates reports. It follows the Phoenix warehouse building wave from empty new buildings on the West Valley edge to the quarters when tenants filled them, and shows vacancy now moving into the older, closer-in submarkets.",
  files: [
    "maricopa_county_commercial_submarkets.csv",
    "kidder_mathews_phoenix_industrial_3q_2026.pdf",
    "kidder_mathews_phoenix_industrial_4q_2025.pdf",
    "kidder_mathews_phoenix_office_3q_2026.pdf",
    "lee_associates_phoenix_industrial_q3_2026.pdf",
  ],
  sources: [
    { label: "Industrial and office vacancy by submarket, Kidder Mathews, 2019 to 2026", kind: "table" },
    { label: "Kidder Mathews Phoenix Industrial, 3Q 2026", kind: "pdf" },
    { label: "Kidder Mathews Phoenix Industrial, 4Q 2025", kind: "pdf" },
    { label: "Kidder Mathews Phoenix Office, 3Q 2026", kind: "pdf" },
    { label: "Lee & Associates Metro Phoenix Industrial, Q3 2026", kind: "pdf" },
  ],
  questions: [
    "How fast did Glendale and Goodyear fill their new warehouse space?",
    "Which industrial submarkets have vacancy rising over the past year?",
    "Where is the speculative construction pipeline now?",
    "How does Downtown Phoenix office vacancy compare with Camelback Corridor and Scottsdale Airpark?",
  ],
  accent: "#1769ff",
  theme: "parchment",
  topic: "Sun Belt",
  cover: "/samples/maricopa-county/cover.jpg",
};

// Industrial vacancy across the 26 submarkets, weighted by inventory, and the
// number of submarkets above their year-earlier rate. Kidder Mathews' 2Q 2019
// report is not available, so 2Q 2019 has no point and 2Q 2020 no bar.
const SERIES: Story["series"] = [
  ["2019-01", 7.3, 0], ["2019-07", 7.2, 0], ["2019-10", 7.0, 0],
  ["2020-01", 7.6, 9], ["2020-04", 7.6, 0], ["2020-07", 8.3, 13], ["2020-10", 7.8, 14],
  ["2021-01", 7.3, 5], ["2021-04", 6.0, 3], ["2021-07", 5.5, 4], ["2021-10", 5.3, 3],
  ["2022-01", 4.7, 4], ["2022-04", 4.7, 8], ["2022-07", 4.7, 10], ["2022-10", 5.3, 12],
  ["2023-01", 5.0, 15], ["2023-04", 4.7, 18], ["2023-07", 6.9, 20], ["2023-10", 8.5, 18],
  ["2024-01", 10.2, 21], ["2024-04", 11.2, 20], ["2024-07", 12.0, 19], ["2024-10", 13.3, 19],
  ["2025-01", 13.1, 19], ["2025-04", 13.4, 17], ["2025-07", 13.5, 16], ["2025-10", 13.6, 13],
  ["2026-01", 12.5, 16], ["2026-04", 11.4, 15], ["2026-07", 11.5, 18],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "maricopa-county",
  kicker: "Sun Belt · Maricopa County · 26 industrial and 27 office submarkets · 2019 to 2026",
  headline: "Phoenix's new West Valley warehouses are filling, and vacancy is moving to the older submarkets",
  dek: "Maricopa County added 148 million square feet of industrial space in under seven years, most of it in Glendale, Goodyear and Chandler North/Gilbert. Vacancy across the 26 submarkets peaked at 13.6% at the end of 2025 and has eased to 11.5% as tenants took the new buildings, but it rose over the past year in 18 of the 26. Quarterly Kidder Mathews data since 2019, with the latest Kidder Mathews and Lee & Associates reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "+148M sf", label: "Industrial space added", detail: "Inventory across the 26 submarkets grew from 315.2 million square feet in 4Q 2019 to 463.5 million in 3Q 2026, up 47%; Glendale, Goodyear and Chandler North/Gilbert account for 103.0 million of it" },
    { value: "11.5%", label: "Industrial vacancy", detail: "Total vacancy across the 26 submarkets in 3Q 2026, weighted by inventory, down from a peak of 13.6% in 4Q 2025 and up from 4.7% in 2022" },
    { value: "-12.2 pts", label: "Glendale industrial", detail: "Glendale's vacancy fell from 24.1% in 3Q 2025 to 11.9% in 3Q 2026; it absorbed a net 7.8 million square feet in the first three quarters of 2026" },
    { value: "18 of 26", label: "Submarkets rising", detail: "Industrial submarkets with vacancy above their year-earlier rate in 3Q 2026, among them North Airport, Tolleson and Tempe East" },
  ],
  sections: [
    {
      heading: "A building wave on the edges of the Valley",
      blocks: [
        { kind: "p", text: "Kidder Mathews divides the Phoenix industrial market into submarkets from Surprise in the northwest to Chandler Airport in the southeast. The 26 that lie wholly in Maricopa County held 315.2 million square feet at the end of 2019 and 463.5 million in the third quarter of 2026, an increase of 47%. Most of the new space went up on open land at the edges: Glendale, the submarket that runs west along Loop 303, grew from 10.7 million square feet to 60.9 million, Goodyear from 12.9 million to 40.5 million, and Chandler North/Gilbert from 19.9 million to 45.2 million." },
        { kind: "p", text: "The pipeline peaked in 2022 and 2023. Summed across the 26 submarkets, 55.3 million square feet was under construction in the second quarter of 2023, with 17.4 million in Glendale alone in the third quarter of 2022. While it was being built, the market was nearly full: weighted by inventory, vacancy fell from 7.0% at the end of 2019 to 4.7% through most of 2022." },
        { kind: "chart" },
        { kind: "quote", text: "The uptick in activity related to advanced manufacturing and assembly have driven notable investments related to chipmaking, as seen with TSMC's $40B semiconductor manufacturing campus constructing in Deer Valley.", source: "Kidder Mathews, Phoenix Industrial, 2Q 2023" },
      ],
    },
    {
      heading: "Then the space arrived empty",
      blocks: [
        { kind: "p", text: "As the buildings were completed, vacancy climbed from 4.7% in the second quarter of 2023 to 13.3% at the end of 2024, and held there through 2025, reaching 13.6% in the fourth quarter. The new-build submarkets led: Glendale peaked at 27.5% in the second quarter of 2025, Goodyear at 27.6% at the end of 2024, Chandler North/Gilbert at 27.4% in mid-2024 and Surprise at 33.1% in the fourth quarter of 2025. Chandler North/Gilbert had been 4.3% vacant at the start of 2022." },
        { kind: "p", text: "The turn came in 2026. Glendale's vacancy dropped from 24.1% in the third quarter of 2025 to 11.9% a year later, and Goodyear's from 23.2% to 11.8%. Glendale absorbed a net 7.8 million square feet in the first three quarters of 2026, 63% of the 12.5 million absorbed across all 26 submarkets. Kidder Mathews' largest lease of the third quarter was DHL's 1,146,518 square feet at VT303 North in Glendale." },
        { kind: "quote", text: "Leasing activity reflected this momentum, totaling 27M SF in 2025 and generating 14M SF of direct net absorption, with TSMC-driven demand sparking major deals in Glendale, Deer Valley, and Goodyear.", source: "Kidder Mathews, Phoenix Industrial, 4Q 2025" },
        { kind: "quote", text: "Glendale is likely to remain an important demand driver, supported by its proximity to TSMC-related supplier and logistics activity.", source: "Kidder Mathews, Phoenix Industrial, 3Q 2026" },
      ],
    },
    {
      heading: "Vacancy is rising closer in",
      blocks: [
        { kind: "p", text: "The countywide decline masks a broad rise. In the third quarter of 2026, 18 of the 26 submarkets had more vacant space than a year earlier. North Airport went from 5.2% to 10.7%, Tempe East from 7.2% to 13.9% and Tolleson, the second-largest submarket at 50.1 million square feet, from 5.4% to 8.7%. SC South of Salt River went from 2.2% in the second quarter to 15.9% in the third, when 356,089 square feet of new space was added to its inventory. Chandler North/Gilbert, at 21.4%, and North Black Canyon, at 21.9%, are still the highest in the county." },
        {
          kind: "ranks",
          title: "Change in industrial vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Glendale", value: -12.2 },
            { place: "Goodyear", value: -11.4 },
            { place: "Surprise", value: -9.5 },
            { place: "Chandler North/Gilbert", value: -5.8 },
          ],
          laggards: [
            { place: "SC South of Salt River", value: 12.5 },
            { place: "Tempe East", value: 6.7 },
            { place: "North Airport", value: 5.5 },
            { place: "Southwest South of Buckeye Road", value: 4.1 },
          ],
          note: "Percentage-point change in total industrial vacancy, Kidder Mathews submarkets in Maricopa County.",
        },
        { kind: "quote", text: "Entering 2026, newer product is expected to continue leasing at a steady pace, while second-generation space will likely experience longer vacancy periods compared to conditions in 2023–2024.", source: "Kidder Mathews, Phoenix Industrial, 4Q 2025" },
        { kind: "p", text: "Construction has restarted, mostly on speculation. Across the 26 submarkets 13.9 million square feet was under construction in the third quarter of 2026, a quarter of the 2023 peak, and Glendale had 4.3 million of it. Lee & Associates, measuring the whole metro on its own inventory, counts a larger pipeline." },
        { kind: "quote", text: "The construction pipeline expanded to a total of 17.2 million square feet, including 14.3 million speculative and 2.9 million build-to-suit or user-driven space.", source: "Lee & Associates, Metro Phoenix Industrial, Q3 2026" },
        { kind: "quote", text: "Construction is underway on the $7 billion Halo Vista development, a 2,300-acre innovation district adjacent to TSMC's expanding Arizona campus.", source: "Kidder Mathews, Phoenix Industrial, 2Q 2026" },
      ],
    },
    {
      heading: "Office is stuck near 24%",
      blocks: [
        { kind: "p", text: "Kidder Mathews rebuilt its Phoenix office inventory in the third quarter of 2024 to count only multi-tenant buildings of 20,000 square feet or more, so its office figures here start then. Across the 27 submarkets, vacancy was 25.7% in the third quarter of 2024 and 23.7% two years later, on 95.3 million square feet. Direct net absorption for the first three quarters of 2026 was a net loss of 156,525 square feet." },
        { kind: "p", text: "The spread between submarkets is wide. Downtown Phoenix rose from 24.7% to 30.4% over the past year and 44th Street Corridor from 24.9% to 39.8%, after losing 249,847 square feet of occupied space in the third quarter alone. Scottsdale Airpark fell to 14.4% and Camelback Corridor to 20.1%, at an average asking rent of $43.75 a square foot a year, the highest of any submarket larger than 1 million square feet. South Tempe/Ahwatukee dropped from 32.4% to 20.2%." },
        { kind: "quote", text: "Limited new office development and the potential removal or repositioning of older, underperforming buildings could gradually reduce available inventory.", source: "Kidder Mathews, Phoenix Office, 3Q 2026" },
        { kind: "p", text: "None of these publishers reports data center capacity by submarket. In Kidder Mathews' tables data centers appear only as owners and developers, among them Stream Data Centers on a 403,200-square-foot Goodyear building listed under construction in early 2025." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Total industrial vacancy across 26 Maricopa County submarkets, weighted by inventory (line), and the number of those submarkets above their year-earlier rate (bars). Kidder Mathews quarterly reports, 1Q 2019 to 3Q 2026; 2Q 2019 is not available, so the bars start in 2020 and 2Q 2020 has none.",
  lineLabel: "Industrial vacancy, inventory-weighted",
  barLabel: "Submarkets rising",
  unit: "%",
  explore: [
    "Move the timeline from 2022 to 2026 and watch Glendale's and Goodyear's industrial vacancy rise and fall",
    "Ask which industrial submarkets had vacancy rise over the past year",
    "Compare Chandler North/Gilbert with Tolleson in 2025 and 2026",
    "Look at office vacancy in Downtown Phoenix, Camelback Corridor and Scottsdale Airpark",
  ],
  sources: [
    { label: "Kidder Mathews, Phoenix Industrial market reports", detail: "30 quarterly reports, 1Q 2019 to 3Q 2026 (2Q 2019 not available): total vacancy, direct NNN asking rent per square foot per month, direct net absorption, space under construction and inventory for 26 submarkets in Maricopa County (Pinal County and Falcon Field/Apache Junction left out); the 2Q 2023, 4Q 2025, 2Q 2026 and 3Q 2026 reports are quoted" },
    { label: "Kidder Mathews, Phoenix Office market reports", detail: "9 quarterly reports, 3Q 2024 to 3Q 2026, after Kidder Mathews limited its office inventory to multi-tenant buildings of 20,000 square feet or more; full-service asking rent per square foot per year. The 4Q 2025 submarket inventories do not add up to that report's total and are left blank" },
    { label: "Lee & Associates, Metro Phoenix Industrial Market Overview, Q3 2026", detail: "Metro-wide figures on a different inventory from Kidder Mathews" },
    { label: "Calculations", detail: "County-level rates are averages of the submarket rates weighted by inventory, computed for this story. Three readings printed as 690.0% (Deer Valley/Pinnacle Park, 3Q 2019), 88.0% (Goodyear, 1Q 2020) and 370.0% (West Phoenix South of Thomas Road, 1Q 2020) are left out. Data center space is not reported by submarket." },
  ],
};
