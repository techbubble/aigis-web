import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from dallas_county_commercial_submarkets.csv
// (overall vacancy, asking rent, quarterly net absorption, space under
// construction and inventory for 12 office and 12 industrial submarkets in
// Dallas County, transcribed from the submarket tables of Cushman &
// Wakefield's quarterly Dallas/Fort Worth office and industrial MarketBeat
// reports, 1Q 2019 to 3Q 2026), or is quoted from Cushman & Wakefield's Q3
// 2026 Dallas/Fort Worth office and industrial MarketBeats or its Q2 2026
// industrial MarketBeat. The 3Q 2019 industrial report was not available.
// The 1Q 2019 rows for CBD Core, Arts District and West End were left out
// because their published rates do not match their own vacant-space figures;
// Uptown/Turtle Creek starts in 2Q 2019, when Cushman & Wakefield merged
// Uptown and Turtle Creek. County-level industrial rates are inventory-
// weighted averages of the submarket rates, computed for this story.

export const sample: Sample = {
  id: "dallas-county",
  title: "Dallas County Commercial Real Estate",
  tagline: "Cushman & Wakefield submarket vacancy with Cushman & Wakefield MarketBeat reports",
  blurb: "Quarterly office and industrial vacancy, asking rents, net absorption and construction for 24 Dallas County submarkets from 2019 to the third quarter of 2026. Includes Cushman & Wakefield's Q2 and Q3 2026 Dallas/Fort Worth MarketBeats.",
  files: [
    "dallas_county_commercial_submarkets.csv",
    "cushman_wakefield_dallas_fort_worth_office_q3_2026.pdf",
    "cushman_wakefield_dallas_fort_worth_industrial_q3_2026.pdf",
    "cushman_wakefield_dallas_fort_worth_industrial_q2_2026.pdf",
  ],
  sources: [
    { label: "Office and industrial vacancy by submarket, Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Cushman & Wakefield Dallas/Fort Worth Office MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Dallas/Fort Worth Industrial MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Dallas/Fort Worth Industrial MarketBeat, Q2 2026", kind: "pdf" },
  ],
  accent: "#1769ff",
  theme: "fresco",
  topic: "Sun Belt",
  cover: "/samples/dallas-county/cover.jpg",
};

// Industrial vacancy across the 12 industrial submarkets, weighted by
// inventory, and the number of those submarkets with positive net absorption
// in the quarter. 3Q 2019 is missing because the report was not available.
const SERIES: Story["series"] = [
  ["2019-01", 7.3, 6], ["2019-04", 7.2, 6], ["2019-10", 6.6, 11], ["2020-01", 6.0, 10],
  ["2020-04", 5.7, 9], ["2020-07", 5.7, 9], ["2020-10", 6.4, 7], ["2021-01", 6.8, 7],
  ["2021-04", 6.0, 9], ["2021-07", 5.5, 9], ["2021-10", 4.4, 10], ["2022-01", 4.0, 8],
  ["2022-04", 4.2, 9], ["2022-07", 4.0, 6], ["2022-10", 5.1, 4], ["2023-01", 5.9, 6],
  ["2023-04", 6.7, 6], ["2023-07", 6.7, 3], ["2023-10", 7.4, 3], ["2024-01", 8.2, 2],
  ["2024-04", 7.9, 9], ["2024-07", 8.6, 5], ["2024-10", 9.5, 5], ["2025-01", 9.6, 5],
  ["2025-04", 9.4, 9], ["2025-07", 8.8, 8], ["2025-10", 8.1, 8], ["2026-01", 8.1, 6],
  ["2026-04", 7.9, 8], ["2026-07", 7.6, 8],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "dallas-county",
  kicker: "Sun Belt · Dallas County · 12 office and 12 industrial submarkets · 2019 to 2026",
  headline: "South Dallas absorbed 43 million square feet of warehouse space since 2019 as downtown office vacancy reached 37%",
  dek: "Inventory in Dallas County's 12 industrial submarkets grew by 118 million square feet from 2019 to 2026, and the 12 absorbed a net 101.0 million square feet. South Dallas inventory grew 88.7% and its vacancy fell from 20.1% to 8.1%. CBD Core office vacancy was 37.4% in the third quarter of 2026, its highest since 2019. Office vacancy in Uptown/Turtle Creek and Preston Center fell over the past year. Data are quarterly Cushman & Wakefield submarket figures since 2019 and its Q2 and Q3 2026 Dallas/Fort Worth reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "42.9M sf", label: "South Dallas absorption", detail: "Net industrial absorption in South Dallas from 1Q 2019 to 3Q 2026, excluding 3Q 2019, 42.5% of the total for the county's 12 industrial submarkets; its inventory grew from 53.9 million to 101.7 million square feet" },
    { value: "8.1%", label: "South Dallas vacancy", detail: "South Dallas industrial vacancy in 3Q 2026, down 5.2 points in a year and from 20.1% in 1Q 2019, the largest one-year drop among the industrial submarkets" },
    { value: "37.4%", label: "CBD Core office", detail: "Office vacancy in Dallas's CBD Core in 3Q 2026, the highest reading since the series began and up from 27.6% in 2Q 2019" },
    { value: "-5.0 pts", label: "Uptown/Turtle Creek", detail: "Uptown/Turtle Creek office vacancy fell from 24.1% in 3Q 2025 to 19.1% in 3Q 2026, with 683,259 square feet of net absorption in the first three quarters of 2026" },
  ],
  sections: [
    {
      heading: "Dallas County industrial inventory and vacancy, 2019 to 2026",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield tracks 12 industrial submarkets in Dallas County, from DFW Airport and the Stemmons corridor to Garland, Mesquite and the I-20 and I-45 corridors of South Dallas. Their combined inventory grew from 519.8 million square feet in the first quarter of 2019 to 637.9 million in the third quarter of 2026, a gain of 22.7%. Over the 30 quarters reported, the 12 submarkets absorbed a net 101.0 million square feet." },
        { kind: "p", text: "Weighted by inventory, their vacancy fell from 7.3% at the start of 2019 to 4.0% in 2022, when up to 39.0 million square feet was under construction. Vacancy rose to 9.6% in the first quarter of 2025 as that space was completed. It fell in five of the next six quarters, to 7.6% in the third quarter of 2026. Eight of the 12 submarkets had positive net absorption in the third quarter of 2026." },
        { kind: "chart" },
        { kind: "quote", text: "In commitments over 50,000 square feet (sf), demand has been driven primarily by third-party logistics (25.2% of activity) and data center-related operators, suppliers and servicers (23.1% of activity).", source: "Cushman & Wakefield, Dallas/Fort Worth Industrial MarketBeat, Q3 2026 (all of DFW)" },
      ],
    },
    {
      heading: "South Dallas industrial",
      blocks: [
        { kind: "p", text: "South Dallas inventory grew from 53.9 million square feet in early 2019 to 101.7 million in the third quarter of 2026, an 88.7% increase. Space under construction peaked at 21.8 million square feet in the third quarter of 2022. South Dallas absorbed a net 42.9 million square feet over the period, compared with 19.7 million in DFW Airport and 15.6 million in Great Southwest." },
        { kind: "p", text: "South Dallas vacancy was 20.1% in the first quarter of 2019, fell to 7.8% in 2021, rose to 17.7% in early 2024 as new buildings were completed without tenants, and fell in every quarter of 2026, to 8.1%. Asking rents rose from $3.66 to $7.05 a square foot a year, net, the lowest of the 12 submarkets." },
        { kind: "quote", text: "on pace to achieve a vacancy rate of 6.4% by year-end 2026, the lowest level since 2007, due to large users such as DHL, Logistics Plus, and T1 Energy.", source: "Cushman & Wakefield, Dallas/Fort Worth Industrial MarketBeat, Q2 2026, on South Dallas" },
        { kind: "p", text: "Cushman & Wakefield's key transactions show DHL leasing 586,889 square feet at 1200 Pinto Road in the second quarter of 2026 and PepsiCo leasing 1,013,833 square feet at PointSouth Building 1, on I-45, in the third quarter. Mesquite's inventory grew from 19.4 million to 32.3 million square feet and its vacancy reached a series low of 5.8%." },
      ],
    },
    {
      heading: "Industrial submarkets with rising vacancy",
      blocks: [
        { kind: "p", text: "Vacancy rose over the past year in several older, closer-in submarkets. Brookhollow/Trinity reached 7.4% and Walnut Hill/Stemmons 5.7%, both series highs. Earlier in the decade they were at 2.3% and 1.2%. DFW Airport, which spans Dallas, Tarrant and Denton counties, rose from 2.6% in 2022 to 11.2% in the second and third quarters of 2026, the highest in the series. It has 3.47 million of the 11.19 million square feet under construction in the 12 submarkets, the most of any submarket." },
        {
          kind: "ranks",
          title: "Change in industrial vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "South Dallas", value: -5.2 },
            { place: "Mesquite", value: -2.4 },
            { place: "Garland", value: -1.4 },
          ],
          laggards: [
            { place: "Pinnacle/Turnpike", value: 2.2 },
            { place: "Brookhollow/Trinity", value: 1.3 },
            { place: "Walnut Hill/Stemmons", value: 1.0 },
          ],
          note: "Percentage-point change in overall industrial vacancy, Cushman & Wakefield submarkets. Central Dallas and Redbird are left out because their inventories were revised during the year.",
        },
        { kind: "quote", text: "Strong absorption has cleared almost all overbuilt space: for the first time since Q2 2023, only four submarkets have vacancy rates above 10.0%.", source: "Cushman & Wakefield, Dallas/Fort Worth Industrial MarketBeat, Q3 2026 (all of DFW; in Dallas County, DFW Airport at 11.2% and North Dallas/Metropolitan at 10.9%)" },
      ],
    },
    {
      heading: "Dallas County office vacancy",
      blocks: [
        { kind: "p", text: "CBD Core, Dallas's largest downtown submarket at 18.2 million square feet, was 27.6% vacant in the second quarter of 2019 and 37.4% in the third quarter of 2026, its highest reading in the series. Its net absorption since 2019 is negative 1.94 million square feet, and it has no space under construction. The West End was 34.0% vacant and the Arts District 28.3%. Las Colinas, the county's largest office submarket at 33.3 million square feet, went from 16.6% in 2019 to a peak of 29.8% at the end of 2025 and was 27.6% in the third quarter of 2026." },
        { kind: "p", text: "North of downtown, Uptown/Turtle Creek absorbed 683,259 square feet in the first three quarters of 2026 and its vacancy fell from 24.1% to 19.1% in a year. Its full-service asking rent rose 41.1% from 2019, to $64.40 a square foot a year, and it holds 1.80 million of the 1.86 million square feet of office space under construction in the 12 submarkets. Preston Center had the lowest office vacancy in the county, 5.3%." },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Uptown/Turtle Creek", value: -5.0 },
            { place: "Preston Center", value: -2.6 },
            { place: "Deep Ellum/East Dallas", value: -0.9 },
          ],
          laggards: [
            { place: "West End", value: 3.4 },
            { place: "LBJ Freeway", value: 1.4 },
            { place: "Las Colinas", value: 1.0 },
            { place: "CBD Core", value: 0.9 },
          ],
          note: "Percentage-point change in overall office vacancy, Cushman & Wakefield submarkets. West Love Field and Southwest Dallas are left out because their inventories were revised during the year.",
        },
        { kind: "quote", text: "There is effectively no ceiling for Trophy rents as global financial services and law firms compare Dallas pricing to gateway markets such as Manhattan and Miami which are 100%-250% more expensive.", source: "Cushman & Wakefield, Dallas/Fort Worth Office MarketBeat, Q3 2026" },
        { kind: "p", text: "Third-quarter office leases included Morgan Stanley's 673,248 square feet at 2401 McKinney Avenue in Uptown and 123,913 square feet at Fountain Place in the Arts District, and Amazon's 251,255 square feet at Galleria North Tower I. Cushman & Wakefield revised the LBJ Freeway, Far North Dallas and North Central Expressway boundaries in the third quarter of 2024, and their inventories changed in early 2022. Their rates are compared within each definition. Far North Dallas extends into Collin and Denton counties." },
        { kind: "quote", text: "User purchases, demolitions and conversions totaled 3.7 msf YTD and reduced competitive office inventory to its lowest level since Q4 2019.", source: "Cushman & Wakefield, Dallas/Fort Worth Office MarketBeat, Q3 2026 (all of DFW)" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Overall industrial vacancy across 12 Dallas County submarkets, weighted by inventory (line), and the number of those submarkets with positive net absorption in the quarter (bars). Cushman & Wakefield quarterly reports, 1Q 2019 to 3Q 2026, excluding 3Q 2019. DFW Airport and Great Southwest extend into Tarrant County.",
  lineLabel: "Industrial vacancy, inventory-weighted",
  barLabel: "Submarkets absorbing space",
  unit: "%",
  sources: [
    { label: "Cushman & Wakefield, Dallas/Fort Worth Office MarketBeat reports", detail: "31 quarterly reports, 1Q 2019 to 3Q 2026: overall vacancy, full-service asking rent per square foot per year, quarterly net absorption, space under construction and inventory for CBD Core, Arts District, West End, Uptown/Turtle Creek, North Central Expressway, Preston Center, Deep Ellum/East Dallas (East Dallas until 2Q 2024), West Love Field, LBJ Freeway, Far North Dallas, Las Colinas and Southwest Dallas. Submarkets mostly in Collin, Denton and Tarrant counties are left out" },
    { label: "Cushman & Wakefield, Dallas/Fort Worth Industrial MarketBeat reports", detail: "30 quarterly reports, 1Q 2019 to 3Q 2026, excluding 3Q 2019. Fields: overall vacancy, net asking rent per square foot per year, quarterly net absorption, space under construction and inventory for DFW Airport, Brookhollow/Trinity, Walnut Hill/Stemmons, North Dallas/Metropolitan, Valwood/N. Stemmons, Central Dallas, Garland, Mesquite, Pinnacle/Turnpike, Redbird, South Dallas and Great Southwest. DFW Airport extends into Tarrant and Denton counties and Great Southwest into Tarrant County" },
    { label: "Cushman & Wakefield, Dallas/Fort Worth MarketBeats, Q2 and Q3 2026", detail: "Quoted for market commentary and key lease transactions. Their market-wide figures cover all of Dallas/Fort Worth" },
    { label: "Calculations", detail: "County-level industrial rates are averages of the submarket rates weighted by inventory. Year-over-year comparisons skip quarters in which Cushman & Wakefield revised a submarket's inventory by more than 8% down or 15% up." },
  ],
};
