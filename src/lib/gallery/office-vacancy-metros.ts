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
  tagline: "Cushman & Wakefield office vacancy for 94 markets with U.S. Office MarketBeat reports",
  blurb: "Quarterly office vacancy, asking rents, net absorption and construction for 94 U.S. office markets from 2019 to mid-2026. Includes Cushman & Wakefield's national U.S. Office MarketBeat reports for Q4 2019 and Q2 2026.",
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
  headline: "Office vacancy fell over the past year in Manhattan and San Francisco and rose in Seattle and Chicago",
  dek: "U.S. office vacancy rose from 12.9% at the end of 2019 to 20.3% in the third quarter of 2025 and was 20.1% in the second quarter of 2026. In the second quarter of 2026, 47 of 92 markets had lower vacancy than a year earlier, including San Francisco and Midtown Manhattan. Vacancy in Seattle, Chicago and downtown Los Angeles rose over the same period. Data are quarterly Cushman & Wakefield figures for 94 markets since 2019 and its national reports for Q4 2019 and Q2 2026.",
  dataThrough: "June 2026",
  readMinutes: 6,
  highlights: [
    { value: "20.1%", label: "U.S. office vacancy", detail: "Cushman & Wakefield's national overall vacancy rate in 2Q 2026, against 12.9% in 4Q 2019 and a high of 20.3% in 3Q 2025" },
    { value: "47 of 92", label: "Markets with falling vacancy", detail: "Markets with office vacancy below their year-earlier rate in 2Q 2026; in 2Q 2021 it was 2 of 90" },
    { value: "32.7%", label: "Seattle vacancy", detail: "The highest office vacancy of the 92 markets in 2Q 2026, up from 7.9% in 4Q 2019; downtown Los Angeles was next at 32.3%" },
    { value: "19.7M sf", label: "Under construction", detail: "Office space under construction across the U.S. markets in 2Q 2026, down from 130.0 million square feet in 4Q 2019" },
  ],
  sections: [
    {
      heading: "U.S. office vacancy, 2019 to 2026",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield tracks office space in more than 90 U.S. markets, splitting Manhattan into three and Los Angeles into its downtown and the rest of the county. Its national overall vacancy rate, which counts vacant sublease space, was 12.9% at the end of 2019. It reached 20.3% in the third quarter of 2025 and was 20.1% in the second quarter of 2026." },
        { kind: "p", text: "In the second quarter of 2021, 2 of 90 markets had less vacant office space than a year earlier. In the fourth quarter of 2025 it was 53 of 93, the most in the series, and in the second quarter of 2026 it was 47 of 92. Office space under construction was 19.7 million square feet in the second quarter of 2026, compared with 130.0 million at the end of 2019." },
        { kind: "chart" },
        { kind: "quote", text: "The pipeline of office space under construction reached a cyclical high of 130 msf at the end of the fourth quarter of 2019, representing 2.4% of total inventory.", source: "Cushman & Wakefield, U.S. Office MarketBeat, Q4 2019" },
      ],
    },
    {
      heading: "Office vacancy in Manhattan and San Francisco",
      blocks: [
        { kind: "p", text: "Midtown Manhattan, the largest office market in the tables at 257.5 million square feet, was 11.6% vacant at the end of 2019 and 22.2% in the second quarter of 2024. It was 17.7% in the second quarter of 2026, and its net absorption over the last four quarters was 8.6 million square feet, the most of any market. Midtown South fell 2.2 points in a year, to 21.8%." },
        { kind: "p", text: "San Francisco went from 5.7% vacant at the end of 2019 to 34.5% in the third quarter of 2024, the largest increase of any market in the tables. It has fallen in six of the seven quarters since and was 30.1% in the second quarter of 2026, after 3.2 million square feet of net absorption over four quarters. Its overall asking rent was $70.31 a square foot a year, 13.9% below the end of 2019, the largest decline of any market." },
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
      heading: "Highest and rising office vacancy",
      blocks: [
        { kind: "p", text: "Seattle had the highest office vacancy of the 92 markets in the second quarter of 2026, 32.7%, up from 7.9% at the end of 2019 and above its year-earlier rate in every quarter since the start of 2020. Downtown Los Angeles was next at 32.3%, up from 19.5%. Austin was 26.9%, up from 9.0% at the end of 2019 and down from 29.6% in late 2024." },
        { kind: "p", text: "Chicago, the second-largest market at 237.7 million square feet, rose 2.0 points in a year to 26.0%, with 5.0 million square feet of negative net absorption over the last four quarters, the most of any market. Boston had 3.1 million square feet of negative net absorption, and its vacancy rose to 19.0%, from 9.1% at the end of 2019. Seattle, Houston and Washington, D.C. each had more than 1 million square feet of negative net absorption over the same four quarters." },
        { kind: "quote", text: "U.S. office inventory has declined by 0.6% (-33 msf) over the past five quarters.", source: "Cushman & Wakefield, U.S. Office MarketBeat, Q2 2026" },
      ],
    },
    {
      heading: "Office asking rents and construction",
      blocks: [
        { kind: "p", text: "Miami's overall asking rent rose 63.2% from the end of 2019 to $66.40 a square foot a year, and its vacancy went from 12.6% to 14.6%. Palm Beach's rose 46.4%, to $57.75. Among the lowest-vacancy markets, El Paso was 6.6% vacant and Charleston 7.1%." },
        { kind: "p", text: "Midtown Manhattan had 4.5 million of the 19.7 million square feet under construction in the second quarter of 2026, Dallas 1.8 million, and Silicon Valley, the rest of Los Angeles County and Palm Beach about 1.4 million each." },
        { kind: "quote", text: "With just 19.7 msf under construction, the pipeline remains near its historic low, limiting new supply in the coming years.", source: "Cushman & Wakefield, U.S. Office MarketBeat, Q2 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "U.S. overall office vacancy as published by Cushman & Wakefield (line), and the number of its markets with vacancy below the year-earlier rate (bars). Quarterly U.S. Office MarketBeat reports, 1Q 2019 to 2Q 2026, each quarter at its latest revision; the bars start in 2020.",
  lineLabel: "U.S. office vacancy",
  barLabel: "Markets falling",
  unit: "%",
  sources: [
    { label: "Cushman & Wakefield, U.S. Office MarketBeat reports", detail: "29 quarterly national reports, 1Q 2019 to 2Q 2026, with 3Q 2020 figures taken from the 4Q 2020 report. Fields: overall vacancy, overall weighted asking rent (gross, per square foot per year), net absorption, space under construction and inventory for 94 markets. Each report prints five quarters, so each quarter's vacancy, rent and absorption is taken from the latest report that includes it" },
    { label: "Cushman & Wakefield, U.S. Office MarketBeat, Q2 2026 and Q4 2019", detail: "Quoted for national context. Cushman & Wakefield's national figures cover its 92 markets; the 94 in the table include markets added or dropped during the period" },
    { label: "Calculations", detail: "Changes and rankings are computed from the market rows. Markets are mapped at their main city center, or at the submarket center where Cushman & Wakefield splits a metro." },
  ],
};
