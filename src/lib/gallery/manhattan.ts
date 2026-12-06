import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from manhattan_office_submarkets.csv (total,
// direct and sublet vacancy, asking rent for all classes and for Class A, net
// absorption, space under construction and inventory for Cushman & Wakefield's
// 20 Manhattan office submarkets, transcribed from its quarterly Manhattan
// Office MarketBeat reports, 1Q 2019 to 3Q 2026; 1Q 2022 and 4Q 2023 not
// available), or is quoted from Cushman & Wakefield's Q3 2026 and Q2 2026
// Manhattan Office MarketBeats, its February 2026 New
// York City Office-to-Residential Conversions report, or Savills' Manhattan
// Office Market in Minutes for Q3 2026. Manhattan and district rates are
// inventory-weighted averages of the submarket rates, computed for this story;
// they match Cushman & Wakefield's published totals.

export const sample: Sample = {
  id: "manhattan",
  title: "Manhattan Commercial Real Estate",
  tagline: "Cushman & Wakefield submarket vacancy + Cushman & Wakefield and Savills reports",
  blurb: "Office vacancy, sublease space and asking rents for all classes and for Class A in Manhattan's 20 office submarkets, every quarter from 2019 to the third quarter of 2026, read with the latest Cushman & Wakefield and Savills reports. It shows how far Midtown has recovered, where Midtown South and Downtown still lag, and how conversions are shrinking the office stock.",
  files: [
    "manhattan_office_submarkets.csv",
    "cushman_wakefield_manhattan_office_q3_2026.pdf",
    "cushman_wakefield_manhattan_office_q2_2026.pdf",
    "savills_manhattan_office_q3_2026.pdf",
    "cushman_wakefield_nyc_office_to_residential_conversions_feb_2026.pdf",
  ],
  sources: [
    { label: "Office vacancy and rents by submarket, Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Cushman & Wakefield Manhattan Office MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Manhattan Office MarketBeat, Q2 2026", kind: "pdf" },
    { label: "Savills Manhattan Office Market in Minutes, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield NYC Office-to-Residential Conversions, February 2026", kind: "pdf" },
  ],
  questions: [
    "Which Manhattan submarkets had office vacancy fall the most over the past year?",
    "Where is sublease space still concentrated?",
    "How far have Class A asking rents pulled away from the overall average?",
    "Which submarkets are still more than a quarter vacant?",
  ],
  accent: "#1769ff",
  theme: "inkwash",
  topic: "East",
  cover: "/samples/manhattan/cover.jpg",
};

// Office vacancy across the 20 submarkets, weighted by inventory, and the
// number of submarkets below their year-earlier rate. 1Q 2022 and 4Q 2023 are
// missing, so 1Q 2023 and 4Q 2024 have no year-earlier comparison (bar of 0).
const SERIES: Story["series"] = [
  ["2019-01", 10.2, 0], ["2019-04", 10.5, 0], ["2019-07", 10.6, 0], ["2019-10", 11.1, 0],
  ["2020-01", 11.3, 4], ["2020-04", 11.9, 6], ["2020-07", 13.3, 1], ["2020-10", 15.2, 2],
  ["2021-01", 16.3, 0], ["2021-04", 18.3, 0], ["2021-07", 19.0, 0], ["2021-10", 20.4, 0],
  ["2022-04", 21.5, 4], ["2022-07", 21.9, 2], ["2022-10", 22.2, 5], ["2023-01", 22.2, 0],
  ["2023-04", 22.4, 3], ["2023-07", 22.1, 10], ["2024-01", 23.4, 8], ["2024-04", 23.6, 8],
  ["2024-07", 23.5, 8], ["2024-10", 23.3, 0], ["2025-01", 22.7, 11], ["2025-04", 22.6, 13],
  ["2025-07", 22.0, 14], ["2025-10", 21.1, 17], ["2026-01", 19.9, 17], ["2026-04", 19.3, 16],
  ["2026-07", 18.6, 18],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "manhattan",
  kicker: "East · Manhattan · 20 office submarkets · 2019 to 2026",
  headline: "Manhattan office vacancy is back below 19% as Midtown recovers, but five submarkets are still at least a quarter empty",
  dek: "Office vacancy across Manhattan's 20 submarkets rose from 10.2% in early 2019 to 23.6% in mid-2024 and has fallen to 18.6%, with 18 of the 20 below their year-earlier rates. Sublease space is less than half its 2023 peak, Class A rents are at records and conversions are taking empty buildings off the market. Chelsea, SoHo, Hudson Square and two Downtown submarkets have not caught up. Quarterly Cushman & Wakefield data since 2019, with the latest Cushman & Wakefield and Savills reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "18.6%", label: "Office vacancy", detail: "Total vacancy across the 20 submarkets in 3Q 2026, weighted by inventory, down from a peak of 23.6% in 2Q 2024 and up from 10.2% in 1Q 2019" },
    { value: "10.6M sf", label: "Sublease space", detail: "Sublet vacant space in 3Q 2026, down from 22.7 million square feet in 1Q 2023; sublet space was 13.9% of all vacant space, against 24.7% then" },
    { value: "$132.25", label: "Park Avenue rent", detail: "Average asking rent per square foot per year in Park Avenue, the most expensive submarket, in 3Q 2026, up 41.4% from $93.54 in 1Q 2019; its 10.3% vacancy is the lowest of the 20" },
    { value: "32.3%", label: "Insurance vacancy", detail: "The highest of the 20 submarkets in 3Q 2026 and up 2.7 points in a year; Insurance and Hudson Square/West Village were the only two above their year-earlier rates" },
  ],
  sections: [
    {
      heading: "Twenty submarkets, one long climb",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield divides Manhattan's 412.6 million square feet of office space into 20 submarkets: nine in Midtown, five in Midtown South and six Downtown. Weighted by inventory, their combined vacancy was 10.2% in the first quarter of 2019. In every quarter of 2021, all 20 were above their year-earlier rates, and the combined rate peaked at 23.6% in the second quarter of 2024." },
        { kind: "p", text: "The climb was steepest Downtown and in SoHo. Insurance went from 11.8% vacant in early 2019 to 37.2% in the first quarter of 2024. Financial West reached 35.2% in 2023 and SoHo 33.6% at the end of 2024. Even Park Avenue, now the tightest submarket, peaked at 22.0% in the second quarter of 2022." },
        { kind: "chart" },
      ],
    },
    {
      heading: "Midtown led the turn",
      blocks: [
        { kind: "p", text: "Midtown's vacancy peaked at 22.9% in the second quarter of 2024 and was 17.0% in the third quarter of 2026. Midtown South peaked later, at 26.3% in the third quarter of 2024, and was 21.5%; Downtown, which peaked first at 24.7% in early 2024, was 21.0%. Across Manhattan, 18 of the 20 submarkets were below their year-earlier rates in the third quarter, the most in the series." },
        { kind: "p", text: "The biggest one-year drops were in West Side, from 29.4% to 21.4%, Madison/Fifth, from 23.3% to 16.1%, and Madison/Union Square, from 25.2% to 18.2%. Penn Station fell from 19.3% to 12.8%. Penn Station's inventory nearly doubled over the period, from 17.2 million to 31.9 million square feet, while its space under construction fell from 11.2 million to 1.4 million." },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "West Side", value: -8.0 },
            { place: "Madison/Fifth", value: -7.2 },
            { place: "Madison/Union Square", value: -7.0 },
            { place: "Penn Station", value: -6.5 },
          ],
          laggards: [
            { place: "Insurance", value: 2.7 },
            { place: "Hudson Square/West Village", value: 1.3 },
            { place: "Chelsea", value: -0.3 },
          ],
          note: "Percentage-point change in total vacancy, Cushman & Wakefield submarkets. Only Insurance and Hudson Square/West Village rose; Chelsea had the smallest decline.",
        },
        { kind: "quote", text: "The overall vacancy rate fell by 70 bps to 17.0%, the lowest since Q1 2021. All nine submarkets posted YOY declines, with six currently below 20.0% vacancy.", source: "Cushman & Wakefield, Manhattan Office MarketBeat, Q3 2026, on Midtown" },
      ],
    },
    {
      heading: "Sublease space has drained, and Class A sets the price",
      blocks: [
        { kind: "p", text: "Sublet vacant space across the 20 submarkets rose from 7.9 million square feet in early 2019 to 22.7 million in the first quarter of 2023 and has fallen to 10.6 million. The West Side still holds the most, 2.2 million square feet, followed by Financial East at 1.6 million and Penn Station at 1.1 million." },
        { kind: "quote", text: "Sublease supply fell 12.1% to 10.6 msf, the lowest level since Q3 2019, while direct vacant space declined to 66.0 msf", source: "Cushman & Wakefield, Manhattan Office MarketBeat, Q3 2026" },
        { kind: "p", text: "Rents have split by quality. From the first quarter of 2019 to the third quarter of 2026, Class A asking rents rose in 15 of the 20 submarkets and the all-class average in 13. Penn Station's Class A rent rose 43.7% to $124.47 a square foot a year, Park Avenue's 41.4% to $132.25 and Madison/Fifth's 17.3% to $113.40. In Times Square South the all-class average fell 14.2% to $50.92, and in Financial East 6.3% to $53.90." },
        { kind: "quote", text: "Manhattan overall asking rents increased by $1.53 per square foot (psf) during the quarter to $74.37 psf, the highest level since May 2019, while Class A asking rents climbed $1.96 to a record $86.74 psf, 5.9% above a year ago.", source: "Cushman & Wakefield, Manhattan Office MarketBeat, Q3 2026" },
        { kind: "quote", text: "The continued tightening of Class A supply has prompted tenants to increasingly consider high-quality Class B space as a viable alternative, contributing to an increase in the Class B share from 14.7% to 16.6%", source: "Cushman & Wakefield, Manhattan Office MarketBeat, Q2 2026" },
        { kind: "quote", text: "As availability continued to compress, Manhattan's overall average asking rent rose to $82.14 per square foot (psf), up 8.9% year over year, while Class A asking rents increased 9.9% to $94.91 psf.", source: "Savills, Manhattan Office Market in Minutes, Q3 2026 (availability and rents on a different basis from Cushman & Wakefield)" },
      ],
    },
    {
      heading: "Conversions shrink the stock while Downtown and Midtown South lag",
      blocks: [
        { kind: "p", text: "Part of the decline in vacancy is space leaving the office market. The 20 submarkets measured 419.8 million square feet in the second quarter of 2024 and 412.6 million in the third quarter of 2026. Financial East's inventory fell from 33.8 million square feet in early 2019 to 27.9 million, Insurance's from 13.0 million to 11.0 million, and East Side/UN lost 0.7 million in the second quarter of 2026 alone." },
        { kind: "quote", text: "The overall Midtown vacancy rate fell by 60 bps to a 21-quarter low of 17.7%, a decrease supported by the removal of several office buildings for residential conversion", source: "Cushman & Wakefield, Manhattan Office MarketBeat, Q2 2026, naming 135 East 57th Street and 845 Third Avenue" },
        { kind: "quote", text: "The forward pipeline has also deepened, with 9.8 msf of office space now planned for conversion, including nine newly proposed projects totaling 2.0 msf added since September.", source: "Cushman & Wakefield, New York City Office-to-Residential Conversions, February 2026" },
        { kind: "quote", text: "Of the buildings currently proposed for conversion, 51.6% are in Midtown, up from just 23.4% prior to the pandemic", source: "Cushman & Wakefield, New York City Office-to-Residential Conversions, February 2026" },
        { kind: "p", text: "Five submarkets were still at least a quarter vacant in the third quarter of 2026: Insurance at 32.3%, Financial West at 26.7%, Chelsea at 26.0%, SoHo at 25.2% and Hudson Square/West Village at 25.0%. Hudson Square/West Village rose 1.3 points in a year even as it drew the largest new lease of the quarter." },
        { kind: "quote", text: "Vacancy declined for the eighth consecutive quarter to 21.5%, down from 24.9% one year ago and the lowest level since Q2 2022, though Hudson Square/West Village was the only submarket to post a YOY increase.", source: "Cushman & Wakefield, Manhattan Office MarketBeat, Q3 2026, on Midtown South, where Anthropic's 465,630-square-foot lease at 330 Hudson Street was the largest new lease in Manhattan that quarter" },
        { kind: "quote", text: "Overall vacancy fell by 130 bps to a 20-quarter low of 21.0%, as sublease space declined 22.8% to 2.7 msf, the lowest level since Q1 2020, while direct vacant space dropped 3.5% to 14.3 msf.", source: "Cushman & Wakefield, Manhattan Office MarketBeat, Q3 2026, on Downtown" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Total office vacancy across Cushman & Wakefield's 20 Manhattan submarkets, weighted by inventory (line), and the number of those submarkets below their year-earlier rate (bars). Quarterly MarketBeat reports, 1Q 2019 to 3Q 2026; 1Q 2022 and 4Q 2023 are not available, so the bars are empty in 2019, 1Q 2023 and 4Q 2024.",
  lineLabel: "Office vacancy, inventory-weighted",
  barLabel: "Submarkets falling",
  unit: "%",
  explore: [
    "Move the timeline to 2024 and 2026 and compare West Side and Madison/Fifth with Insurance and Chelsea",
    "Ask which submarkets had office vacancy fall the most over the past year",
    "Look at Penn Station from 2019 to 2026 and follow its inventory, vacancy and Class A rent",
    "Compare Cushman & Wakefield's vacancy with Savills' availability for the third quarter of 2026",
  ],
  sources: [
    { label: "Cushman & Wakefield, Manhattan Office MarketBeat reports", detail: "29 quarterly reports, 1Q 2019 to 3Q 2026 (1Q 2022 and 4Q 2023 not available): inventory, direct and sublet vacant space, total vacancy, current-quarter net absorption, space under construction, and full-service asking rent per square foot per year for all classes and for Class A, for 20 submarkets." },
    { label: "Cushman & Wakefield, New York City Office-to-Residential Conversions, February 2026", detail: "Conversion starts and planned conversions by market and class, through year-end 2025" },
    { label: "Savills, Manhattan Office Market in Minutes, Q3 2026", detail: "Uses availability rather than vacancy, 19 submarkets with different boundaries (Plaza, Hudson Yards, Flatiron) and a larger inventory, so its rates and rents differ from Cushman & Wakefield's" },
    { label: "Calculations", detail: "Manhattan and district rates are averages of the submarket rates weighted by inventory, computed for this story; they match Cushman & Wakefield's published totals. Class B and C vacancy is not published by submarket, so the Class A comparison uses asking rents. Retail corridors are not included." },
  ],
};
