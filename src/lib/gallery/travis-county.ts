import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from travis_county_commercial_submarkets.csv
// (overall vacancy, asking rent, quarterly net absorption, space under
// construction and inventory for 10 office and up to 8 industrial submarkets
// in Travis County, transcribed from the submarket tables of Cushman &
// Wakefield's quarterly Austin office and industrial MarketBeat reports, 1Q
// 2019 to 3Q 2026), or is quoted from Cushman & Wakefield's Q3 2026 and Q1
// 2026 Austin office MarketBeats, its Q3 2026 Austin industrial MarketBeat,
// or its Q1 2024 and Q4 2024 Austin office MarketBeats. The 2Q 2020 and 2Q
// 2021 office reports and the 3Q 2019, 1Q 2020 and 1Q 2024 industrial
// reports were not available. Cushman & Wakefield redrew its Austin
// industrial submarkets in 4Q 2022 and widened them again in 2Q 2023, so
// industrial comparisons start in 2Q 2023. Round Rock, Cedar Park,
// Georgetown, Hays County and the industrial Far Northwest and pre-2022
// Southeast submarkets are left out because they lie mostly outside Travis
// County. County-level rates are inventory-weighted averages of the
// submarket rates, computed for this story.

export const sample: Sample = {
  id: "travis-county",
  title: "Travis County Commercial Real Estate",
  tagline: "Cushman & Wakefield submarket vacancy with Cushman & Wakefield MarketBeat reports",
  blurb: "Quarterly office and industrial vacancy, asking rents, net absorption and construction for Travis County submarkets from 2019 to the third quarter of 2026, from downtown Austin and the Domain to the Southeast and Far Northeast industrial areas. Includes Cushman & Wakefield's Q3 and Q1 2026 Austin office and Q3 2026 industrial MarketBeats.",
  files: [
    "travis_county_commercial_submarkets.csv",
    "cushman_wakefield_austin_office_q3_2026.pdf",
    "cushman_wakefield_austin_office_q1_2026.pdf",
    "cushman_wakefield_austin_industrial_q3_2026.pdf",
  ],
  sources: [
    { label: "Office and industrial vacancy by submarket, Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Cushman & Wakefield Austin Office MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Austin Office MarketBeat, Q1 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Austin Industrial MarketBeat, Q3 2026", kind: "pdf" },
  ],
  accent: "#1769ff",
  theme: "terracotta",
  topic: "Sun Belt",
  cover: "/samples/travis-county/cover.jpg",
};

// Office vacancy across the 10 office submarkets, weighted by inventory, and
// the number of those submarkets with positive net absorption in the quarter.
// 2Q 2020 and 2Q 2021 are missing because the reports were not available.
const SERIES: Story["series"] = [
  ["2019-01", 10.3, 9], ["2019-04", 10.3, 5], ["2019-07", 9.3, 7], ["2019-10", 9.1, 6],
  ["2020-01", 10.1, 6], ["2020-07", 14.2, 1], ["2020-10", 17.4, 2], ["2021-01", 18.2, 5],
  ["2021-07", 20.3, 7], ["2021-10", 19.8, 7], ["2022-01", 20.7, 4], ["2022-04", 20.9, 5],
  ["2022-07", 20.9, 2], ["2022-10", 21.7, 5], ["2023-01", 23.0, 3], ["2023-04", 25.4, 1],
  ["2023-07", 25.4, 5], ["2023-10", 27.2, 4], ["2024-01", 27.4, 3], ["2024-04", 28.9, 4],
  ["2024-07", 30.0, 4], ["2024-10", 30.0, 6], ["2025-01", 29.4, 5], ["2025-04", 28.6, 6],
  ["2025-07", 29.5, 3], ["2025-10", 29.2, 5], ["2026-01", 27.2, 3], ["2026-04", 27.0, 4],
  ["2026-07", 27.2, 6],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "travis-county",
  kicker: "Sun Belt · Travis County · 10 office and 8 industrial submarkets · 2019 to 2026",
  headline: "Downtown Austin office vacancy reached 33.3% in 2026 while the Far Northwest submarket, home of the Domain, fell to 25.3%",
  dek: "Office inventory in Travis County's 10 office submarkets grew 29.2% from 2019 to 2026, and their combined vacancy rose from 10.3% to a peak of 30.0% in 2024 before easing to 27.2%. The CBD reached 33.3% in the third quarter of 2026 after the Waterline tower opened, its highest reading since 2019, 8.0 points above the Far Northwest. Industrial vacancy in the county's eight industrial submarkets rose from 4.9% in 2023 to 20.6%. Data are quarterly Cushman & Wakefield submarket figures since 2019 and its 2026 Austin reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "33.3%", label: "CBD office", detail: "Office vacancy in Austin's CBD in 3Q 2026, the highest reading since the series began and up from 7.3% in 1Q 2019; CBD inventory grew 56.3% over the period, to 17.0 million square feet" },
    { value: "25.3%", label: "Far Northwest office", detail: "Office vacancy in the Far Northwest submarket, which includes the Domain, in 3Q 2026, down from a peak of 32.1% in 3Q 2024 and 6.0 points lower than a year earlier" },
    { value: "27.2%", label: "Office vacancy", detail: "Office vacancy across the 10 Travis County office submarkets in 3Q 2026, weighted by inventory, down from 30.0% in 3Q and 4Q 2024 and up from 10.3% in 1Q 2019" },
    { value: "24.7%", label: "Southeast industrial", detail: "Southeast industrial vacancy in 3Q 2026, up from 4.1% in 4Q 2023; the submarket had 1.33 million square feet under construction, the most of the county's eight industrial submarkets" },
  ],
  sections: [
    {
      heading: "Travis County office vacancy, 2019 to 2026",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield tracks 10 office submarkets inside Travis County, from the CBD and East Austin to the Far Northwest, Southwest and Northeast. Their combined inventory grew from 50.3 million square feet in the first quarter of 2019 to 65.0 million in the third quarter of 2026, a gain of 29.2%. Over the 29 quarters reported, the 10 submarkets recorded a net absorption of negative 819,321 square feet." },
        { kind: "p", text: "Weighted by inventory, their vacancy was 10.3% at the start of 2019 and 9.1% at the end of that year. It rose to 18.2% in early 2021 and to 30.0% in the third and fourth quarters of 2024. It was 27.2% in the third quarter of 2026. Space under construction in the 10 submarkets fell from 6.85 million square feet in early 2020 to 177,193 square feet, all of it in the Central submarket. Six of the 10 had positive net absorption in the third quarter of 2026." },
        { kind: "chart" },
        { kind: "quote", text: "Occupancy gains also strengthened during the quarter, with the market recording approximately 229,000 square feet (sf) of positive net absorption.", source: "Cushman & Wakefield, Austin Office MarketBeat, Q3 2026 (all of Austin)" },
      ],
    },
    {
      heading: "The CBD and the Domain",
      blocks: [
        { kind: "p", text: "The CBD and the Far Northwest, which includes the Domain, are the county's two largest office submarkets. In 2019 the CBD had the lower vacancy, 7.3% against 9.1% in the first quarter. The CBD passed the Far Northwest in 2021 and the two were within 3.0 points of each other from mid-2022 to the end of 2025. In the third quarter of 2026 the CBD was 33.3% vacant and the Far Northwest 25.3%, a gap of 8.0 points, the widest in the series." },
        { kind: "p", text: "CBD inventory grew from 10.9 million square feet in 2019 to 17.0 million in 2026, a 56.3% increase, and the submarket absorbed a net 1.06 million square feet over the period. Its full-service asking rent rose 23.8%, to $66.73 a square foot a year, a series high. Its vacancy rose 2.3 points in the third quarter of 2026, when the 703,000-square-foot Waterline tower was completed." },
        { kind: "quote", text: "The rise was driven primarily by the delivery of Waterline, a new trophy office tower in the CBD that added 700,000 sf of vacant inventory to the market.", source: "Cushman & Wakefield, Austin Office MarketBeat, Q3 2026" },
        { kind: "p", text: "Far Northwest vacancy rose from 9.1% in 2019 to 32.1% in the third quarter of 2024, and its net absorption over the period was negative 1.20 million square feet. Its asking rent peaked at $44.23 in the first quarter of 2024 and was $41.93 in the third quarter of 2026. Amazon took occupancy of Domain 9 in the first quarter of 2024, and Cushman & Wakefield's 2024 key lease transactions include IBM's 320,000 square feet at Domain 12. Far Northwest vacancy fell from 31.5% to 24.7% in the first quarter of 2026, when its inventory dropped by 865,827 square feet." },
        { kind: "quote", text: "This drop was largely driven by the sale of Highpoint 2222, the former 3M campus, which transitioned to an owner-user and removed more than 1.2 msf of vacant space from Austin’s office inventory.", source: "Cushman & Wakefield, Austin Office MarketBeat, Q1 2026 (Highpoint 2222 is listed in the Far Northwest submarket)" },
      ],
    },
    {
      heading: "Office vacancy by submarket",
      blocks: [
        { kind: "p", text: "Northeast had the highest office vacancy in the county in the third quarter of 2026, 47.2%, down from a peak of 55.8% in early 2025; it absorbed 188,421 square feet in the first three quarters of 2026. East Austin, where inventory grew from 744,161 square feet in 2019 to 3.97 million, was 44.4% vacant. Central had the lowest rate, 11.2%, followed by Southwest at 16.6% and Northwest at 16.7%." },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Northeast", value: -7.8 },
            { place: "Far Northwest", value: -6.0 },
            { place: "South Central", value: -3.0 },
          ],
          laggards: [
            { place: "CBD", value: 1.3 },
            { place: "Northwest", value: -0.3 },
            { place: "East", value: -0.5 },
          ],
          note: "Percentage-point change in overall office vacancy, Cushman & Wakefield submarkets. The CBD was the only one of the nine compared with a higher rate. Southeast is left out because its inventory was revised during the year. The Far Northwest change includes the removal of Highpoint 2222 from inventory.",
        },
      ],
    },
    {
      heading: "Travis County industrial",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield's eight industrial submarkets inside Travis County reported 55.7 million square feet of inventory in the second quarter of 2023 and 66.3 million in the third quarter of 2026, a figure that includes later boundary revisions. Weighted by inventory, their vacancy was 4.9% in 2023, 9.5% in mid-2024 and 21.0% in the second quarter of 2026, and it was 20.6% in the third quarter. They absorbed a net 3.65 million square feet over the 13 quarters reported." },
        { kind: "p", text: "Southeast, the largest at 17.8 million square feet, went from 4.1% vacant at the end of 2023 to 24.7% in the third quarter of 2026, and absorbed a net 1.42 million square feet from 2Q 2023. Cushman & Wakefield's third-quarter key lease transactions list Tesla's 538,720 square feet at Hwy 183 and FM 1327, Building 2, in the Southeast first. Northeast fell from 30.6% to 23.0% in a year and absorbed 433,130 square feet in the first three quarters of 2026. Far Northeast was 19.0% vacant with 815,081 square feet under construction." },
        {
          kind: "ranks",
          title: "Change in industrial vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Northeast", value: -7.6 },
            { place: "East", value: -1.8 },
            { place: "Far Northeast", value: -1.4 },
          ],
          laggards: [
            { place: "Northwest", value: 7.3 },
            { place: "Southeast", value: 5.1 },
            { place: "North", value: 1.4 },
          ],
          note: "Percentage-point change in overall industrial vacancy, Cushman & Wakefield submarkets. South is left out because its inventory was revised during the year.",
        },
        { kind: "quote", text: "Tesla is back, headlining approximately 3.5 msf of Q3 2026 signings with over 538,000 sf leased in the Southeast submarket, a second major deal in 2026.", source: "Cushman & Wakefield, Austin Industrial MarketBeat, Q3 2026 (all of Austin)" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Overall office vacancy across 10 Travis County submarkets, weighted by inventory (line), and the number of those submarkets with positive net absorption in the quarter (bars). Cushman & Wakefield quarterly reports, 1Q 2019 to 3Q 2026, excluding 2Q 2020 and 2Q 2021.",
  lineLabel: "Office vacancy, inventory-weighted",
  barLabel: "Submarkets absorbing space",
  unit: "%",
  sources: [
    { label: "Cushman & Wakefield, Austin Office MarketBeat reports", detail: "29 quarterly reports, 1Q 2019 to 3Q 2026, excluding 2Q 2020 and 2Q 2021: overall vacancy, full-service asking rent per square foot per year, quarterly net absorption, space under construction and inventory for CBD, Central, East, Far Northwest, North Central, Northeast, Northwest, South Central, Southeast and Southwest. Round Rock, in Williamson County, is left out" },
    { label: "Cushman & Wakefield, Austin Industrial MarketBeat reports", detail: "28 quarterly reports, 1Q 2019 to 3Q 2026, excluding 3Q 2019, 1Q 2020 and 1Q 2024. Fields: overall vacancy, warehouse/distribution net asking rent per square foot per year, quarterly net absorption, space under construction and inventory. 1Q 2019 to 3Q 2022: North Central, Northeast, South Central and Southwest. 4Q 2022 on: Central, East, Far Northeast, North, Northeast, Northwest, South and Southeast. Submarkets mostly in Williamson and Hays counties, and the pre-2022 Southeast submarket, which included Kyle, are left out" },
    { label: "Cushman & Wakefield, Austin MarketBeats, Q1 2024 to Q3 2026", detail: "Quoted for market commentary and key lease and sale transactions. Their market-wide figures cover all of Austin" },
    { label: "Calculations", detail: "County-level rates are averages of the submarket rates weighted by inventory. Year-over-year comparisons skip quarters in which Cushman & Wakefield revised a submarket's inventory by more than 8% down or 15% up." },
  ],
};
