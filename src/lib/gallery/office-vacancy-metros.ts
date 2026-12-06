import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from cushman_wakefield_office_markets_quarterly.csv
// (overall vacancy, overall asking rent, net absorption, space under
// construction and inventory for 94 U.S. office markets, transcribed from the
// market tables of Cushman & Wakefield's quarterly U.S. Office MarketBeat
// reports, 1Q 2019 to 2Q 2026; each quarter's vacancy, rent and absorption is
// the latest revision printed in a report up to a year later, inventory and
// construction are from that quarter's own report), from the U.S. totals in
// the same tables, or is quoted from the Q2 2026 and Q4 2019 U.S. Office
// MarketBeat reports.

export const sample: Sample = {
  id: "office-vacancy-metros",
  title: "U.S. Office Markets",
  tagline: "Cushman & Wakefield office vacancy for 94 markets + U.S. Office MarketBeat reports",
  blurb: "Office vacancy, asking rents, net absorption and construction for 94 U.S. office markets, every quarter from 2019 to mid-2026, read with Cushman & Wakefield's national MarketBeat reports from the end of 2019 and mid-2026. It shows where the office market has turned, led by Manhattan and San Francisco, and where it is still emptying.",
  files: [
    "cushman_wakefield_office_markets_quarterly.csv",
    "cushman_wakefield_us_office_marketbeat_q2_2026.pdf",
    "cushman_wakefield_us_office_marketbeat_q4_2019.pdf",
  ],
  sources: [
    { label: "Office vacancy, rent, absorption and construction for 94 markets, Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Cushman & Wakefield U.S. Office MarketBeat, Q2 2026", kind: "pdf" },
    { label: "Cushman & Wakefield U.S. Office MarketBeat, Q4 2019", kind: "pdf" },
  ],
  questions: [
    "Which office markets had vacancy fall over the past year, and which are still rising?",
    "How far has San Francisco's office vacancy come down from its peak?",
    "Where is office vacancy highest, and what was it before the pandemic?",
    "Which markets still have office space under construction?",
  ],
  accent: "#1769ff",
  theme: "arctic",
  topic: "National",
  cover: "/samples/office-vacancy-metros/cover.jpg",
};

// U.S. overall office vacancy as published by Cushman & Wakefield (line), and
// the number of markets with vacancy below their year-earlier rate (bars).
const SERIES: Story["series"] = [
  ["2019-01", 12.9, 0], ["2019-04", 12.8, 0], ["2019-07", 12.8, 0], ["2019-10", 12.9, 0],
  ["2020-01", 13.0, 41], ["2020-04", 13.5, 32], ["2020-07", 14.3, 9], ["2020-10", 15.1, 5],
  ["2021-01", 15.8, 3], ["2021-04", 16.5, 2], ["2021-07", 16.7, 11], ["2021-10", 16.8, 19],
  ["2022-01", 16.8, 36], ["2022-04", 17.0, 37], ["2022-07", 17.2, 38], ["2022-10", 17.7, 28],
  ["2023-01", 18.2, 21], ["2023-04", 18.6, 19], ["2023-07", 19.0, 22], ["2023-10", 19.3, 24],
  ["2024-01", 19.7, 22], ["2024-04", 19.9, 36], ["2024-07", 20.2, 31], ["2024-10", 20.2, 31],
  ["2025-01", 20.2, 38], ["2025-04", 20.2, 41], ["2025-07", 20.3, 47], ["2025-10", 20.1, 53],
  ["2026-01", 20.0, 50], ["2026-04", 20.1, 47],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "office-vacancy-metros",
  kicker: "National · Office · 94 markets · 2019 to 2026",
  headline: "The office market has turned in Manhattan and San Francisco and is still emptying in Seattle and Chicago",
  dek: "U.S. office vacancy rose from 12.9% at the end of 2019 to 20.3% in the third quarter of 2025 and has held near 20% since. Underneath the flat national rate, about half of the country's markets now have less vacant space than a year earlier, led by Midtown Manhattan and San Francisco, while Seattle, Chicago and downtown Los Angeles keep setting highs. Quarterly Cushman & Wakefield data for 94 markets since 2019, with its national reports from the end of 2019 and mid-2026.",
  dataThrough: "June 2026",
  readMinutes: 6,
  highlights: [
    { value: "20.1%", label: "U.S. office vacancy", detail: "Cushman & Wakefield's national overall vacancy rate in 2Q 2026, against 12.9% in 4Q 2019 and a high of 20.3% in 3Q 2025" },
    { value: "47 of 92", label: "Markets improving", detail: "Markets with office vacancy below their year-earlier rate in 2Q 2026; in 2Q 2021 it was 2 of 90" },
    { value: "32.7%", label: "Seattle vacancy", detail: "The highest office vacancy of the 92 markets in 2Q 2026, up from 7.9% in 4Q 2019; downtown Los Angeles was next at 32.3%" },
    { value: "19.7M sf", label: "Under construction", detail: "Office space under construction across the U.S. markets in 2Q 2026, down from 130.0 million square feet in 4Q 2019" },
  ],
  sections: [
    {
      heading: "A national rate that stopped moving",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield tracks office space in more than 90 U.S. markets, splitting Manhattan into three and Los Angeles into its downtown and the rest of the county. Its national overall vacancy rate, which counts vacant sublease space, was 12.9% at the end of 2019. It climbed almost without a pause for the next five and a half years, reaching 20.3% in the third quarter of 2025, and was 20.1% in the second quarter of 2026." },
        { kind: "p", text: "The flat national rate hides a split. In the second quarter of 2021, only 2 of 90 markets had less vacant office space than a year earlier. By the fourth quarter of 2025 it was 53 of 93, the most in the series, and in the second quarter of 2026 it was 47 of 92. The pipeline that fed the rise has also nearly closed: 19.7 million square feet was under construction in the second quarter of 2026, against 130.0 million at the end of 2019." },
        { kind: "chart" },
        { kind: "quote", text: "The pipeline of office space under construction reached a cyclical high of 130 msf at the end of the fourth quarter of 2019, representing 2.4% of total inventory.", source: "Cushman & Wakefield, U.S. Office MarketBeat, Q4 2019" },
      ],
    },
    {
      heading: "Manhattan and San Francisco lead the turn",
      blocks: [
        { kind: "p", text: "Midtown Manhattan, the largest office market in the tables at 257.5 million square feet, was 11.6% vacant at the end of 2019 and 22.2% in the second quarter of 2024. It was down to 17.7% in the second quarter of 2026, and its net absorption over the last four quarters was 8.6 million square feet, the most of any market. Midtown South fell 2.2 points in a year, to 21.8%." },
        { kind: "p", text: "San Francisco went from 5.7% vacant at the end of 2019 to 34.5% in the third quarter of 2024, the steepest rise of any market in the tables. It has fallen in six of the seven quarters since and was 30.1% in the second quarter of 2026, after 3.2 million square feet of net absorption over four quarters. Its overall asking rent was $70.31 a square foot a year, 13.9% below the end of 2019, the largest decline of any market." },
        {
          kind: "ranks",
          title: "Change in office vacancy, 2Q 2025 to 2Q 2026",
          leaders: [
            { place: "San Francisco", value: -3.7 },
            { place: "Orange County", value: -3.4 },
            { place: "Midtown Manhattan", value: -2.6 },
            { place: "Rochester", value: -2.5 },
            { place: "Westchester County", value: -2.4 },
          ],
          laggards: [
            { place: "Cleveland", value: 3.4 },
            { place: "Oklahoma City", value: 3.0 },
            { place: "Seattle Eastside", value: 2.5 },
            { place: "Los Angeles CBD", value: 2.4 },
            { place: "Boston", value: 2.1 },
          ],
          note: "Percentage-point change in overall office vacancy, Cushman & Wakefield markets.",
        },
        { kind: "quote", text: "The largest YOY vacancy declines have occurred in gateway and gateway-tangential markets such as San Francisco (-365 bps), Orange County (-335 bps), Midtown Manhattan (-265 bps), Midtown South Manhattan (-230 bps), Westchester County (-245 bps), Fairfield County (-205 bps), Long Island (-200 bps), Brooklyn (-175 bps), and San Mateo County (-80 bps).", source: "Cushman & Wakefield, U.S. Office MarketBeat, Q2 2026" },
      ],
    },
    {
      heading: "Where vacancy is still rising",
      blocks: [
        { kind: "p", text: "Seattle had the highest office vacancy of the 92 markets in the second quarter of 2026, 32.7%, up from 7.9% at the end of 2019 and above its year-earlier rate in every quarter since the start of 2020. Downtown Los Angeles was next at 32.3%, up from 19.5%. Austin, at 26.9%, was 9.0% vacant at the end of 2019, though it has eased from 29.6% in late 2024." },
        { kind: "p", text: "Chicago, the second-largest market at 237.7 million square feet, rose 2.0 points in a year to 26.0%, and it lost 5.0 million square feet of occupied space over the last four quarters, the most of any market. Boston lost 3.1 million and rose to 19.0%, more than double its 9.1% at the end of 2019. Seattle, Houston and Washington, D.C. each lost more than 1 million square feet over the same four quarters." },
        { kind: "quote", text: "U.S. office inventory has declined by 0.6% (-33 msf) over the past five quarters.", source: "Cushman & Wakefield, U.S. Office MarketBeat, Q2 2026" },
      ],
    },
    {
      heading: "Rents went up where vacancy stayed low",
      blocks: [
        { kind: "p", text: "The markets that never emptied out raised rents. Miami's overall asking rent rose 63.2% from the end of 2019 to $66.40 a square foot a year, while its vacancy went from 12.6% to 14.6%. Palm Beach rose 46.4%, to $57.75. Among the lowest-vacancy markets, El Paso was 6.6% vacant and Charleston 7.1%." },
        { kind: "p", text: "New supply is now concentrated in a few places. Midtown Manhattan had 4.5 million of the 19.7 million square feet under construction in the second quarter of 2026, Dallas 1.8 million, and Silicon Valley, the rest of Los Angeles County and Palm Beach about 1.4 million each." },
        { kind: "quote", text: "With just 19.7 msf under construction, the pipeline remains near its historic low, limiting new supply in the coming years.", source: "Cushman & Wakefield, U.S. Office MarketBeat, Q2 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "U.S. overall office vacancy as published by Cushman & Wakefield (line), and the number of its markets with vacancy below the year-earlier rate (bars). Quarterly U.S. Office MarketBeat reports, 1Q 2019 to 2Q 2026, each quarter at its latest revision; the bars start in 2020.",
  lineLabel: "U.S. office vacancy",
  barLabel: "Markets falling",
  unit: "%",
  explore: [
    "Move the timeline from 2019 to 2026 and watch San Francisco and Seattle diverge after 2024",
    "Ask which office markets had vacancy fall over the past year",
    "Compare Midtown Manhattan with Chicago since 2023",
    "Look at the second quarter of 2026 and find the markets still above 30% vacant",
  ],
  sources: [
    { label: "Cushman & Wakefield, U.S. Office MarketBeat reports", detail: "29 quarterly national reports, 1Q 2019 to 2Q 2026 (the 3Q 2020 report was not available; its figures come from the 4Q 2020 report): overall vacancy, overall weighted asking rent (gross, per square foot per year), net absorption, space under construction and inventory for 94 markets. Each report prints five quarters, so each quarter's vacancy, rent and absorption is taken from the latest report that includes it. A 3Q 2026 national report had been announced but was not posted for download" },
    { label: "Cushman & Wakefield, U.S. Office MarketBeat, Q2 2026 and Q4 2019", detail: "Quoted for national context. Cushman & Wakefield's national figures cover its 92 markets; the 94 in the table include markets added or dropped during the period" },
    { label: "Calculations", detail: "Changes and rankings are computed for this story from the market rows. Markets are mapped at their main city center, or at the submarket center where Cushman & Wakefield splits a metro." },
  ],
};
