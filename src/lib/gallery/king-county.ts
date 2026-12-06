import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from king_county_commercial_submarkets.csv
// (overall vacancy, asking rent, net absorption, space under construction and
// inventory for 19 King County office submarkets and 9 King County industrial
// submarkets, transcribed from Cushman & Wakefield's quarterly Downtown
// Seattle, Seattle Suburban and Puget Sound-Eastside office MarketBeats and its
// Seattle industrial MarketBeats, 1Q 2019 to 3Q 2026), or is quoted from
// Kidder Mathews' 3Q 2026 Seattle office and industrial reports or from
// Cushman & Wakefield's Downtown Seattle office MarketBeats (Q2 2024, Q3 2026)
// and Puget Sound-Eastside office MarketBeats (Q2 2023, Q3 2025, Q3 2026).
// Area-level rates are inventory-weighted averages of the submarket rates,
// computed for this story.

export const sample: Sample = {
  id: "king-county",
  title: "King County Commercial Real Estate",
  tagline: "Cushman & Wakefield submarket vacancy + Kidder Mathews and Cushman & Wakefield reports",
  blurb: "Office and industrial vacancy, rents and absorption for 28 King County submarkets, from the Seattle CBD and South Lake Union to Bellevue, Redmond and the Kent Valley, every quarter from 2019 to the third quarter of 2026, read with the latest Kidder Mathews and Cushman & Wakefield reports. It shows how far downtown Seattle's office market has fallen, why Bellevue's turned later, and how the Kent Valley's warehouses are emptying.",
  files: [
    "king_county_commercial_submarkets.csv",
    "kidder_mathews_seattle_office_3q_2026.pdf",
    "kidder_mathews_seattle_industrial_3q_2026.pdf",
    "cushman_wakefield_downtown_seattle_office_q3_2026.pdf",
    "cushman_wakefield_eastside_office_q3_2026.pdf",
  ],
  sources: [
    { label: "Office and industrial vacancy by submarket, Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Kidder Mathews Seattle Office, 3Q 2026", kind: "pdf" },
    { label: "Kidder Mathews Seattle Industrial, 3Q 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Downtown Seattle Office MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Puget Sound-Eastside Office MarketBeat, Q3 2026", kind: "pdf" },
  ],
  questions: [
    "Which downtown Seattle submarkets have the highest office vacancy?",
    "How did Bellevue CBD vacancy and rents change after Microsoft moved out of the Bravern?",
    "Where did office vacancy fall over the past year?",
    "How fast has industrial vacancy risen in Kent?",
  ],
  accent: "#1769ff",
  theme: "arctic",
  topic: "West",
  cover: "/samples/king-county/cover.jpg",
};

// Office vacancy across the four Downtown Seattle submarkets, weighted by
// inventory, and the number of Seattle's seven office submarkets above their
// year-earlier rate.
const SERIES: Story["series"] = [
  ["2019-01", 5.5, 0], ["2019-04", 6.1, 0], ["2019-07", 6.9, 0], ["2019-10", 4.9, 0],
  ["2020-01", 5.4, 3], ["2020-04", 6.5, 3], ["2020-07", 8.5, 5], ["2020-10", 11.5, 6],
  ["2021-01", 15.8, 7], ["2021-04", 16.5, 7], ["2021-07", 16.8, 6], ["2021-10", 17.9, 6],
  ["2022-01", 18.2, 6], ["2022-04", 18.9, 5], ["2022-07", 20.2, 5], ["2022-10", 20.2, 4],
  ["2023-01", 22.0, 4], ["2023-04", 23.3, 4], ["2023-07", 24.3, 7], ["2023-10", 25.7, 6],
  ["2024-01", 28.7, 6], ["2024-04", 30.6, 6], ["2024-07", 31.5, 6], ["2024-10", 32.3, 6],
  ["2025-01", 33.0, 6], ["2025-04", 34.6, 6], ["2025-07", 35.1, 6], ["2025-10", 35.6, 6],
  ["2026-01", 36.5, 5], ["2026-04", 35.9, 5], ["2026-07", 35.8, 6],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "king-county",
  kicker: "West · King County · 19 office and 9 industrial submarkets · 2019 to 2026",
  headline: "Downtown Seattle's office vacancy rose sevenfold to 35.8% while Bellevue's core rents climbed 28%",
  dek: "Office vacancy across downtown Seattle's four submarkets went from 4.9% at the end of 2019 to 35.8% in the third quarter of 2026, and the Denny Regrade is 43.6% empty. Bellevue's CBD stayed at or below 11.7% until mid-2024 and jumped in 2025, when Microsoft moved out of the Bravern, yet its asking rents are 37% above the Seattle CBD's. In the Kent Valley, industrial vacancy is at a series high. Quarterly Cushman & Wakefield data since 2019, with the latest Kidder Mathews and Cushman & Wakefield reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "35.8%", label: "Downtown Seattle office", detail: "Office vacancy across the four Downtown Seattle submarkets in 3Q 2026, weighted by inventory, up from 4.9% in 4Q 2019; it peaked at 36.5% in 1Q 2026" },
    { value: "43.6%", label: "Denny Regrade office", detail: "The highest office vacancy of the county's 19 office submarkets in 3Q 2026, up from 3.6% in 4Q 2019" },
    { value: "$65.88", label: "Bellevue CBD rent", detail: "Average full-service asking rent per square foot per year in 3Q 2026, up 27.6% from $51.64 in 4Q 2019; the Seattle CBD's $48.00 is 1.8% below its 4Q 2019 level" },
    { value: "11.0%", label: "Kent industrial", detail: "Industrial vacancy in Kent, the largest King County industrial submarket at 48.9 million square feet, in 3Q 2026, the highest since 2019 and up from 3.4% in 4Q 2019" },
  ],
  sections: [
    {
      heading: "Downtown Seattle emptied first and furthest",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield divides downtown Seattle into four office submarkets: the Seattle CBD, the Denny Regrade, Pioneer Square and the International District, and Lower Queen Anne and Lake Union, which takes in South Lake Union, home to Amazon's headquarters. Weighted by inventory, their combined vacancy was 4.9% at the end of 2019. It passed 15% in the first quarter of 2021, when all seven of Seattle's office submarkets were above their year-earlier rates, and kept climbing every year after that, to a peak of 36.5% in the first quarter of 2026." },
        { kind: "p", text: "Every downtown submarket went from nearly full to more than a quarter empty. The Denny Regrade went from 3.6% vacant at the end of 2019 to 43.6% in the third quarter of 2026. The Seattle CBD, the largest at 24.1 million square feet, went from 6.3% to 37.5%, and Pioneer Square and the International District from 5.1% to 37.4%. Lower Queen Anne and Lake Union, at 3.3% in 2019, was at 25.3%." },
        { kind: "chart" },
        { kind: "quote", text: "In all, Amazon will give up nearly 595,000 square feet (sf) in Seattle by the end of this summer.", source: "Cushman & Wakefield, Downtown Seattle Office MarketBeat, Q2 2024" },
        { kind: "quote", text: "Amazon is continuing to shed office space in downtown Seattle in favor of new construction across the water in downtown Bellevue.", source: "Cushman & Wakefield, Downtown Seattle Office MarketBeat, Q2 2024" },
      ],
    },
    {
      heading: "Bellevue held on until Microsoft moved out",
      blocks: [
        { kind: "p", text: "Across Lake Washington, the Bellevue CBD was 3.6% vacant at the end of 2019. It peaked at 11.7% in mid-2021 and was back to 6.5% at the end of 2022, when the Seattle CBD was at 23.3%. The Eastside's suburban submarkets turned first. Cushman & Wakefield tied the rise to the region's largest tech employers." },
        { kind: "quote", text: "Sublease space has risen by nearly 721,000 sf in a year’s time, with major tech firms Microsoft, Meta, and T-Mobile putting up large blocks of space for sublease.", source: "Cushman & Wakefield, Puget Sound-Eastside Office MarketBeat, Q2 2023" },
        { kind: "p", text: "The I-90 Corridor went from 4.7% vacant at the end of 2019 to 39.0% in the second quarter of 2025. The Bellevue CBD reached 15.0% in the third quarter of 2024, and its sharpest turn came a year later, when its vacancy jumped from 15.5% to 23.5% and it recorded 1.07 million square feet of negative net absorption in one quarter. It was 25.5% in the third quarter of 2026. Across the seven King County Eastside submarkets, vacancy weighted by inventory was 23.5%, up from 4.7% at the end of 2019." },
        { kind: "quote", text: "Overall vacancy in the Bellevue Central Business District (CBD) submarket increased 850 bps YOY to 23.5%; this was mainly due to large move-outs, including Microsoft vacating 750,000 sf at the Bravern I & II.", source: "Cushman & Wakefield, Puget Sound-Eastside Office MarketBeat, Q3 2025" },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "520 Corridor", value: -3.7 },
            { place: "Redmond", value: -3.2 },
            { place: "Pioneer Square/Intl District", value: -2.2 },
            { place: "I-90 Corridor", value: -2.0 },
          ],
          laggards: [
            { place: "405 Corridor", value: 7.3 },
            { place: "Renton", value: 2.6 },
            { place: "Bellevue CBD", value: 2.0 },
            { place: "Denny Regrade", value: 1.7 },
          ],
          note: "Percentage-point change in overall office vacancy, Cushman & Wakefield submarkets. Four of 19 fell; Kent/Auburn was unchanged.",
        },
        { kind: "p", text: "The 405 Corridor rose from 14.4% to 24.1% in the third quarter of 2026 alone, with 166,898 square feet of negative net absorption." },
        { kind: "quote", text: "Direct vacancy climbed 1.2% YOY to 7.8 million square feet (msf), while sublease vacancy surged 13.6% YOY to nearly 1.3 msf, primarily due to Meta and Bungie bringing additional sublease space to market.", source: "Cushman & Wakefield, Puget Sound-Eastside Office MarketBeat, Q3 2026" },
      ],
    },
    {
      heading: "Bellevue still costs more, and AI firms are leasing",
      blocks: [
        { kind: "p", text: "Vacancy has not narrowed the price gap between the two downtowns. The Bellevue CBD's average full-service asking rent rose 27.6% from the end of 2019 to $65.88 a square foot a year in the third quarter of 2026. The Seattle CBD's fell 1.8% to $48.00. In Pioneer Square and the International District, asking rents rose 25.6% to $45.73 even as vacancy rose more than sevenfold." },
        { kind: "p", text: "Kidder Mathews, which measures a different inventory of multi-tenant buildings over 10,000 square feet, put the Seattle CBD at 35.0% vacant and the Bellevue CBD at 23.7% in the third quarter of 2026, and points to a new source of demand." },
        { kind: "quote", text: "Much of the recent leasing momentum and demand activity has come from AI firms expanding across the region to access the deep pool of technology-focused talent in Puget Sound.", source: "Kidder Mathews, Seattle Office, 3Q 2026" },
        { kind: "p", text: "Cushman & Wakefield's third-quarter lease tables list Anthropic expanding by 47,227 square feet at Dexter Yard in the Seattle CBD, in a complex it tracks as life sciences, and Crusoe signing for 46,475 square feet at Key Center and Nscale expanding by 23,070 square feet at The Eight, both in the Bellevue CBD. Bellevue is also where the region's largest office development is going up." },
        { kind: "quote", text: "Amazon's Bellevue 600 project, totaling approximately 1.0M SF and scheduled for completion in 4Q 2026, remains the region's largest active office development but is excluded from our statistics because it is an owner-user project.", source: "Kidder Mathews, Seattle Office, 3Q 2026" },
      ],
    },
    {
      heading: "The Kent Valley's warehouses are emptying too",
      blocks: [
        { kind: "p", text: "King County's industrial market was close to full in 2019. Across the seven industrial submarkets Cushman & Wakefield tracked from the start, from South Seattle to Kent, vacancy weighted by inventory was 3.5% at the end of 2019. It was 9.1% in the third quarter of 2026, the highest in the series." },
        { kind: "p", text: "Kent, the largest submarket, went from 3.4% to 11.0%, its highest reading since 2019, after losing a net 426,199 square feet in the third quarter of 2026. South Seattle, the second largest, went from 2.5% to 9.2%. Tukwila peaked at 12.3% in the third quarter of 2025 and was at 9.9%. Warehouse asking rents in Kent rose from $0.63 a square foot a month, NNN, at the end of 2019 to $1.01 in the third quarter of 2024, then slipped to $0.92." },
        { kind: "quote", text: "The Port of Seattle’s 405,680 SF Des Moines Creek West is expected to deliver by year-end 2026, and Shield AI signed a full-building lease in September, with commencement projected for March 1, 2027.", source: "Kidder Mathews, Seattle Industrial, 3Q 2026" },
        { kind: "quote", text: "The largest vacancy remains Seattle Metro Logistics, a 702,429 SF facility on Port of Seattle land.", source: "Kidder Mathews, Seattle Industrial, 3Q 2026, on the Seattle Close-In market" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Overall office vacancy across the four Downtown Seattle submarkets, weighted by inventory (line), and the number of Seattle's seven office submarkets above their year-earlier rate (bars). Cushman & Wakefield quarterly MarketBeats, 1Q 2019 to 3Q 2026; the bars start in 2020.",
  lineLabel: "Downtown Seattle office vacancy",
  barLabel: "Seattle submarkets rising",
  unit: "%",
  explore: [
    "Move the timeline to 2025 and compare the Bellevue CBD's office vacancy with the Seattle CBD's",
    "Ask which office submarkets had vacancy fall over the past year",
    "Look at industrial vacancy in Kent, Tukwila and South Seattle since 2022",
    "Compare Kidder Mathews' Seattle CBD vacancy with Cushman & Wakefield's",
  ],
  sources: [
    { label: "Cushman & Wakefield, Downtown Seattle and Seattle Suburban Office MarketBeats", detail: "31 quarterly reports each, 1Q 2019 to 3Q 2026: overall vacancy, full-service asking rent per square foot per year, net absorption, space under construction and inventory for the Seattle CBD (called the Financial District until 2024), Denny Regrade, Pioneer Square/International District, Lower Queen Anne/Lake Union, North Seattle/Northgate, South Seattle Close-In, East Seattle/Capitol Hill, Tukwila, SeaTac, Renton, Kent/Auburn and Federal Way. Federal Way's Q3 2020 rate (printed as 14.2%, while its vacant space implies about 34%) is left out" },
    { label: "Cushman & Wakefield, Puget Sound-Eastside Office MarketBeats", detail: "28 quarterly reports, 1Q 2019 to 3Q 2026 (Q1 and Q2 2020 not available; Q3 2021 left out because its vacancy rates disagree with its vacant space): Bellevue CBD, 405 Corridor, 520 Corridor, I-90 Corridor, Bel-Red, Redmond and Kirkland. Bothell/Woodinville, Lynnwood and Everett, which lie wholly or partly in Snohomish County, are left out. The Q2 2023, Q3 2025 and Q3 2026 reports are quoted" },
    { label: "Cushman & Wakefield, Seattle Industrial MarketBeats", detail: "30 quarterly reports, 1Q 2019 to 3Q 2026 (Q3 2019 not available): South Seattle, Queen Anne to SODO, North of Ship Canal to 205th, SeaTac, Tukwila, Renton and Kent; Auburn and Federal Way from Q2 2020, when they were first reported separately. Warehouse/distribution NNN asking rents; Q1 2019 rents (gross) left out and Q2 2019 rents converted from annual to monthly. Pierce County submarkets left out" },
    { label: "Kidder Mathews, Seattle Office and Seattle Industrial, 3Q 2026", detail: "Kidder Mathews has published office submarket tables only since 1Q 2025, when it limited its statistics to multi-tenant buildings over 10,000 square feet, and its industrial reports carry no submarket tables, so its figures are quoted rather than used for the series" },
    { label: "Calculations", detail: "Area-level rates are averages of the submarket rates weighted by inventory, computed for this story; the downtown figure matches Cushman & Wakefield's own Downtown Seattle total. Owner-user buildings, including Amazon's Bellevue 600, are not in either publisher's statistics." },
  ],
};
