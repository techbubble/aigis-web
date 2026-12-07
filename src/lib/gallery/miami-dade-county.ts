import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from miami_dade_county_commercial_submarkets.csv
// (overall vacancy, asking rent, net absorption, space under construction and
// inventory for 13 office and 9 industrial submarkets in Miami-Dade County,
// transcribed from the submarket tables of Cushman & Wakefield's quarterly
// Miami-Dade office and industrial MarketBeat reports, 1Q 2019 to 3Q 2026), or
// is quoted from Cushman & Wakefield's Q3 2026 Miami office and industrial
// MarketBeats or its Q2 2026 office MarketBeat. Office reports for 1Q 2021,
// 2Q 2021, 3Q 2024 and 1Q 2025 and the 3Q 2019 industrial report were not
// available. The 1Q 2020 office and 1Q 2022 industrial reports were left out
// because their table rows are offset from the submarket names. Office net
// absorption is the published quarterly figure; industrial net absorption is
// the published year-to-date figure, and annual totals are the fourth-quarter
// year-to-date values. Coconut Grove's 3Q 2026 office absorption is left blank
// because its quarterly and year-to-date columns conflict. County-level rates
// are inventory-weighted averages of the submarket rates, computed for this
// story.

export const sample: Sample = {
  id: "miami-dade-county",
  title: "Miami-Dade County Commercial Real Estate",
  tagline: "Cushman & Wakefield submarket vacancy and rents with Cushman & Wakefield MarketBeat reports",
  blurb: "Quarterly office and industrial vacancy, asking rents, net absorption and construction for 22 Miami-Dade County submarkets from 2019 to the third quarter of 2026. Includes Cushman & Wakefield's Q3 2026 Miami office and industrial MarketBeats and its Q2 2026 office MarketBeat.",
  files: [
    "miami_dade_county_commercial_submarkets.csv",
    "cushman_wakefield_miami_office_q3_2026.pdf",
    "cushman_wakefield_miami_industrial_q3_2026.pdf",
    "cushman_wakefield_miami_office_q2_2026.pdf",
  ],
  sources: [
    { label: "Office and industrial vacancy and rents by submarket, Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Cushman & Wakefield Miami Office MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Miami Industrial MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Miami Office MarketBeat, Q2 2026", kind: "pdf" },
  ],
  accent: "#2dd4bf",
  theme: "neon",
  topic: "Sun Belt",
  cover: "/samples/miami-dade-county/cover.jpg",
};

// Industrial vacancy across the 9 industrial submarkets, weighted by
// inventory, and the number of those submarkets with positive year-to-date
// net absorption. 3Q 2019 and 1Q 2022 are missing (see header).
const SERIES: Story["series"] = [
  ["2019-01", 4.5, 7], ["2019-04", 3.9, 8], ["2019-10", 4.1, 7], ["2020-01", 4.2, 3],
  ["2020-04", 4.7, 5], ["2020-07", 4.8, 6], ["2020-10", 4.8, 7], ["2021-01", 5.2, 8],
  ["2021-04", 3.4, 8], ["2021-07", 3.3, 8], ["2021-10", 2.7, 8], ["2022-04", 2.3, 7],
  ["2022-07", 2.0, 7], ["2022-10", 2.1, 8], ["2023-01", 1.6, 4], ["2023-04", 1.6, 6],
  ["2023-07", 1.8, 4], ["2023-10", 2.4, 4], ["2024-01", 4.3, 5], ["2024-04", 4.5, 6],
  ["2024-07", 5.4, 5], ["2024-10", 5.6, 5], ["2025-01", 6.1, 4], ["2025-04", 6.4, 4],
  ["2025-07", 6.2, 6], ["2025-10", 6.6, 5], ["2026-01", 6.5, 4], ["2026-04", 6.3, 5],
  ["2026-07", 5.6, 7],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "miami-dade-county",
  kicker: "Sun Belt · Miami-Dade County · 13 office and 9 industrial submarkets · 2019 to 2026",
  headline: "Brickell office asking rents more than doubled to $91.52 a square foot from 2019 to 2026 as Northwest Dade added 10.8 million square feet of industrial space",
  dek: "Brickell's full-service asking rent rose 112.0% from the first quarter of 2019 to the third quarter of 2026, and Miami Beach reached $105.39, the highest of the county's office submarkets. Office vacancy across Miami-Dade's 12 current office submarkets was 13.9% in the third quarter of 2026, down from 15.0% a year earlier. Industrial inventory in the county's 9 industrial submarkets grew 14.8% to 183.0 million square feet; Northwest Dade grew from 2.2 million to 12.9 million. Data are quarterly Cushman & Wakefield submarket figures since 2019 and its Q2 and Q3 2026 Miami reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "$91.52", label: "Brickell office rent", detail: "Brickell full-service asking rent per square foot per year in 3Q 2026, up 112.0% from $43.18 in 1Q 2019; it peaked at $94.25 in 3Q 2025" },
    { value: "13.9%", label: "Office vacancy", detail: "Inventory-weighted vacancy across the 12 current Miami-Dade office submarkets in 3Q 2026, down from 15.0% in 3Q 2025; Biscayne/Wynwood/Design fell 8.8 points in the year" },
    { value: "10.8M sf", label: "Northwest Dade growth", detail: "Northwest Dade industrial inventory grew from 2.19 million square feet in 1Q 2019 to 12.94 million in 3Q 2026; it absorbed a net 7.91 million square feet from 2019 to 2025, 38.5% of the county total" },
    { value: "5.6%", label: "Industrial vacancy", detail: "Inventory-weighted vacancy across the 9 industrial submarkets in 3Q 2026, down from a series high of 6.6% in 4Q 2025 and up from a low of 1.6% in 2023" },
  ],
  sections: [
    {
      heading: "Miami-Dade industrial inventory and vacancy, 2019 to 2026",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield tracks 9 industrial submarkets in Miami-Dade County, from Airport East/Downtown and the Airport West district around Doral to Medley, Hialeah, Northwest Dade and South Dade. Their combined inventory grew from 159.4 million square feet in the first quarter of 2019 to 183.0 million in the third quarter of 2026, a gain of 14.8%. Annual net absorption was 5.75 million square feet in 2021 and 5.35 million in 2022, then 1.54 million in 2023, 343,257 in 2024 and 1.92 million in 2025." },
        { kind: "p", text: "Weighted by inventory, industrial vacancy fell from 4.5% at the start of 2019 to 1.6% in the first half of 2023. Space under construction in the 9 submarkets peaked at 7.9 million square feet in the third quarter of 2022. Vacancy rose to 6.6% at the end of 2025, as inventory grew by 13.7 million square feet over 2023 to 2025, and fell to 5.6% in the third quarter of 2026. Seven of the 9 submarkets had positive year-to-date net absorption in the third quarter of 2026." },
        { kind: "chart" },
        { kind: "quote", text: "Miami’s industrial market improved further in Q3, recording the lowest vacancy rate in Florida at 5.6% and the only year-over-year (YOY) decline in the state.", source: "Cushman & Wakefield, Miami Industrial MarketBeat, Q3 2026" },
      ],
    },
    {
      heading: "Northwest Dade and North Central Dade industrial",
      blocks: [
        { kind: "p", text: "Northwest Dade's inventory grew from 2.19 million square feet in early 2019 to 12.94 million in the third quarter of 2026. It absorbed a net 7.91 million square feet from 2019 to 2025, 38.5% of the 20.53 million absorbed by the 9 submarkets, and had more than 1.3 million square feet of positive annual absorption in each year from 2021 to 2024. Its vacancy was 34.7% in the first quarter of 2021, when its inventory grew from 3.52 million to 5.18 million square feet, 0.1% in the third quarter of 2022 and 8.2% in the third quarter of 2026." },
        { kind: "p", text: "North Central Dade vacancy was 9.7% in the second quarter of 2026 and 5.8% in the third. Its year-to-date net absorption went from negative 60,555 square feet through June to 1,275,451 through September, 71.5% of the county's 1,783,398. Its warehouse/distribution asking rent was $12.32 a square foot a year, net, the lowest of the 9 submarkets." },
        { kind: "quote", text: "Notable Q3 move-ins included Pepsi, which occupied approximately 793,000 sf, and Ryder, approximately 409,000 sf.", source: "Cushman & Wakefield, Miami Industrial MarketBeat, Q3 2026" },
        { kind: "p", text: "Cushman & Wakefield's key sales show BGRE selling 3811 W 108th St in Northwest Dade, 456,067 square feet, to Ares Management Corporation for $108.7 million in the third quarter of 2026. Its key leases include Walmart's 235,812 square feet at 10900 NW 138th St in Airport North/Medley." },
      ],
    },
    {
      heading: "Industrial rents and submarkets with rising vacancy",
      blocks: [
        { kind: "p", text: "Warehouse/distribution asking rents more than doubled from 2019 to their peaks in the largest submarkets and then declined. In Airport West, the largest submarket at 48.4 million square feet, the rent rose from $8.33 a square foot in early 2019 to $19.34 in the first quarter of 2025 and was $16.06 in the third quarter of 2026. Airport North/Medley went from $7.57 to a peak of $18.35 in 2024 and $16.95 in the third quarter of 2026." },
        {
          kind: "ranks",
          title: "Change in industrial vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "North Central Dade", value: -3.8 },
            { place: "Northwest Dade", value: -1.7 },
            { place: "Hialeah", value: -0.6 },
          ],
          laggards: [
            { place: "Miami Lakes", value: 3.8 },
            { place: "South Dade", value: 2.3 },
            { place: "Airport East/Downtown", value: 0.8 },
          ],
          note: "Percentage-point change in overall industrial vacancy, Cushman & Wakefield submarkets. Miami Lakes inventory grew 6.6% during the year.",
        },
        { kind: "quote", text: "Warehouse/Distribution (W/D) product followed a similar trend, with asking rents falling 9.7% YOY to $14.90 psf.", source: "Cushman & Wakefield, Miami Industrial MarketBeat, Q3 2026 (all of Miami-Dade)" },
      ],
    },
    {
      heading: "Miami-Dade office vacancy and rents",
      blocks: [
        { kind: "p", text: "Brickell, 6.91 million square feet, was 6.5% vacant in the fourth quarter of 2022, its lowest reading since 2019. Its inventory grew by 556,035 square feet in 2024, and vacancy reached 16.9% in the fourth quarter of that year. Brickell absorbed 128,542 square feet in the first three quarters of 2026 and its vacancy fell to 12.0%. It had 1.45 million square feet under construction in the third quarter of 2026, up from none in the second quarter, out of 1.84 million in the county." },
        { kind: "p", text: "Full-service asking rents in all 12 current office submarkets were higher in the third quarter of 2026 than in early 2019. Brickell went from $43.18 to $91.52 a square foot a year, Biscayne/Wynwood/Design from $39.10 to $83.51, Downtown Miami from $45.79 to $68.87 and Coral Gables from $39.63 to $65.18. Miami Beach rose from $78.66 to $105.39 in the year to the third quarter of 2026, while its inventory grew from 1.45 million to 1.60 million square feet and its vacancy rose from 13.8% to 21.2%." },
        { kind: "quote", text: "Miami Beach led all submarkets with rent growth of 32.0% YOY, largely reflecting the delivery of The Well Bay Harbor Islands, which introduced higher-priced space to the submarket.", source: "Cushman & Wakefield, Miami Office MarketBeat, Q3 2026" },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Biscayne/Wynwood/Design", value: -8.8 },
            { place: "Brickell", value: -3.7 },
            { place: "South Gables/South Miami", value: -2.3 },
            { place: "Airport West", value: -1.8 },
          ],
          laggards: [
            { place: "Miami Beach", value: 7.4 },
            { place: "Coconut Grove", value: 6.1 },
            { place: "Coral Way", value: 3.3 },
          ],
          note: "Percentage-point change in overall office vacancy, Cushman & Wakefield submarkets. Miami Beach inventory grew 10.3% during the year.",
        },
        { kind: "p", text: "Downtown Miami was 20.0% vacant in the third quarter of 2026, compared with 23.0% in early 2019, and had negative 49,285 square feet of net absorption in the quarter. Cushman & Wakefield reported City National Bank's move of its 134,000-square-foot headquarters from Downtown to Coral Gables in the third quarter, where vacancy fell from 16.7% to 14.1%. Kirkland & Ellis took occupancy of more than 90,000 square feet at 830 Brickell in the second quarter and Microsoft 37,000 square feet in the third. Cushman & Wakefield cut the inventories of nine office submarkets by more than 8% in the first quarter of 2022; rates are compared within each definition." },
        { kind: "quote", text: "Construction activity accelerated significantly, with approximately 1.8 million square feet (msf) underway, placing Miami among the top five U.S. markets by total office space under construction.", source: "Cushman & Wakefield, Miami Office MarketBeat, Q3 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Overall industrial vacancy across 9 Miami-Dade County submarkets, weighted by inventory (line), and the number of those submarkets with positive year-to-date net absorption (bars). Cushman & Wakefield quarterly reports, 1Q 2019 to 3Q 2026, excluding 3Q 2019 and 1Q 2022.",
  lineLabel: "Industrial vacancy, inventory-weighted",
  barLabel: "Submarkets absorbing space, year to date",
  unit: "%",
  sources: [
    { label: "Cushman & Wakefield, Miami-Dade Office MarketBeat reports", detail: "26 quarterly reports, 1Q 2019 to 3Q 2026, excluding 1Q 2020, 1Q 2021, 2Q 2021, 3Q 2024 and 1Q 2025: overall vacancy, full-service asking rent for all classes per square foot per year, quarterly net absorption, space under construction and inventory for Brickell, Downtown Miami, Biscayne/Wynwood/Design (Biscayne until 3Q 2022), Airport West, Coconut Grove, Coral Gables, Coral Way, Miami Beach, Miami Lakes, Northeast Dade, South Gables/South Miami, South Dade and East Airport/Central Dade (until 4Q 2021)" },
    { label: "Cushman & Wakefield, Miami-Dade Industrial MarketBeat reports", detail: "29 quarterly reports, 1Q 2019 to 3Q 2026, excluding 3Q 2019 and 1Q 2022: overall vacancy, warehouse/distribution net asking rent per square foot per year, year-to-date net absorption, space under construction and inventory for Airport East/Downtown (Hialeah East/Downtown until 2Q 2020), Airport North/Medley, Airport West, Hialeah, Miami Lakes, North Central Dade, Northeast Dade, Northwest Dade and South Dade" },
    { label: "Cushman & Wakefield, Miami MarketBeats, Q2 and Q3 2026", detail: "Quoted for market commentary, key lease and sale transactions and move-ins. Their market-wide figures cover all of Miami-Dade County" },
    { label: "Calculations", detail: "County-level rates are averages of the submarket rates weighted by inventory. Annual industrial absorption is the fourth-quarter year-to-date figure. Year-over-year comparisons skip quarters in which Cushman & Wakefield cut a submarket's inventory by more than 8% or raised it by more than 15% beyond its space under construction." },
  ],
};
