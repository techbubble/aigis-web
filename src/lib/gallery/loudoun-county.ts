import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from loudoun_county_data_center_submarkets.csv
// (data center space under construction, built, delivered and started for five
// areas of Loudoun County, by quarter from 1Q 2019 to 3Q 2026), or is quoted
// from the county's data center table by election district (September 1,
// 2026), its data center fact sheet, the General Fund Revenue chapter of its
// FY 2027 Adopted Budget, or Cushman & Wakefield's Q3 2026 Northern Virginia
// office MarketBeat. The CSV was rebuilt for this story from the Department of
// Planning and Zoning's data center building layer behind its Data Center
// Dashboard (249 buildings built or under construction on September 1, 2026):
// a building counts as under construction from its building permit issue date
// and as built from its final building permit date, and is assigned to a
// planning subarea (Ashburn split by the Route 28 tax district) by its
// location. County totals are sums of the five areas, and permit-to-final
// times come from the same building records, both computed for this story.

export const sample: Sample = {
  id: "loudoun-county",
  title: "Loudoun County Commercial Real Estate",
  tagline: "County data center permits by area + county data center, budget and Cushman & Wakefield reports",
  blurb: "Data center space under construction and built in five areas of Loudoun County, Virginia, every quarter from 2019 to September 2026, rebuilt from the county's building permit records and read with its data center pipeline table, fact sheet and FY 2027 budget revenue chapter, plus Cushman & Wakefield's Northern Virginia office report. It shows the world's largest data center market starting more space than ever while each building takes twice as long to finish.",
  files: [
    "loudoun_county_data_center_submarkets.csv",
    "loudoun_county_data_centers_by_election_district_sep_2026.pdf",
    "loudoun_county_data_centers_fact_sheet_2026.pdf",
    "loudoun_county_fy2027_adopted_budget_general_fund_revenue.pdf",
    "cushman_wakefield_northern_virginia_office_q3_2026.pdf",
  ],
  sources: [
    { label: "Data center space under construction and built by area, Loudoun County permit records, 2019 to 2026", kind: "table" },
    { label: "Loudoun County, Data Center Buildings and Square Footage by Election District and Status, September 1, 2026", kind: "pdf" },
    { label: "Loudoun County, Data Centers in Loudoun County fact sheet, 2026", kind: "pdf" },
    { label: "Loudoun County FY 2027 Adopted Budget, General Fund Revenue", kind: "pdf" },
    { label: "Cushman & Wakefield Northern Virginia Office MarketBeat, Q3 2026", kind: "pdf" },
  ],
  questions: [
    "Where in Loudoun is the most data center space under construction?",
    "How much data center space was started in 2025 compared with 2019?",
    "Which areas have more data center space under construction than built?",
    "How much does the county collect in computer equipment taxes from data centers?",
  ],
  accent: "#1769ff",
  theme: "inkwash",
  topic: "East",
  cover: "/samples/loudoun-county/cover.jpg",
};

// Data center space under construction across the five areas, million square
// feet at each quarter's end (3Q 2026 as of September 1), and the number of
// buildings that received a final building permit in the quarter.
const SERIES: Story["series"] = [
  ["2019-01", 4.3, 4], ["2019-04", 3.3, 7], ["2019-07", 2.6, 7], ["2019-10", 3.1, 3],
  ["2020-01", 3.7, 1], ["2020-04", 3.3, 8], ["2020-07", 3.5, 6], ["2020-10", 3.6, 5],
  ["2021-01", 4.2, 0], ["2021-04", 3.7, 7], ["2021-07", 2.8, 7], ["2021-10", 3.0, 1],
  ["2022-01", 3.8, 4], ["2022-04", 5.3, 3], ["2022-07", 6.3, 3], ["2022-10", 5.9, 5],
  ["2023-01", 4.8, 8], ["2023-04", 5.2, 3], ["2023-07", 6.4, 2], ["2023-10", 6.8, 2],
  ["2024-01", 8.1, 2], ["2024-04", 8.7, 4], ["2024-07", 9.2, 2], ["2024-10", 8.8, 4],
  ["2025-01", 10.5, 2], ["2025-04", 13.3, 2], ["2025-07", 15.3, 3], ["2025-10", 15.2, 2],
  ["2026-01", 16.1, 1], ["2026-04", 15.8, 4], ["2026-07", 15.9, 2],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "loudoun-county",
  kicker: "East · Loudoun County, Virginia · 5 data center areas · 2019 to 2026",
  headline: "Loudoun has six times as much data center space under construction as in 2019",
  dek: "Data center space under construction in Loudoun County rose from 2.6 million square feet in mid-2019 to 15.9 million in September 2026, spread across 50 buildings, after builders started a record 9.8 million square feet in 2025. Completions have not kept pace: the county still finishes about 3 million square feet a year, and the median building now takes 21 months from building permit to final permit, up from 10. Quarterly figures rebuilt from county permit records, read with the county's data center and budget reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "15.9M sf", label: "Under construction", detail: "Data center space with a building permit but no final permit on September 1, 2026, in 50 buildings across five areas, up from 2.6 million square feet in 15 buildings in 3Q 2019" },
    { value: "9.8M sf", label: "Started in 2025", detail: "Data center space whose building permits were issued in 2025, more than three times the 2.8 million square feet started in 2019" },
    { value: "21 months", label: "Permit to final", detail: "Median time from building permit to final permit for data centers completed from 2024 to September 2026, up from 9.9 months for those completed in 2019 to 2021" },
    { value: "$879M", label: "Computer equipment tax", detail: "Computer equipment taxes from data centers in Loudoun's FY 2027 adopted budget, up from $581.6 million collected in FY 2023" },
  ],
  sections: [
    {
      heading: "A record pipeline",
      blocks: [
        { kind: "p", text: "Loudoun County had 2.6 million square feet of data center space under construction in the third quarter of 2019, in 15 buildings. By the first quarter of 2026 it had 16.1 million square feet in 51 buildings, and on September 1, 2026, 15.9 million in 50. The jump came in 2025, when building permits were issued for 9.8 million square feet of data center space, more than in 2019 and 2020 combined." },
        { kind: "quote", text: "In 2025, the County issued building permits for 9.8 million square feet of data center space.", source: "Loudoun County, FY 2027 Adopted Budget, General Fund Revenue" },
        { kind: "p", text: "Completions have stayed flat. Buildings with a final permit added 3.97 million square feet of data center space in 2019 and 3.31 million in 2025, though the 2025 total came from 9 buildings rather than 21: the average completed building grew from about 189,000 to 368,000 square feet. Built space across the five areas rose from 14.3 million square feet at the end of the first quarter of 2019 to 38.9 million in September 2026." },
        { kind: "chart" },
      ],
    },
    {
      heading: "Buildings take twice as long to finish",
      blocks: [
        { kind: "p", text: "The county's permit records show the gap. Data centers completed from 2019 to 2021 took a median 9.9 months from building permit to final permit. For the 28 completed from 2024 to September 2026, the median was 21.0 months. Of the 50 buildings still under construction on September 1, 2026, nine had held their permits for more than two years and four for more than three." },
        { kind: "p", text: "The county's budget office now weighs power supply when it forecasts data center taxes, which follow the computer equipment installed inside the buildings." },
        { kind: "quote", text: "More recently, the model has also been adapted to reflect potentially changing market conditions and issues such as the availability of electricity.", source: "Loudoun County, FY 2027 Adopted Budget, General Fund Revenue" },
        { kind: "p", text: "More is coming. The county's September 2026 table lists 114 data center buildings totaling 33,837,043 square feet approved but not yet issued a building permit, and 54 buildings totaling 20,959,734 square feet still in the legislative process. In 2025 the Board of Supervisors ended by-right approval of most new data centers." },
        { kind: "quote", text: "In Phase 1 of the project, the Board of Supervisors ends by-right development of most data centers, meaning that future proposed data centers must go through a legislative review process including public input.", source: "Loudoun County, Data Centers in Loudoun County fact sheet, 2026" },
      ],
    },
    {
      heading: "Construction moves south and west",
      blocks: [
        { kind: "p", text: "Ashburn's Route 28 district, at the center of what is known as Data Center Alley, still has the most built space, 15.5 million square feet, but only 2.9 million under construction. Sterling, also inside the Route 28 district, has 0.6 million square feet under construction and has added no finished space in the past year. The new building is to the west and south: Ashburn outside the Route 28 district has 5.3 million square feet under construction in 15 buildings, and the Dulles area, around Arcola and Brambleton, has 4.8 million in 16." },
        { kind: "p", text: "In Dulles and Leesburg the pipeline is about as large as what already stands. Dulles had 5.5 million square feet built and 4.8 million under construction in September 2026; it had 1.0 million built at the start of 2019. Leesburg had no finished data center space in early 2019 and had 2.2 million square feet built and 2.3 million under construction by September 2026." },
        {
          kind: "ranks",
          title: "Growth in built data center space, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Leesburg", value: 35.5 },
            { place: "Dulles", value: 26.5 },
            { place: "Ashburn (west)", value: 5.8 },
          ],
          laggards: [
            { place: "Sterling", value: 0.0 },
            { place: "Ashburn (Route 28 district)", value: 4.3 },
          ],
          note: "Percent change in data center space with a final building permit, by area. 3Q 2026 figures are as of September 1, 2026.",
        },
      ],
    },
    {
      heading: "What the buildings pay",
      blocks: [
        { kind: "p", text: "Loudoun taxes the computer equipment inside its data centers as business personal property. The FY 2027 adopted budget shows computer equipment taxes from data centers of $581.6 million in FY 2023, $684.8 million in FY 2024 and $699.8 million in FY 2025, and budgets $879.1 million for FY 2027. Starting with that budget, real property taxes on data center land and buildings are shown separately, at $417.7 million." },
        { kind: "quote", text: "The FY 2027 adopted budget projects data center revenue at $1.3 billion, representing 40% of the total budget.", source: "Loudoun County, Data Centers in Loudoun County fact sheet, 2026" },
        { kind: "quote", text: "In TY 2025, commercial/industrial property (including multi-family apartments) gained 30.50 percent; 26.36 percentage points of their 2025 values resulted from revaluation, reflecting the ongoing growth in demand for properties, especially data centers", source: "Loudoun County, FY 2027 Adopted Budget, General Fund Revenue" },
        { kind: "p", text: "Office space is a small market by comparison. Cushman & Wakefield counts 5,513,299 square feet of office space in Loudoun County, 13.4% vacant in the third quarter of 2026, against 23.6% across Northern Virginia, with an average asking rent of $28.87 a square foot, full service." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Data center space under construction across Loudoun County's five data center areas, million square feet at each quarter's end (line), and the number of data center buildings that received a final building permit in the quarter (bars). Rebuilt from the county's data center building layer of September 1, 2026; the last quarter runs to September 1. Buildings demolished or no longer used as data centers before that date are not included.",
  lineLabel: "Under construction, million sf",
  barLabel: "Buildings delivered",
  unit: "M",
  explore: [
    "Move the timeline from 2024 to 2026 and watch space under construction pile up in Dulles and Ashburn",
    "Ask which area has more data center space under construction than built",
    "Compare Sterling's construction since 2022 with Leesburg's",
    "Ask how much the county budgets from data center computer equipment taxes",
  ],
  sources: [
    { label: "Loudoun County Department of Planning and Zoning, data center building layer (Data Center Dashboard)", detail: "249 data center buildings built or under construction on September 1, 2026, with square footage, building permit issue and final dates and location. Quarterly space under construction, built, delivered and started was rebuilt from these dates for five areas: the Ashburn planning subarea inside and outside the Route 28 tax district, and the Sterling, Dulles and Leesburg planning subareas. The layer's square footage sums to 54.8 million, below the 58.3 million in the county's own table, so area figures understate the county total. Three older buildings without permit dates are counted from their year built" },
    { label: "Loudoun County, Data Center Buildings and Square Footage by Election District and Status, September 1, 2026", detail: "Built, under construction, approved and proposed data center buildings and square footage by election district" },
    { label: "Loudoun County, Data Centers in Loudoun County fact sheet, 2026", detail: "Timeline of data center policy and the FY 2027 data center revenue estimate" },
    { label: "Loudoun County FY 2027 Adopted Budget, General Fund Revenue", detail: "Computer equipment taxes from data centers, data center real property taxes, assessed value growth and 2025 data center building permits" },
    { label: "Cushman & Wakefield, Northern Virginia Office MarketBeat, Q3 2026", detail: "Office inventory, vacancy and asking rent for Loudoun County as a single market. No free quarterly data center vacancy or megawatt series by Loudoun submarket was available, and the county's building records carry square footage, not power capacity" },
    { label: "Calculations", detail: "County totals are sums of the five areas, and permit-to-final times are medians over completed buildings, computed for this story" },
  ],
};
