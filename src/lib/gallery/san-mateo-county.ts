import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from san_mateo_county_commercial_submarkets.csv
// (total vacancy, asking rent, net absorption, space under construction and
// inventory for San Mateo County submarkets, transcribed from Kidder Mathews'
// quarterly Peninsula office and Peninsula industrial reports, which carry
// separate industrial and R&D tables, 1Q 2019 to 3Q 2026), or is quoted from
// Kidder Mathews' 3Q 2026 Peninsula office report, Cushman & Wakefield's Q3
// 2025 SF Bay Area life sciences MarketBeat, or the San Mateo County
// Assessor's 2025-26 annual report. County-level rates are inventory-weighted
// averages of the submarket rates, computed for this story.

export const sample: Sample = {
  id: "san-mateo-county",
  title: "San Mateo County Commercial Real Estate",
  tagline: "Kidder Mathews submarket vacancy + Kidder Mathews, Cushman & Wakefield and County Assessor reports",
  blurb: "Office, R&D and industrial vacancy, rents and absorption for San Mateo County's submarkets, every quarter from 2019 to the third quarter of 2026, read with the latest Kidder Mathews reports, Cushman & Wakefield's Bay Area life sciences report and the County Assessor's annual report. It follows South San Francisco's R&D market from nearly full to more than a quarter empty, and shows where the Peninsula's office market is still sliding.",
  files: [
    "san_mateo_county_commercial_submarkets.csv",
    "kidder_mathews_peninsula_office_3q_2026.pdf",
    "kidder_mathews_peninsula_industrial_rd_3q_2026.pdf",
    "cushman_wakefield_sf_bay_area_life_sciences_q3_2025.pdf",
    "san_mateo_county_assessor_annual_report_2025_26.pdf",
  ],
  sources: [
    { label: "Office, R&D and industrial vacancy by submarket, Kidder Mathews, 2019 to 2026", kind: "table" },
    { label: "Kidder Mathews Peninsula Office, 3Q 2026", kind: "pdf" },
    { label: "Kidder Mathews Peninsula Industrial and R&D, 3Q 2026", kind: "pdf" },
    { label: "Cushman & Wakefield SF Bay Area Life Sciences MarketBeat, Q3 2025", kind: "pdf" },
    { label: "San Mateo County Assessor Annual Report 2025-26", kind: "pdf" },
  ],
  questions: [
    "How fast did South San Francisco's R&D vacancy rise, and has it peaked?",
    "Which office submarkets are above 30% vacant?",
    "Where did office vacancy fall over the past year?",
    "How did Brisbane and San Carlos compare with South San Francisco?",
  ],
  accent: "#1769ff",
  theme: "forest",
  topic: "Bay Area",
  cover: "/samples/san-mateo-county/cover.jpg",
};

// R&D vacancy across the county's R&D submarkets, weighted by inventory, and
// the number of submarkets above their year-earlier rate.
const SERIES: Story["series"] = [
  ["2019-01", 5.7, 0], ["2019-04", 4.2, 0], ["2019-07", 2.8, 0], ["2019-10", 7.5, 0],
  ["2020-01", 6.4, 5], ["2020-04", 5.5, 4], ["2020-07", 6.4, 3], ["2020-10", 6.1, 4],
  ["2021-01", 6.1, 4], ["2021-04", 5.2, 5], ["2021-07", 7.4, 4], ["2021-10", 5.6, 2],
  ["2022-01", 5.4, 1], ["2022-04", 4.4, 1], ["2022-07", 4.4, 2], ["2022-10", 4.8, 4],
  ["2023-01", 8.2, 4], ["2023-04", 8.8, 4], ["2023-07", 11.3, 7], ["2023-10", 14.3, 6],
  ["2024-01", 16.6, 7], ["2024-04", 18.0, 7], ["2024-07", 22.9, 7], ["2024-10", 24.5, 6],
  ["2025-01", 23.9, 6], ["2025-04", 25.3, 5], ["2025-07", 28.3, 4], ["2025-10", 28.5, 6],
  ["2026-01", 26.0, 3], ["2026-04", 24.6, 3], ["2026-07", 23.8, 2],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "san-mateo-county",
  kicker: "Bay Area · San Mateo County · 11 office and 8 R&D submarkets · 2019 to 2026",
  headline: "South San Francisco's R&D vacancy went from 4% to 28% in three years",
  dek: "South San Francisco, the county's largest R&D submarket, was 4.2% vacant in 2022 and 27.6% vacant three years later, as new speculative buildings were delivered. R&D vacancy across the county peaked at 28.5% at the end of 2025 and has started to ease. Office vacancy has not: it reached 25.6% in the third quarter of 2026, with Redwood City and Redwood Shores near 38%. Quarterly Kidder Mathews data since 2019, with Cushman & Wakefield's life sciences report and the County Assessor's annual report.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "27.6%", label: "South SF R&D", detail: "Total R&D vacancy in South San Francisco in 3Q 2026, the same as its 3Q 2025 high and up from 4.2% in 3Q 2022" },
    { value: "-4.7 pts", label: "R&D off its peak", detail: "R&D vacancy across the county's eight R&D submarkets, weighted by inventory, fell from 28.5% in 4Q 2025 to 23.8% in 3Q 2026" },
    { value: "25.6%", label: "Office vacancy", detail: "Office vacancy across 11 submarkets in 3Q 2026, weighted by inventory, up from 9.2% in 4Q 2019 and the highest since the series began" },
    { value: "38.1%", label: "Redwood Shores office", detail: "The highest office vacancy of the 11 submarkets in 3Q 2026; Redwood City was next at 37.2%, up from 4.2% in 4Q 2019" },
  ],
  sections: [
    {
      heading: "South San Francisco empties out",
      blocks: [
        { kind: "p", text: "Kidder Mathews tracks R&D space on the Peninsula separately from office and industrial buildings. South San Francisco is the largest of the county's R&D submarkets, and in the third quarter of 2022 only 4.2% of its R&D space was vacant. Two years later the rate was 24.7%, after a 9.6-point jump in a single quarter, and in the third quarter of 2025 it reached 27.6%. A year later it was 27.6% again." },
        { kind: "p", text: "Asking rents barely moved. South San Francisco's direct R&D rent was $6.22 a square foot a month, triple net, in the third quarter of 2022, peaked at $6.95 two years later and was $6.65 in the third quarter of 2026. Brisbane and Daly City, reported together, peaked at 43.9% R&D vacancy in the first quarter of 2025 and were at 27.0% in the third quarter of 2026." },
        { kind: "quote", text: "San Mateo County vacancy rate increased the most year-over-year by 640 bps or 2.7 msf from the same quarter last year; largely due to the delivery of new construction projects that completed this quarter.", source: "Cushman & Wakefield, SF Bay Area Life Sciences MarketBeat, Q3 2025" },
        { kind: "quote", text: "Roughly 2.0 msf delivered thus far in 2025, with all projects being speculative.", source: "Cushman & Wakefield, SF Bay Area Life Sciences MarketBeat, Q3 2025" },
        { kind: "chart" },
      ],
    },
    {
      heading: "R&D vacancy has started to ease",
      blocks: [
        { kind: "p", text: "Across the county's R&D submarkets, weighted by inventory, vacancy fell to 4.4% in mid-2022, rose to 28.5% at the end of 2025 and was 23.8% in the third quarter of 2026. In the third quarter of 2023 and in each of the first three quarters of 2024, every R&D submarket with a year-earlier reading was above it. By the third quarter of 2026 only Menlo Park and Burlingame were." },
        { kind: "p", text: "Belmont and San Carlos, reported together, show the turn most clearly: R&D vacancy there fell from 41.0% at the end of 2025 to 21.8% in the third quarter of 2026, with 288,009 square feet of positive net absorption in the first three quarters of the year. Menlo Park went the other way, from 9.6% to 21.9% in a year." },
        { kind: "p", text: "Kidder Mathews moves buildings between its categories from time to time. In the third quarter of 2026, South San Francisco's R&D inventory fell from 9.4 million to 5.3 million square feet while its office inventory rose from 3.8 million to 7.2 million, and Brisbane's office inventory rose from 0.86 million to 1.84 million. Rates on either side of that quarter are not strictly comparable." },
      ],
    },
    {
      heading: "Office vacancy is still rising",
      blocks: [
        { kind: "p", text: "Office space has fared worse. Across the 11 office submarkets, weighted by inventory, vacancy rose from 9.2% at the end of 2019 to 25.6% in the third quarter of 2026, the highest in the series, though that last figure includes the larger office inventory counted in South San Francisco and Brisbane. Seven of the 11 submarkets were at least 20% vacant. Redwood City rose the most, from 4.2% to 37.2%, and Redwood Shores was the highest at 38.1%." },
        { kind: "p", text: "There are signs of a turn. Menlo Park, 30.5% vacant at the end of 2023, was down to 16.0%, and Burlingame, at 7.0%, was below its 10.4% of late 2019. The 11 submarkets absorbed a net 630,313 square feet in the first three quarters of 2026, led by Burlingame, Redwood City, Menlo Park and Foster City." },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Foster City", value: -12.1 },
            { place: "Burlingame", value: -6.0 },
            { place: "Menlo Park", value: -4.8 },
          ],
          laggards: [
            { place: "Belmont/San Carlos", value: 9.0 },
            { place: "San Mateo", value: 6.0 },
            { place: "Daly City", value: 1.7 },
          ],
          note: "Percentage-point change in total office vacancy, Kidder Mathews submarkets. South San Francisco and Brisbane are left out because their office inventory changed in 3Q 2026.",
        },
        { kind: "quote", text: "Demand continues to be largely driven by the growth of artificial intelligence companies, which have become increasingly active throughout the Peninsula and broader Bay Area.", source: "Kidder Mathews, Peninsula Office, 3Q 2026" },
      ],
    },
    {
      heading: "Industrial space and the tax roll",
      blocks: [
        { kind: "p", text: "Industrial vacancy, the lowest of the three property types, roughly doubled, from 4.7% at the end of 2019 to 9.0% in the third quarter of 2026, after a high of 9.5% at the start of the year. San Bruno and Millbrae, reported together, were the highest at 22.6%." },
        { kind: "p", text: "Life sciences companies sit at the top of the county's tax roll. In the Assessor's 2025-26 list of the highest-value taxpayers, Genentech ranks first with $3,344,488,825 in assessed value, and the next two entries, ARE and Gilead Sciences, are also classed as life science." },
        { kind: "quote", text: "Although more than 1,200 life sciences jobs at large employers, such as Genentech, were lost in 2024 per Worker Adjustment and Retraining Notification (WARN) Act filings, gains in healthcare, hospitality, and public services helped offset broader employment losses.", source: "San Mateo County Assessor, Annual Report 2025-26" },
        { kind: "quote", text: "On the commercial side, 260 properties qualified for property tax relief compared to 217 in 2024-25.", source: "San Mateo County Assessor, Annual Report 2025-26" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Total R&D vacancy across San Mateo County's R&D submarkets, weighted by inventory (line), and the number of submarkets above their year-earlier rate (bars). Kidder Mathews quarterly reports, 1Q 2019 to 3Q 2026: six submarkets in 2019, seven from 2020 and eight from 4Q 2024. The bars start in 2020.",
  lineLabel: "R&D vacancy, inventory-weighted",
  barLabel: "Submarkets rising",
  unit: "%",
  explore: [
    "Move the timeline from 2022 to 2025 and watch South San Francisco's R&D vacancy climb",
    "Ask which office submarkets were above 30% vacant in the third quarter of 2026",
    "Compare Redwood City's office vacancy with Burlingame's since 2019",
    "Look at Belmont and San Carlos R&D space in 2026 and see how fast it filled",
  ],
  sources: [
    { label: "Kidder Mathews, Peninsula Office market reports", detail: "31 quarterly reports, 1Q 2019 to 3Q 2026: total vacancy, full-service asking rent per square foot per month, net absorption, space under construction and inventory for 11 submarkets from Daly City to Menlo Park. Two quarters each for South San Francisco (2Q and 3Q 2024) and Redwood Shores (4Q 2025 and 1Q 2026) are left out because the reports list total vacancy below direct vacancy" },
    { label: "Kidder Mathews, Peninsula Industrial market reports", detail: "31 quarterly reports with separate industrial and R&D tables, eight submarkets each, direct NNN asking rent. The few early quarters that report Belmont and San Carlos, or Foster City and Redwood Shores, separately are left out" },
    { label: "Cushman & Wakefield, SF Bay Area Life Sciences MarketBeat, Q3 2025", detail: "County-level life sciences figures. No free submarket-level life sciences series covering 2019 to 2026 was available to download, so Kidder Mathews' R&D category stands in for South San Francisco's lab market" },
    { label: "San Mateo County Assessor, Annual Report 2025-26", detail: "Assessment roll, highest-value taxpayers and the commercial decline in value program" },
    { label: "Calculations", detail: "County-level rates are averages of the submarket rates weighted by inventory, computed for this story" },
  ],
};
