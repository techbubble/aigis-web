import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from san_francisco_county_commercial_submarkets.csv
// (total vacancy, asking rent, net absorption and inventory for 14 San
// Francisco office submarkets, transcribed from Kidder Mathews' quarterly San
// Francisco office reports, 1Q 2019 to 3Q 2026; Kidder Mathews published no
// 2Q 2019 report), or is quoted from Kidder Mathews' 3Q 2026 San Francisco
// office report, Cushman & Wakefield's Q1 2026 San Francisco office MarketBeat
// or Cushman & Wakefield's Q1 2026 SF Bay Area life sciences MarketBeat.
// Citywide rates are inventory-weighted averages of the submarket rates,
// computed for this story; they match Kidder Mathews' published totals.

export const sample: Sample = {
  id: "san-francisco-county",
  title: "San Francisco County Commercial Real Estate",
  tagline: "Kidder Mathews submarket office vacancy + Kidder Mathews and Cushman & Wakefield reports",
  blurb: "Office vacancy, rents and absorption for 14 San Francisco submarkets, every quarter from 2019 to the third quarter of 2026, read with the latest Kidder Mathews and Cushman & Wakefield office reports and Cushman & Wakefield's Bay Area life sciences report. It follows the city from 5% vacant to nearly 32% and back to 26%, and shows which districts the AI leasing wave has reached and which it has not.",
  files: [
    "san_francisco_county_commercial_submarkets.csv",
    "kidder_mathews_san_francisco_office_3q_2026.pdf",
    "cushman_wakefield_san_francisco_office_q1_2026.pdf",
    "cushman_wakefield_sf_bay_area_life_sciences_q1_2026.pdf",
  ],
  sources: [
    { label: "Office vacancy by submarket, Kidder Mathews, 2019 to 2026", kind: "table" },
    { label: "Kidder Mathews San Francisco Office, 3Q 2026", kind: "pdf" },
    { label: "Cushman & Wakefield San Francisco Office MarketBeat, Q1 2026", kind: "pdf" },
    { label: "Cushman & Wakefield SF Bay Area Life Sciences MarketBeat, Q1 2026", kind: "pdf" },
  ],
  questions: [
    "Which submarkets absorbed the most office space in 2026?",
    "How far has Mission Bay's vacancy fallen since early 2025?",
    "Why is Yerba Buena still above 50% vacant?",
    "Which AI companies signed the largest leases?",
  ],
  accent: "#dc2626",
  theme: "inkwash",
  topic: "Bay Area",
  cover: "/samples/san-francisco-county/cover.jpg",
};

// Office vacancy across the city's office submarkets, weighted by inventory,
// and the number of submarkets above their year-earlier rate. No 2Q 2019
// report exists, so 2Q 2020 has no year-earlier comparison.
const SERIES: Story["series"] = [
  ["2019-01", 5.8, 0], ["2019-07", 5.7, 0], ["2019-10", 5.0, 0],
  ["2020-01", 6.3, 10], ["2020-04", 8.2, 0], ["2020-07", 9.7, 12], ["2020-10", 13.9, 13],
  ["2021-01", 16.9, 13], ["2021-04", 18.6, 14], ["2021-07", 18.4, 13], ["2021-10", 18.9, 12],
  ["2022-01", 20.0, 9], ["2022-04", 20.6, 7], ["2022-07", 22.0, 10], ["2022-10", 23.5, 13],
  ["2023-01", 24.7, 12], ["2023-04", 26.6, 13], ["2023-07", 28.5, 11], ["2023-10", 30.2, 11],
  ["2024-01", 30.2, 10], ["2024-04", 30.8, 8], ["2024-07", 31.8, 11], ["2024-10", 31.3, 8],
  ["2025-01", 31.6, 8], ["2025-04", 31.5, 9], ["2025-07", 31.2, 7], ["2025-10", 30.1, 4],
  ["2026-01", 28.0, 2], ["2026-04", 27.2, 2], ["2026-07", 26.0, 5],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "san-francisco-county",
  kicker: "Bay Area · San Francisco County · 14 office submarkets · 2019 to 2026",
  headline: "San Francisco office vacancy has fallen from 31.8% to 26.0% since its 2024 peak",
  dek: "San Francisco's office vacancy rose from 5.0% at the end of 2019 to 31.8% in the third quarter of 2024, and by the third quarter of 2026 it was down to 26.0%. The South Financial District absorbed a net 1.79 million square feet in the first nine months of 2026, about two thirds of the city's total, and Mission Bay fell from 33.6% vacant to 12.9% in six quarters. Yerba Buena went the other way, to 56.9%. Quarterly Kidder Mathews data since 2019, with the latest Kidder Mathews and Cushman & Wakefield reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "26.0%", label: "Office vacancy", detail: "Total vacancy across 14 office submarkets in 3Q 2026, weighted by inventory, down from 31.8% in 3Q 2024 and up from 5.0% in 4Q 2019" },
    { value: "1.79M sf", label: "South Financial District", detail: "Net absorption in the South Financial District in the first three quarters of 2026, 65% of the citywide 2,752,556 square feet" },
    { value: "12.9%", label: "Mission Bay", detail: "Office vacancy in Mission Bay/China Basin in 3Q 2026, down from 33.6% in 1Q 2025, the largest drop of the 14 submarkets over the past year" },
    { value: "56.9%", label: "Yerba Buena", detail: "The highest office vacancy of the 14 submarkets in 3Q 2026, up from 50.9% a year earlier" },
  ],
  sections: [
    {
      heading: "From 5% to nearly a third empty",
      blocks: [
        { kind: "p", text: "At the end of 2019 only 5.0% of San Francisco's office space was vacant, by Kidder Mathews' count. Vacancy then rose for nearly five years. In the second quarter of 2021 every one of the 14 submarkets was above its year-earlier rate, and the citywide rate, weighted by inventory, reached 31.8% in the third quarter of 2024." },
        { kind: "p", text: "The rise was broad. Of the 13 submarkets with readings at the end of 2019, Mid Market rose the most, from 3.8% to a peak of 46.4% in the first quarter of 2025. The Financial District went from 5.7% to 35.0% in the third quarter of 2024, and Mission Bay/China Basin, 0.4% vacant at the end of 2019, peaked at 33.6% in the first quarter of 2025." },
        { kind: "chart" },
        { kind: "p", text: "Kidder Mathews has redrawn some submarkets along the way. In the fourth quarter of 2020 it cut the city's office inventory from 115.9 million to 97.6 million square feet, including Civic Center, which went from 4.4 million to 0.7 million. Yerba Buena was split from SOMA in the second quarter of 2020, and SOMA and Mission/Potrero lost inventory again at the end of 2024. Rates for those submarkets on either side of a change are not strictly comparable." },
      ],
    },
    {
      heading: "Where the space is filling",
      blocks: [
        { kind: "p", text: "By the third quarter of 2026 the citywide rate was 26.0%, and only five of the 14 submarkets were above their year-earlier rate, down from 11 two years before. The 14 submarkets absorbed a net 2,752,556 square feet in the first three quarters of 2026, after losing a net 661,651 square feet in 2024 and 59,913 in 2025." },
        { kind: "p", text: "The South Financial District accounted for 1,786,899 square feet of that, and its vacancy fell from 29.9% to 21.7% in a year. Mission Bay/China Basin fell 15.7 points, to 12.9%, and had the highest asking rent in the city at $118.87 a square foot a year, full service. Mid Market and Showplace Square each fell more than 10 points." },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Mission Bay/China Basin", value: -15.7 },
            { place: "Mid Market", value: -12.0 },
            { place: "Showplace Square", value: -10.8 },
          ],
          laggards: [
            { place: "Yerba Buena", value: 6.0 },
            { place: "Jackson Square", value: 2.0 },
            { place: "Van Ness Corridor/Chinatown", value: 1.5 },
          ],
          note: "Percentage-point change in total office vacancy, Kidder Mathews submarkets.",
        },
        { kind: "quote", text: "AI companies leased just over 1.5 msf in the first quarter, accounting for nearly 50% of all new leasing activity and 76% of new tech leasing.", source: "Cushman & Wakefield, San Francisco Office MarketBeat, Q1 2026" },
        { kind: "quote", text: "San Francisco's office market continues to strengthen, driven by growth in the AI and broader technology sectors.", source: "Kidder Mathews, San Francisco Office, 3Q 2026" },
      ],
    },
    {
      heading: "Where it is not",
      blocks: [
        { kind: "p", text: "Yerba Buena, around Moscone Center, was 56.9% vacant in the third quarter of 2026, up from 50.9% a year earlier, and lost a net 203,505 square feet in the first three quarters of the year. Jackson Square, 2.7% vacant at the end of 2019, was at 23.5% and lost 134,068 square feet. Mid Market, despite its improvement, was still 32.1% vacant, and SOMA 30.8%." },
        { kind: "p", text: "The recovery is concentrated in the best buildings. Cushman & Wakefield, which measures the market differently and put citywide vacancy at 31.6% in the first quarter of 2026, reported that the top tier of Class A buildings was close to full." },
        { kind: "quote", text: "Class A Tier 1 assets remained the top performers this quarter, with asking rents holding at $110.15 psf and direct vacancy staying low at 9.4%.", source: "Cushman & Wakefield, San Francisco Office MarketBeat, Q1 2026" },
        { kind: "quote", text: "Through 2026, nearly 60% of new office leases signed were under 5,000 SF and more than 75% were under 10,000 SF", source: "Kidder Mathews, San Francisco Office, 3Q 2026" },
      ],
    },
    {
      heading: "Sales and labs",
      blocks: [
        { kind: "p", text: "Large office towers are changing hands. In the first quarter of 2026 Cushman & Wakefield recorded the sale of the Transamerica Pyramid, 45 Fremont Street for $265 million, or $383 a square foot, and 123 Mission Street for $90 million, or $250 a square foot. Kidder Mathews logged 1,062,670 square feet of office sales in the third quarter." },
        { kind: "quote", text: "The most notable was the sale of the Transamerica Pyramid for $691 million, or $908 psf", source: "Cushman & Wakefield, San Francisco Office MarketBeat, Q1 2026" },
        { kind: "p", text: "San Francisco's life sciences market is small next to the Peninsula's. Cushman & Wakefield counted 3,196,430 square feet of lab space in the county in the first quarter of 2026, 15.6% vacant, against 29.8% in San Mateo County. The Gladstone Institute's 180,082-square-foot new lease at 1450 Owens Street in Mission Bay was the largest life sciences lease in the Bay Area that quarter." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Total office vacancy across San Francisco's office submarkets, weighted by inventory (line), and the number of submarkets above their year-earlier rate (bars). Kidder Mathews quarterly reports, 1Q 2019 to 3Q 2026: 13 submarkets in 2019 and 14 from 2Q 2020. Kidder Mathews published no 2Q 2019 report, so 2Q 2020 has no bar; the bars start in 2020.",
  lineLabel: "Office vacancy, inventory-weighted",
  barLabel: "Submarkets rising",
  unit: "%",
  explore: [
    "Move the timeline from 2020 to 2024 and watch vacancy spread from the Financial District to every submarket",
    "Ask which submarkets absorbed the most office space in 2026",
    "Compare Mission Bay with Yerba Buena since 2024",
    "Look at the Anthropic and OpenAI leases in the first quarter of 2026",
  ],
  sources: [
    { label: "Kidder Mathews, San Francisco Office market reports", detail: "30 quarterly reports, 1Q 2019 to 3Q 2026 (none was published for 2Q 2019): total vacancy, asking rent per square foot per year (full service), net absorption and inventory for 14 submarkets. Net absorption is total net absorption, reported from 2021 except in one 2022 quarter that carries only direct absorption; Mid-Market, Van Ness Corridor and Potrero are renamed to their later names (Mid Market, Van Ness Corridor/Chinatown, Mission/Potrero), and South of Market (2Q 2020) to SOMA" },
    { label: "Cushman & Wakefield, San Francisco Office MarketBeat, Q1 2026", detail: "Citywide vacancy, AI leasing, Class A Tier 1 rents, key leases and sales. Cushman & Wakefield's inventory and vacancy differ from Kidder Mathews'; its figures are quoted, not mixed into the table" },
    { label: "Cushman & Wakefield, SF Bay Area Life Sciences MarketBeat, Q1 2026", detail: "County-level life sciences inventory, vacancy and key leases. No free submarket-level life sciences series for San Francisco covering 2019 to 2026 was available, so the table covers office space only" },
    { label: "Calculations", detail: "Citywide rates are averages of the submarket rates weighted by inventory, computed for this story" },
  ],
};
