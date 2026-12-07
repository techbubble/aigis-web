import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from cook_county_commercial_submarkets.csv
// (overall vacancy, asking rent, quarterly and year-to-date net absorption,
// space under construction and inventory for 11 office and 7 industrial
// submarkets in Cook County, transcribed from the submarket tables of Cushman &
// Wakefield's quarterly Chicago CBD office, Chicago suburban office and Chicago
// industrial MarketBeat reports, 1Q 2019 to 3Q 2026), or is quoted from
// Cushman & Wakefield's Q3 2026 Chicago CBD office, suburban office and
// industrial MarketBeats. The 3Q 2019 industrial report was not available.
// Cushman & Wakefield re-based its industrial inventories in 3Q 2020 and
// revised the Central Northwest and Southwest office inventories in 1Q 2022.
// Downtown and county-level industrial rates are inventory-weighted averages of
// the submarket rates, computed for this story. Industrial net absorption is
// published year to date only; multi-year totals add each year's fourth-quarter
// year-to-date figure and the 2026 figure through the third quarter.

export const sample: Sample = {
  id: "cook-county",
  title: "Cook County Commercial Real Estate",
  tagline: "Cushman & Wakefield submarket vacancy with Cushman & Wakefield MarketBeat reports",
  blurb: "Quarterly office and industrial vacancy, asking rents, net absorption and construction for 18 Cook County submarkets, from the Loop and Fulton Market to O'Hare and the south suburbs, 2019 to the third quarter of 2026. Includes Cushman & Wakefield's Q3 2026 Chicago office and industrial MarketBeats.",
  files: [
    "cook_county_commercial_submarkets.csv",
    "cushman_wakefield_chicago_cbd_office_q3_2026.pdf",
    "cushman_wakefield_chicago_suburban_office_q3_2026.pdf",
    "cushman_wakefield_chicago_industrial_q3_2026.pdf",
  ],
  sources: [
    { label: "Office and industrial vacancy by submarket, Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Cushman & Wakefield Chicago CBD Office MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Chicago Suburban Office MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Chicago Industrial MarketBeat, Q3 2026", kind: "pdf" },
  ],
  accent: "#1769ff",
  theme: "blueprint",
  topic: "Midwest",
  cover: "/samples/cook-county/cover.jpg",
};

// Overall office vacancy across Chicago's seven downtown submarkets, weighted
// by inventory, and the number of those submarkets with positive net
// absorption in the quarter.
const SERIES: Story["series"] = [
  ["2019-01", 13.8, 5], ["2019-04", 13.4, 3], ["2019-07", 13.2, 2], ["2019-10", 14.1, 3],
  ["2020-01", 14.1, 3], ["2020-04", 15.2, 1], ["2020-07", 15.4, 3], ["2020-10", 16.4, 2],
  ["2021-01", 17.9, 0], ["2021-04", 19.5, 0], ["2021-07", 20.8, 0], ["2021-10", 20.3, 1],
  ["2022-01", 21.5, 1], ["2022-04", 21.9, 3], ["2022-07", 21.9, 2], ["2022-10", 22.3, 1],
  ["2023-01", 23.1, 1], ["2023-04", 23.7, 1], ["2023-07", 23.4, 3], ["2023-10", 23.5, 2],
  ["2024-01", 24.7, 0], ["2024-04", 25.2, 0], ["2024-07", 25.6, 1], ["2024-10", 26.2, 0],
  ["2025-01", 26.4, 1], ["2025-04", 26.7, 1], ["2025-07", 26.6, 1], ["2025-10", 26.9, 0],
  ["2026-01", 27.5, 3], ["2026-04", 27.2, 3], ["2026-07", 27.2, 1],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "cook-county",
  kicker: "Midwest · Cook County · 11 office and 7 industrial submarkets · 2019 to 2026",
  headline: "Fulton Market absorbed 2.2 million square feet of office space since 2019 while Chicago's six other downtown submarkets lost a net 31.3 million",
  dek: "Office vacancy across Chicago's seven downtown submarkets rose from 13.8% in early 2019 to 27.2% in the third quarter of 2026. Fulton Market's office inventory grew 123% over the period and its vacancy was 15.4%, the lowest downtown. The East Loop reached 34.6% and the Central Loop 31.1%. Cook County's seven industrial submarkets absorbed a net 17.4 million square feet from 2019 and were 4.0% vacant. Data are quarterly Cushman & Wakefield submarket figures since 2019 and its Q3 2026 Chicago reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "2.2M sf", label: "Fulton Market absorption", detail: "Net office absorption in the Fulton Market District from 1Q 2019 to 3Q 2026, the only one of Chicago's seven downtown submarkets with a positive total; its inventory grew from 3.1 million to 6.9 million square feet" },
    { value: "34.6%", label: "East Loop vacancy", detail: "East Loop office vacancy in 3Q 2026, the highest reading since the series began and up from 15.1% in 1Q 2019" },
    { value: "27.2%", label: "Downtown office vacancy", detail: "Office vacancy across the seven downtown submarkets in 3Q 2026, weighted by inventory, up from 13.8% in 1Q 2019" },
    { value: "6.5M sf", label: "Western Cook industrial", detail: "Net industrial absorption in Western Cook County from 2019 through 3Q 2026, the most of Cook County's seven industrial submarkets; its vacancy fell from 5.1% to 3.7% in the third quarter of 2026" },
  ],
  sections: [
    {
      heading: "Downtown Chicago office vacancy, 2019 to 2026",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield divides downtown Chicago into seven office submarkets: the Central Loop, East Loop, West Loop, Far West Loop, Fulton Market District, River North and North Michigan Avenue. Together they held 141.4 million square feet in the third quarter of 2026. Weighted by inventory, their vacancy was 13.8% in the first quarter of 2019, rose at the end of each year from 2020 to 2025 and reached 27.5% in the first quarter of 2026. It was 27.2% in the second and third quarters." },
        { kind: "p", text: "The seven submarkets recorded a combined net absorption of negative 29.1 million square feet over the 31 quarters. In 18 of those quarters no more than one of the seven absorbed space, and in seven none did. Three did so in each of the first two quarters of 2026. No downtown office space was under construction in 2026, compared with 6.4 million square feet at the end of 2019." },
        { kind: "chart" },
        { kind: "quote", text: "Trophy buildings have been the only asset class to record consistent positive absorption over the last several quarters, totaling 610,000 sf YTD.", source: "Cushman & Wakefield, Chicago CBD Office MarketBeat, Q3 2026" },
      ],
    },
    {
      heading: "Fulton Market and the Loop",
      blocks: [
        { kind: "p", text: "Fulton Market's office inventory grew from 3.1 million square feet in early 2019 to 6.9 million in 2026, a 123% increase, as new buildings were completed. Its vacancy rose from 11.7% to 39.8% in the third quarter of 2021, when 5.6 million square feet was in the inventory, and fell to 13.2% by mid-2024. It was 15.4% in the third quarter of 2026, the lowest of the seven downtown submarkets, with a full-service asking rent of $55.29 a square foot a year, the highest downtown. Fulton Market's net absorption over the period was positive 2.2 million square feet." },
        { kind: "p", text: "The Central Loop went from 15.3% vacant in 2019 to 31.1% in 2026 and its inventory fell from 33.5 million to 31.4 million square feet. Its quarterly net absorption added up to negative 10.0 million square feet, the most of any submarket. The East Loop rose from 15.1% to 34.6%, its highest reading. The West Loop, the largest submarket at 54.3 million square feet, went from 14.0% to 22.8% and accounted for 2.5 million of the 4.8 million square feet of downtown leasing in the first three quarters of 2026. River North went from 10.7% to a peak of 32.0% at the end of 2025 and was 29.0% in the third quarter of 2026." },
        { kind: "quote", text: "Despite overall net absorption remaining negative, Fulton Market and River North outperformed other CBD submarkets, recording positive absorption of 367,450 sf and 64,559 sf, respectively, through Q3 2026.", source: "Cushman & Wakefield, Chicago CBD Office MarketBeat, Q3 2026" },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "River North", value: -2.5 },
            { place: "Near North", value: -2.4 },
            { place: "Southwest", value: -1.0 },
            { place: "West Loop", value: -0.5 },
          ],
          laggards: [
            { place: "Central Loop", value: 2.4 },
            { place: "East Loop", value: 2.1 },
            { place: "O'Hare", value: 1.6 },
            { place: "Fulton Market", value: 1.3 },
          ],
          note: "Percentage-point change in overall office vacancy, Cushman & Wakefield submarkets in Cook County. North Michigan Avenue and Central Northwest are left out because their inventories fell more than 5% during the year.",
        },
        { kind: "p", text: "Third-quarter 2026 transactions in Cushman & Wakefield's report included Morningstar's 275,000-square-foot new lease at 100 West Randolph Street, the former Thompson Center, in the Central Loop; Stripe's 220,941-square-foot renewal and expansion at 350 North Orleans Street in River North; and the sale of 55 West Monroe Street, 803,046 square feet in the Central Loop, for $24.0 million, or $30 a square foot. In Fulton Market, 315 North Racine Avenue sold for $27.5 million, or $292 a square foot." },
      ],
    },
    {
      heading: "Suburban Cook County office",
      blocks: [
        { kind: "p", text: "Four of Cushman & Wakefield's suburban office submarkets lie mostly in Cook County. O'Hare, at 12.7 million square feet, rose from 17.4% vacant in 2019 to 22.2% in the third quarter of 2026, its highest reading, while its asking rent rose from $26.03 to $32.95 a square foot. Central Northwest, around Schaumburg, went from 28.4% to 33.4%, also a series high, and its inventory fell from 20.5 million to 15.9 million square feet. Near North, around Evanston and Skokie, was 17.7% vacant, its lowest since early 2021. Southwest was 11.9%." },
        { kind: "quote", text: "Although vacancy in these submarkets rose 110 bps YOY to 21.5% as of Q3 2026, it remained below the market average of 24.1%, with Near North the strongest performer at 17.7%.", source: "Cushman & Wakefield, Chicago Suburban Office MarketBeat, Q3 2026, on O'Hare, the Eastern East/West Corridor and Near North" },
      ],
    },
    {
      heading: "Cook County industrial",
      blocks: [
        { kind: "p", text: "Seven of Cushman & Wakefield's 20 Chicago-area industrial submarkets are in Cook County: Chicago North, Chicago South, Northern Cook County, Northwest Cook County, O'Hare, the South Suburbs and Western Cook County. They held 596.7 million square feet in the third quarter of 2026, 45.5% of the metro inventory. Weighted by inventory, their vacancy was 4.3% in early 2019, fell to 3.4% at the end of 2022, was 4.5% in mid-2025 and in the second quarter of 2026, and was 4.0% in the third quarter of 2026." },
        { kind: "p", text: "From 2019 through the third quarter of 2026 the seven absorbed a net 17.4 million square feet. Western Cook County absorbed 6.5 million, including 1.4 million in the first three quarters of 2026, and its vacancy fell from 5.1% to 3.7% in the third quarter. O'Hare absorbed 4.7 million and the South Suburbs 3.8 million. Chicago North had negative net absorption of 1.0 million square feet and its vacancy rose from a low of 2.2% in early 2020 to 4.4%. O'Hare's warehouse and distribution asking rent rose from $5.37 to $9.96 a square foot a year, net." },
        {
          kind: "ranks",
          title: "Change in industrial vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Western Cook County", value: -2.1 },
            { place: "O'Hare", value: -0.4 },
            { place: "Northern Cook County", value: -0.3 },
            { place: "South Suburbs", value: -0.3 },
          ],
          laggards: [
            { place: "Northwest Cook County", value: 1.0 },
            { place: "Chicago North", value: -0.1 },
            { place: "Chicago South", value: -0.1 },
          ],
          note: "Percentage-point change in overall industrial vacancy, Cushman & Wakefield submarkets in Cook County. O'Hare extends into DuPage County.",
        },
        { kind: "p", text: "Space under construction in the seven submarkets peaked at 9.9 million square feet in the first quarter of 2023 and was 2.6 million in the third quarter of 2026, 17.5% of the 14.8 million square feet under construction in the metro area. Chicago South had 1.0 million square feet under way." },
        { kind: "quote", text: "Most of this space is concentrated in three submarkets: the Interstate 80 Corridor, Interstate 55 Corridor, and Chicago South, which together account for 3.9 msf, or 61.0%, of speculative space under construction.", source: "Cushman & Wakefield, Chicago Industrial MarketBeat, Q3 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Overall office vacancy across Chicago's seven downtown submarkets, weighted by inventory (line), and the number of those submarkets with positive net absorption in the quarter (bars). Cushman & Wakefield quarterly reports, 1Q 2019 to 3Q 2026.",
  lineLabel: "Downtown office vacancy, inventory-weighted",
  barLabel: "Submarkets absorbing space",
  unit: "%",
  sources: [
    { label: "Cushman & Wakefield, Chicago CBD Office MarketBeat reports", detail: "31 quarterly reports, 1Q 2019 to 3Q 2026: overall vacancy, full-service gross asking rent per square foot per year, quarterly and year-to-date net absorption, space under construction and inventory for the Central Loop, East Loop, West Loop, Far West Loop, Fulton Market District, River North and North Michigan Avenue" },
    { label: "Cushman & Wakefield, Chicago Suburban Office MarketBeat reports", detail: "31 quarterly reports, 1Q 2019 to 3Q 2026: the same fields for O'Hare, Central Northwest, Near North and Southwest (Southwest Corridor in 2019 and 2020). Suburban submarkets mostly in DuPage, Lake, Kane and McHenry counties are left out" },
    { label: "Cushman & Wakefield, Chicago Industrial MarketBeat reports", detail: "30 quarterly reports, 1Q 2019 to 3Q 2026, excluding 3Q 2019: overall vacancy, net warehouse/distribution asking rent per square foot per year, year-to-date net absorption, space under construction and inventory for Chicago North, Chicago South, Northern Cook County, Northwest Cook County, O'Hare, South Suburbs and Western Cook County. The Interstate 55 and Interstate 80 Corridors, mostly in Will and DuPage counties, are left out" },
    { label: "Cushman & Wakefield, Chicago MarketBeats, Q3 2026", detail: "Quoted for market commentary and key lease and sale transactions. Their market-wide figures cover the Chicago CBD, all Chicago suburbs or the Chicago industrial market" },
    { label: "Calculations", detail: "Downtown office and county industrial rates are averages of the submarket rates weighted by inventory. Office absorption totals add the published quarterly figures; industrial totals add each year's fourth-quarter year-to-date figure. Year-over-year comparisons skip quarters in which Cushman & Wakefield revised a submarket's inventory by more than 8% down or 15% up without matching completions, and the 3Q 2020 industrial re-basing." },
  ],
};
