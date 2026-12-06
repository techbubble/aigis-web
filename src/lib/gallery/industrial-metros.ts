import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from cushman_wakefield_industrial_markets_quarterly.csv
// (overall vacancy, overall NNN asking rent, net absorption, space under
// construction and inventory for 85 U.S. industrial markets, transcribed from
// the market tables of Cushman & Wakefield's quarterly U.S. Industrial
// MarketBeat reports, 1Q 2019 to 3Q 2026; each quarter's vacancy, rent and
// absorption is the latest revision printed in a report up to a year later,
// inventory and construction are from that quarter's own report), from the
// U.S. totals in the same tables, or is quoted from the Q3 2026 and Q2 2022
// U.S. Industrial MarketBeat reports.

export const sample: Sample = {
  id: "industrial-metros",
  title: "U.S. Industrial Markets",
  tagline: "Cushman & Wakefield industrial vacancy for 85 markets + U.S. Industrial MarketBeat reports",
  blurb: "Warehouse and industrial vacancy, rents, net absorption and construction for 85 U.S. markets, every quarter from 2019 to the third quarter of 2026, read with Cushman & Wakefield's national reports from the 2022 peak and the latest quarter. It follows the market from record-low vacancy through a construction wave to the turn now under way in the inland distribution hubs.",
  files: [
    "cushman_wakefield_industrial_markets_quarterly.csv",
    "cushman_wakefield_us_industrial_marketbeat_q3_2026.pdf",
    "cushman_wakefield_us_industrial_marketbeat_q2_2022.pdf",
  ],
  sources: [
    { label: "Industrial vacancy, rent, absorption and construction for 85 markets, Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Cushman & Wakefield U.S. Industrial MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield U.S. Industrial MarketBeat, Q2 2022", kind: "pdf" },
  ],
  questions: [
    "Which industrial markets had vacancy fall over the past year?",
    "Where is industrial space under construction now?",
    "How did the Inland Empire go from nearly full to 8% vacant?",
    "Which markets absorbed the most warehouse space in the last year?",
  ],
  accent: "#1769ff",
  theme: "parchment",
  topic: "National",
  cover: "/samples/industrial-metros/cover.jpg",
};

// U.S. overall industrial vacancy as published by Cushman & Wakefield (line),
// and the number of markets with vacancy above their year-earlier rate (bars).
const SERIES: Story["series"] = [
  ["2019-01", 4.9, 0], ["2019-04", 4.7, 0], ["2019-07", 4.8, 0], ["2019-10", 4.9, 0],
  ["2020-01", 4.9, 39], ["2020-04", 5.1, 50], ["2020-07", 5.2, 47], ["2020-10", 5.2, 43],
  ["2021-01", 4.9, 36], ["2021-04", 4.3, 19], ["2021-07", 3.8, 12], ["2021-10", 3.4, 6],
  ["2022-01", 3.1, 7], ["2022-04", 2.9, 10], ["2022-07", 3.0, 13], ["2022-10", 3.1, 28],
  ["2023-01", 3.5, 45], ["2023-04", 4.0, 53], ["2023-07", 4.6, 68], ["2023-10", 5.2, 71],
  ["2024-01", 5.7, 75], ["2024-04", 6.1, 78], ["2024-07", 6.4, 76], ["2024-10", 6.6, 68],
  ["2025-01", 6.9, 70], ["2025-04", 7.0, 64], ["2025-07", 7.0, 63], ["2025-10", 7.0, 62],
  ["2026-01", 6.9, 50], ["2026-04", 6.8, 43], ["2026-07", 6.8, 47],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "industrial-metros",
  kicker: "National · Industrial · 85 markets · 2019 to 2026",
  headline: "Warehouse vacancy has peaked near 7%, and the inland hubs that overbuilt are filling first",
  dek: "U.S. industrial vacancy fell to 2.9% in mid-2022, more than doubled to 7.0% as a record construction pipeline delivered, and has eased to 6.8%. The turn is led by inland distribution markets such as Columbus, Indianapolis and Phoenix, where vacancy fell three to four points in a year. Austin, Charleston and Savannah are still near their highs. Quarterly Cushman & Wakefield data for 85 markets since 2019, with its national reports from the 2022 peak and the third quarter of 2026.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "6.8%", label: "U.S. industrial vacancy", detail: "Cushman & Wakefield's national overall vacancy rate in 3Q 2026, down from 7.0% in the last three quarters of 2025 and up from a low of 2.9% in 2Q 2022" },
    { value: "47 of 83", label: "Markets still rising", detail: "Markets with industrial vacancy above their year-earlier rate in 3Q 2026, down from 78 of 84 in 2Q 2024" },
    { value: "36.8M sf", label: "Dallas-Fort Worth", detail: "Net absorption in Dallas-Fort Worth over the four quarters to 3Q 2026, the most of any market; Houston was next at 23.5 million square feet" },
    { value: "21.8%", label: "Austin vacancy", detail: "The highest industrial vacancy of the 83 markets in 3Q 2026, up from 7.5% in 4Q 2019" },
  ],
  sections: [
    {
      heading: "From full to overbuilt",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield's national industrial vacancy rate was 4.9% at the end of 2019. Demand for warehouse space during the pandemic drove it to 2.9% by the second quarter of 2022, and in the fourth quarter of 2021 only 6 of 81 markets had more vacant space than a year earlier. The Inland Empire, east of Los Angeles, was 0.5% vacant in mid-2022, and Savannah 0.6%." },
        { kind: "p", text: "Developers answered with the largest pipeline in the series. Space under construction across the U.S. markets reached 699.0 million square feet in the second quarter of 2022. As it delivered, vacancy rose for three years, and by the second quarter of 2024, 78 of 84 markets were above their year-earlier rate. The national rate reached 7.0% in the second quarter of 2025 and stayed there through the end of the year." },
        { kind: "quote", text: "The industrial construction pipeline reached an unprecedented 699 msf in Q2 2022.", source: "Cushman & Wakefield, U.S. Industrial MarketBeat, Q2 2022" },
        { kind: "chart" },
      ],
    },
    {
      heading: "The inland hubs turned first",
      blocks: [
        { kind: "p", text: "In the third quarter of 2026 the national rate was 6.8%, and 47 of 83 markets were still above their year-earlier rate, against 78 of 84 two years earlier. The biggest declines were in inland distribution hubs that had built heavily. Columbus fell from 7.3% to 3.4% in a year, Indianapolis from 9.1% to 5.2% and Phoenix from 13.3% to 10.3%. El Paso, which reached 19.0% in the third quarter of 2025, was down to 11.0%." },
        {
          kind: "ranks",
          title: "Change in industrial vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "El Paso", value: -8.0 },
            { place: "Fredericksburg", value: -4.2 },
            { place: "Columbus", value: -3.9 },
            { place: "Indianapolis", value: -3.9 },
            { place: "Phoenix", value: -3.0 },
          ],
          laggards: [
            { place: "Birmingham", value: 3.4 },
            { place: "Silicon Valley", value: 1.8 },
            { place: "Jacksonville", value: 1.7 },
            { place: "Seattle", value: 1.6 },
            { place: "Raleigh/Durham", value: 1.6 },
          ],
          note: "Percentage-point change in overall industrial vacancy, Cushman & Wakefield markets.",
        },
        { kind: "p", text: "Demand is concentrated in the same places. Over the four quarters to the third quarter of 2026, Dallas-Fort Worth absorbed a net 36.8 million square feet, Houston 23.5 million, Phoenix 20.5 million, Indianapolis 17.5 million and Columbus 13.6 million. Orange County, Rochester and Oakland/East Bay each lost more than 1 million square feet of occupied space." },
        { kind: "quote", text: "The surge in AI buildouts, resilient consumer spending, and nearshoring and onshoring has propelled leasing activity to its strongest six-month period in more than four years.", source: "Cushman & Wakefield, U.S. Industrial MarketBeat, Q3 2026" },
      ],
    },
    {
      heading: "Where vacancy is still high",
      blocks: [
        { kind: "p", text: "Austin had the highest industrial vacancy of the 83 markets in the third quarter of 2026, 21.8%, up from 7.5% at the end of 2019 and just below its 22.6% high at the start of the year. Charleston had the second-highest rate, 12.9%, up from 5.5%, and Savannah was at 10.6%, up from 2.1%, with another 5.7 million square feet under construction. The Inland Empire, at 8.0%, was half a point below its high of the quarter before." },
        { kind: "p", text: "Chicago, the largest market at 1.31 billion square feet, barely moved: its vacancy was 5.3% at the end of 2019 and between 4.6% and 4.7% in each of the last six quarters." },
      ],
    },
    {
      heading: "Rents and a pipeline that is growing again",
      blocks: [
        { kind: "p", text: "Even with vacancy up, rents never fell back. Cushman & Wakefield's national NNN asking rent was $10.40 a square foot a year in the third quarter of 2026, 60.7% above the $6.47 of the end of 2019. Philadelphia's more than doubled, to $12.82, and Dallas-Fort Worth's rose 96.0% to $9.76." },
        { kind: "p", text: "After falling to 268.1 million square feet at the end of 2025, space under construction rose to 324.7 million in the third quarter of 2026. Dallas-Fort Worth had 30.6 million of it, Phoenix 20.5 million, Houston 19.6 million, the Pennsylvania I-81/I-78 corridor 18.1 million and Columbus 17.2 million: the same markets that are absorbing the most space." },
        { kind: "quote", text: "Developer confidence is returning as demand strengthens and vacancy stabilizes.", source: "Cushman & Wakefield, U.S. Industrial MarketBeat, Q3 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "U.S. overall industrial vacancy as published by Cushman & Wakefield (line), and the number of its markets with vacancy above the year-earlier rate (bars). Quarterly U.S. Industrial MarketBeat reports, 1Q 2019 to 3Q 2026, each quarter at its latest revision; the bars start in 2020.",
  lineLabel: "U.S. industrial vacancy",
  barLabel: "Markets rising",
  unit: "%",
  explore: [
    "Move the timeline from 2022 to 2025 and watch vacancy spread across the Inland Empire, Savannah and Phoenix",
    "Ask which industrial markets had vacancy fall over the past year",
    "Compare Columbus and Austin since 2023",
    "Look at the third quarter of 2026 and find where space is under construction",
  ],
  sources: [
    { label: "Cushman & Wakefield, U.S. Industrial MarketBeat reports", detail: "26 quarterly national reports, 1Q 2019 to 3Q 2026 (2Q to 4Q 2021, 1Q 2022 and 1Q 2024 were not available; their vacancy, rent and absorption come from later reports, and their construction and inventory are left blank): overall vacancy, overall NNN asking rent per square foot per year, net absorption, space under construction and inventory for 85 markets. Each report prints five quarters, so each quarter's vacancy, rent and absorption is taken from the latest report that includes it" },
    { label: "Cushman & Wakefield, U.S. Industrial MarketBeat, Q3 2026 and Q2 2022", detail: "Quoted for national context" },
    { label: "Calculations", detail: "Changes, rankings and four-quarter absorption totals are computed for this story from the market rows. Markets are mapped at their main city center; the Pennsylvania I-81/I-78 corridor is mapped between Harrisburg and Allentown." },
  ],
};
