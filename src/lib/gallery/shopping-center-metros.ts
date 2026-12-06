import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from cushman_wakefield_shopping_center_markets_quarterly.csv
// (overall vacancy, asking rent, net absorption, space under construction and
// inventory for 84 U.S. shopping center markets, transcribed from the market
// tables of Cushman & Wakefield's quarterly U.S. Shopping Center (Retail)
// MarketBeat reports, 4Q 2019 to 3Q 2026; each quarter's vacancy, rent and
// absorption is the latest revision printed in a report up to a year later,
// inventory and construction are from that quarter's own report), from the
// U.S. totals in the same tables, or is quoted from the Q3 2026 and Q4 2020
// reports.

export const sample: Sample = {
  id: "shopping-center-metros",
  title: "U.S. Shopping Center Markets",
  tagline: "Cushman & Wakefield shopping center vacancy for 84 markets with U.S. Retail MarketBeat reports",
  blurb: "Quarterly shopping center vacancy, asking rents, net absorption and construction for 84 U.S. markets from the end of 2019 to the third quarter of 2026. Includes Cushman & Wakefield's national reports for Q4 2020 and Q3 2026.",
  files: [
    "cushman_wakefield_shopping_center_markets_quarterly.csv",
    "cushman_wakefield_us_shopping_center_marketbeat_q3_2026.pdf",
    "cushman_wakefield_us_shopping_center_marketbeat_q4_2020.pdf",
  ],
  sources: [
    { label: "Shopping center vacancy, rent, absorption and construction for 84 markets, Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Cushman & Wakefield U.S. Retail MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield U.S. Shopping Center MarketBeat, Q4 2020", kind: "pdf" },
  ],
  accent: "#1769ff",
  theme: "fresco",
  topic: "National",
  cover: "/samples/shopping-center-metros/cover.jpg",
};

// U.S. shopping center vacancy as published by Cushman & Wakefield (line),
// and the number of markets with vacancy above their year-earlier rate (bars).
const SERIES: Story["series"] = [
  ["2019-10", 6.4, 0], ["2020-01", 6.5, 0], ["2020-04", 6.8, 0], ["2020-07", 7.1, 0],
  ["2020-10", 7.2, 71], ["2021-01", 7.3, 72], ["2021-04", 7.1, 51], ["2021-07", 6.8, 19],
  ["2021-10", 6.5, 11], ["2022-01", 6.2, 4], ["2022-04", 6.0, 4], ["2022-07", 5.8, 5],
  ["2022-10", 5.6, 5], ["2023-01", 5.6, 13], ["2023-04", 5.4, 12], ["2023-07", 5.4, 21],
  ["2023-10", 5.3, 18], ["2024-01", 5.3, 29], ["2024-04", 5.3, 30], ["2024-07", 5.3, 41],
  ["2024-10", 5.3, 41], ["2025-01", 5.6, 50], ["2025-04", 5.8, 61], ["2025-07", 5.8, 59],
  ["2025-10", 5.8, 58], ["2026-01", 5.9, 54], ["2026-04", 5.9, 46], ["2026-07", 5.9, 46],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "shopping-center-metros",
  kicker: "National · Retail · 84 markets · 2019 to 2026",
  headline: "Shopping center vacancy was 5.9% in 3Q 2026, below 6.4% in 2019; it fell in 50 of 81 markets",
  dek: "U.S. shopping center vacancy peaked at 7.3% in early 2021, fell to 5.3% by the end of 2023 and was 5.9% in the third quarter of 2026, compared with 6.4% in late 2019. In 50 of 81 markets vacancy is lower than at the end of 2019. Nashville, Miami and Raleigh-Durham are near 3%. Buffalo and Rochester are above 10%. Data are quarterly Cushman & Wakefield figures for 84 markets since the end of 2019 and its national reports for Q4 2020 and Q3 2026.",
  dataThrough: "September 2026",
  readMinutes: 5,
  highlights: [
    { value: "5.9%", label: "U.S. vacancy", detail: "Cushman & Wakefield's national shopping center vacancy rate in 3Q 2026, against 6.4% in 4Q 2019, a high of 7.3% in 1Q 2021 and a low of 5.3% in 2024" },
    { value: "50 of 81", label: "Below 2019", detail: "Markets with shopping center vacancy lower in 3Q 2026 than in 4Q 2019; 19 were below 5%" },
    { value: "2.9%", label: "Nashville vacancy", detail: "The lowest shopping center vacancy of the 81 markets in 3Q 2026; Miami was 3.1% and Raleigh/Durham 3.2%" },
    { value: "15.1M sf", label: "Under construction", detail: "Shopping center space under construction across the U.S. markets in 3Q 2026, against 4.19 billion square feet of inventory" },
  ],
  sections: [
    {
      heading: "U.S. shopping center vacancy, 2019 to 2024",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield's national shopping center vacancy rate was 6.4% at the end of 2019. It rose to 7.3% in the first quarter of 2021, when 72 of 83 markets had more vacant space than a year earlier." },
        { kind: "quote", text: "Throughout 2020, a total of -26.0 msf came back to the market, the largest annual decline in occupancy ever recorded.", source: "Cushman & Wakefield, U.S. Shopping Center MarketBeat, Q4 2020" },
        { kind: "p", text: "In the first half of 2022, 4 of 81 markets were above their year-earlier rate. The national rate fell to 5.3% at the end of 2023 and stayed there for five quarters." },
        { kind: "chart" },
      ],
    },
    {
      heading: "Shopping center vacancy, 2025 to 2026",
      blocks: [
        { kind: "p", text: "Vacancy rose in 2025. In the second quarter of 2025, 61 of 81 markets were above their year-earlier rate, the most since early 2021. The national rate reached 5.9% at the start of 2026 and was 5.9% in the third quarter of 2026, when 46 markets were above their year-earlier rate." },
        { kind: "p", text: "Buffalo had the highest vacancy of the 81 markets in the third quarter of 2026, 11.5%, up from 4.5% at the end of 2019 and 1.3 points higher than a year earlier. Rochester was next at 10.1%, then Montgomery at 9.3%, New Haven at 9.1% and Northwest Arkansas at 9.0%, up 1.7 points in a year." },
        {
          kind: "ranks",
          title: "Change in shopping center vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Syracuse", value: -1.8 },
            { place: "Knoxville", value: -1.5 },
            { place: "Bakersfield", value: -1.3 },
            { place: "Detroit", value: -1.0 },
            { place: "Omaha", value: -1.0 },
          ],
          laggards: [
            { place: "Northwest Arkansas", value: 1.7 },
            { place: "El Paso", value: 1.4 },
            { place: "Buffalo", value: 1.3 },
            { place: "Memphis", value: 1.2 },
            { place: "Akron", value: 1.2 },
          ],
          note: "Percentage-point change in overall shopping center vacancy, Cushman & Wakefield markets.",
        },
      ],
    },
    {
      heading: "Vacancy and net absorption by market",
      blocks: [
        { kind: "p", text: "Fifty of the 81 markets had lower vacancy in the third quarter of 2026 than at the end of 2019. The largest declines were in Omaha, from 8.3% to 5.2%, Salt Lake City, from 6.7% to 3.6%, Phoenix, from 8.3% to 5.3%, and Las Vegas, from 8.0% to 5.2%. Nashville, at 2.9%, Miami, at 3.1%, and Raleigh/Durham, at 3.2%, had the lowest rates." },
        { kind: "p", text: "Phoenix absorbed a net 1.6 million square feet over the last four quarters, the most of any market, followed by Detroit and the Inland Empire at 1.1 million each. Atlanta had 1.0 million square feet of negative net absorption, the most of any market, and Washington, D.C. and Chicago more than 600,000 each." },
        { kind: "quote", text: "Vacancy remains historically low, while new construction continues to be limited.", source: "Cushman & Wakefield, U.S. Retail MarketBeat, Q3 2026" },
      ],
    },
    {
      heading: "Asking rents and construction",
      blocks: [
        { kind: "p", text: "The national asking rent was $25.82 a square foot a year in the third quarter of 2026, up 23.3% from $20.94 at the end of 2019. The New York City metro rose 52.8% to $43.19 and Jacksonville 50.4% to $27.91. San Francisco's was 0.6% lower than in 2019." },
        { kind: "p", text: "The markets had 15.1 million square feet under construction in the third quarter of 2026, compared with 4.19 billion square feet of inventory. Houston had the most, 2.4 million square feet, followed by Dallas-Fort Worth at 1.5 million and Phoenix at 1.1 million." },
        { kind: "quote", text: "Just 2.3 msf was delivered in Q3 and the development pipeline represents just 0.4% of existing inventory.", source: "Cushman & Wakefield, U.S. Retail MarketBeat, Q3 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "U.S. shopping center vacancy as published by Cushman & Wakefield (line), and the number of its markets with vacancy above the year-earlier rate (bars). Quarterly U.S. Shopping Center and Retail MarketBeat reports, 4Q 2019 to 3Q 2026, each quarter at its latest revision; the bars start in 4Q 2020.",
  lineLabel: "U.S. shopping center vacancy",
  barLabel: "Markets rising",
  unit: "%",
  sources: [
    { label: "Cushman & Wakefield, U.S. Shopping Center and Retail MarketBeat reports", detail: "23 quarterly national reports, 4Q 2020 to 3Q 2026. Vacancy, rent and absorption for 2Q 2025 are taken from later reports. Fields: overall vacancy, overall asking rent per square foot per year, net absorption, space under construction and inventory for 84 markets. The 4Q 2020 report supplies 4Q 2019 to 3Q 2020. Reports before 4Q 2020 use a different market list and are excluded" },
    { label: "Cushman & Wakefield, U.S. Retail MarketBeat, Q3 2026, and U.S. Shopping Center MarketBeat, Q4 2020", detail: "Quoted for national context" },
    { label: "Calculations", detail: "Changes, rankings and four-quarter absorption totals are computed from the market rows. Construction and inventory are blank for quarters whose own report was not used. Markets are mapped at their main city center." },
  ],
};
