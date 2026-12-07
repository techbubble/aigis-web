import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from san_diego_county_commercial_submarkets.csv
// (total vacancy, asking rent, net absorption, space under construction and
// inventory for 34 San Diego County office submarkets and 28 industrial
// submarkets, transcribed from Kidder Mathews' quarterly San Diego office and
// industrial reports, 1Q 2019 to 3Q 2026, and for four core life science
// submarkets, transcribed from Cushman & Wakefield's San Diego life sciences
// MarketBeats, Q3 2024 to Q2 2026), or is quoted from Kidder Mathews' 3Q 2026
// office and industrial reports, its 2Q 2026 industrial report, or Cushman &
// Wakefield's Q2 2026 life sciences MarketBeat. County-level rates are
// inventory-weighted averages of the submarket rates, computed for this story.

export const sample: Sample = {
  id: "san-diego-county",
  title: "San Diego County Commercial Real Estate",
  tagline: "Kidder Mathews and Cushman & Wakefield submarket vacancy + their latest reports",
  blurb: "Office and industrial vacancy, rents and absorption for San Diego County submarkets from Downtown to Otay Mesa, by quarter from 2019 to the third quarter of 2026, and life science vacancy for Sorrento Mesa, Sorrento Valley, Torrey Pines and UTC from 2024 to 2026, with the latest Kidder Mathews and Cushman & Wakefield reports.",
  files: [
    "san_diego_county_commercial_submarkets.csv",
    "kidder_mathews_san_diego_office_3q_2026.pdf",
    "kidder_mathews_san_diego_industrial_3q_2026.pdf",
    "cushman_wakefield_san_diego_life_sciences_q2_2026.pdf",
  ],
  sources: [
    { label: "Office, industrial and life science vacancy by submarket, Kidder Mathews and Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Kidder Mathews San Diego Office, 3Q 2026", kind: "pdf" },
    { label: "Kidder Mathews San Diego Industrial, 3Q 2026", kind: "pdf" },
    { label: "Cushman & Wakefield San Diego Life Sciences MarketBeat, Q2 2026", kind: "pdf" },
  ],
  accent: "#1769ff",
  theme: "neon",
  topic: "West",
  cover: "/samples/san-diego-county/cover.jpg",
};

// Office vacancy across the 34 Kidder Mathews submarkets, weighted by
// inventory, and the number of those submarkets with negative net absorption
// in the quarter. Kidder Mathews reports for 2Q 2019, 1Q 2023, 3Q 2023 and
// 4Q 2023 were not available. 3Q 2026 uses Kidder Mathews' revised inventory.
const SERIES: Story["series"] = [
  ["2019-01", 10.4, 14], ["2019-07", 10.6, 15], ["2019-10", 10.1, 12],
  ["2020-01", 10.5, 21], ["2020-04", 10.7, 20], ["2020-07", 12.0, 20], ["2020-10", 12.4, 19],
  ["2021-01", 12.8, 19], ["2021-04", 12.9, 14], ["2021-07", 12.5, 10], ["2021-10", 12.2, 13],
  ["2022-01", 12.3, 14], ["2022-04", 11.7, 8], ["2022-07", 11.7, 11], ["2022-10", 11.8, 15],
  ["2023-04", 12.2, 18],
  ["2024-01", 12.1, 20], ["2024-04", 12.9, 19], ["2024-07", 13.0, 12], ["2024-10", 12.8, 14],
  ["2025-01", 13.8, 18], ["2025-04", 14.1, 19], ["2025-07", 14.2, 19], ["2025-10", 14.1, 15],
  ["2026-01", 13.6, 15], ["2026-04", 13.4, 17], ["2026-07", 15.0, 16],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "san-diego-county",
  kicker: "West · San Diego County · 66 submarkets · 2019 to 2026",
  headline: "Downtown San Diego office vacancy rose from 17.0% in 2019 to 33.1% in 2026, and core life science vacancy reached 27.9%",
  dek: "Office vacancy across the county's 34 Kidder Mathews submarkets, weighted by inventory, went from 10.1% at the end of 2019 to 14.2% in the third quarter of 2025. Downtown peaked at 36.0%. Otay Mesa added 6.0 million square feet of industrial space after mid-2022 and its vacancy went from 2.0% to 14.9%. Life science vacancy in Sorrento Mesa, Sorrento Valley, Torrey Pines and UTC rose from 17.7% to 27.9% in under two years. Quarterly Kidder Mathews and Cushman & Wakefield data with their latest reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "33.1%", label: "Downtown office", detail: "Total office vacancy in Downtown San Diego in 3Q 2026, down from a peak of 36.0% in 2Q 2025 and up from 17.0% in 4Q 2019. The submarket's inventory grew from 13.0 to 16.2 million square feet" },
    { value: "14.9%", label: "Otay Mesa industrial", detail: "Total industrial vacancy in Otay Mesa in 3Q 2026, up from 2.0% in 2Q 2022, as its inventory grew from 21.2 to 27.3 million square feet" },
    { value: "27.9%", label: "Life science vacancy", detail: "Overall vacancy across Cushman & Wakefield's four core life science submarkets in Q2 2026, weighted by inventory, up from 17.7% in Q3 2024" },
    { value: "39.9%", label: "Sorrento Mesa lab", detail: "Overall life science vacancy in Sorrento Mesa in Q2 2026, the highest of the four core submarkets, up from 26.2% in Q3 2024" },
  ],
  sections: [
    {
      heading: "Office vacancy, 2019 to 2026",
      blocks: [
        { kind: "p", text: "Kidder Mathews divides the San Diego County office market into 34 submarkets, from Oceanside to San Ysidro. Weighted by inventory, their combined total vacancy was 10.1% at the end of 2019 and 12.9% in the second quarter of 2021. It was between 11.7% and 13.0% from 2022 through 2024, rose to 14.2% in the third quarter of 2025 and was 13.4% in the second quarter of 2026." },
        { kind: "p", text: "Downtown, the largest office submarket at 16.2 million square feet, went from 17.0% vacant at the end of 2019 to 36.0% in the second quarter of 2025 and was 33.1% in the third quarter of 2026. Its inventory grew by 3.1 million square feet over the period. Its full-service asking rent fell 18.0%, from $2.83 to $2.32 a square foot a month. Over the same period rent in Del Mar Heights/Carmel Valley, the highest-priced submarket, rose 12.2% to $4.89, and its vacancy was 9.1% in the third quarter of 2026." },
        { kind: "chart" },
        { kind: "p", text: "Several suburban submarkets were below their earlier peaks in 2026. Mission Valley was 11.5% vacant in the third quarter, down from 18.8% in the second quarter of 2023. Rancho Bernardo was 7.4%, down from 16.3% at the end of 2022. Kearny Mesa, at 11.3 million square feet, was 8.1%, down from 13.0% in the third quarter of 2021." },
      ],
    },
    {
      heading: "Office vacancy by submarket, 3Q 2026",
      blocks: [
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Scripps Ranch", value: -7.6 },
            { place: "Mission Valley", value: -4.4 },
            { place: "La Jolla", value: -3.5 },
            { place: "Downtown", value: -2.5 },
          ],
          laggards: [
            { place: "Vista", value: 3.4 },
            { place: "Uptown West/Park West", value: 2.3 },
            { place: "Old Town/Sports Arena/Point Loma", value: 1.7 },
            { place: "North Beach Cities", value: 1.5 },
          ],
          note: "Percentage-point change in total office vacancy, Kidder Mathews submarkets of at least 1 million square feet whose inventory changed by 10% or less. Sorrento Mesa, Torrey Pines and UTC are left out because their inventories were revised in 3Q 2026.",
        },
        { kind: "p", text: "In its 3Q 2026 report Kidder Mathews revised its office inventory and restated its countywide vacancy for the second quarter of 2026 from 13.4% to 15.2%. Sorrento Mesa's office inventory went from 7.9 to 10.8 million square feet and its vacancy from 12.1% to 25.8%. Torrey Pines went from 3.1% to 11.4% and UTC from 10.2% to 13.9%. Across all 34 submarkets on the revised inventory, office vacancy was 15.0% in the third quarter of 2026." },
        { kind: "quote", text: "Looking ahead, the 618.5K SF construction pipeline remains concentrated in Campus Point and medical developments.", source: "Kidder Mathews, San Diego Office, 3Q 2026" },
      ],
    },
    {
      heading: "Life science vacancy, 2024 to 2026",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield tracks four core life science submarkets: Sorrento Mesa, Sorrento Valley, Torrey Pines and UTC, which together held 18.7 million square feet of lab space in the second quarter of 2026. Weighted by inventory, their overall vacancy rose from 17.7% in the third quarter of 2024 to 27.9% in the second quarter of 2026." },
        { kind: "p", text: "Sorrento Mesa's vacancy went from 26.2% to 39.9% as its inventory grew from 6.5 to 7.5 million square feet. Sorrento Valley was 37.5%. UTC went from 12.7% to 23.9% and had 893,525 square feet under construction. Torrey Pines was the lowest of the four at 13.3%. In the first quarter of 2026 UTC recorded negative net absorption of 295,909 square feet and Torrey Pines of 213,641." },
        { kind: "quote", text: "Sorrento Mesa posted the highest direct availability rate at 41.1% due to new speculative (SPEC) deliveries, but it also accounted for 64% of new leasing during the quarter.", source: "Cushman & Wakefield, San Diego Life Sciences MarketBeat, Q2 2026" },
      ],
    },
    {
      heading: "Industrial vacancy and rents",
      blocks: [
        { kind: "p", text: "Across Kidder Mathews' 28 industrial submarkets, weighted by inventory, vacancy fell from 5.0% in early 2019 to 2.7% in the second quarter of 2022, then rose to 9.7% in the third quarter of 2025 and was 9.7% again in the first quarter of 2026. In its 2Q 2026 report Kidder Mathews removed about 15 million square feet from its industrial inventory, most of it in Sorrento Mesa, Torrey Pines, UTC and Sorrento Valley, and restated its countywide vacancy for the first quarter of 2026 from 9.6% to 7.2%. On the revised inventory the 28 submarkets were 7.8% vacant in the third quarter." },
        { kind: "p", text: "Otay Mesa, on the Mexican border, is the largest industrial submarket. Its inventory grew from 16.1 million square feet in early 2019 to 27.3 million in the third quarter of 2026. Its vacancy went from 2.0% in the second quarter of 2022 to 14.9%, and its NNN asking rent went from $1.31 a square foot a month in early 2024 to $0.99. Carlsbad's industrial vacancy went from 2.8% in early 2022 to 10.6% in early 2026 and was 8.4% in the third quarter. Kearny Mesa was 4.7% vacant, and its asking rent rose 30.1% from mid-2022 to $2.03." },
        { kind: "quote", text: "Meanwhile, the completion of the 612.2K SF first phase of Otay Business Park added substantial speculative space targeting cross-border logistics demand.", source: "Kidder Mathews, San Diego Industrial, 3Q 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Total office vacancy across 34 San Diego County submarkets, weighted by inventory (line), and the number of those submarkets with negative net absorption in the quarter (bars). Kidder Mathews quarterly reports, 1Q 2019 to 3Q 2026; 2Q 2019, 1Q 2023, 3Q 2023 and 4Q 2023 are missing. 3Q 2026 reflects Kidder Mathews' revised inventory.",
  lineLabel: "Office vacancy, inventory-weighted",
  barLabel: "Submarkets with negative absorption",
  unit: "%",
  sources: [
    { label: "Kidder Mathews, San Diego Office market reports", detail: "27 quarterly reports, 1Q 2019 to 3Q 2026 (2Q 2019, 1Q 2023, 3Q 2023 and 4Q 2023 not available): total vacancy, full-service direct asking rent per square foot per month, net absorption (direct in most quarters, total from 4Q 2024 to 2Q 2026) and inventory for 34 submarkets" },
    { label: "Kidder Mathews, San Diego Industrial market reports", detail: "30 quarterly reports, 1Q 2019 to 3Q 2026 (2Q 2025 not available): total vacancy, NNN asking rent, direct net absorption, space under construction and inventory for 28 submarkets; the three outlying county submarkets are left out. Inventory revised in 2Q 2026" },
    { label: "Cushman & Wakefield, San Diego Life Sciences MarketBeats", detail: "Eight quarterly reports, Q3 2024 to Q2 2026: overall vacancy, net absorption, space under construction and inventory for Sorrento Mesa, Sorrento Valley, Torrey Pines and UTC (which includes Eastgate, Governor Park and Campus Point). No Q3 2026 report was available" },
    { label: "Calculations", detail: "County-level rates are averages of the submarket rates weighted by inventory, computed for this story, and differ from the publishers' own totals. Year-over-year comparisons in the table are made only where a submarket's inventory changed by 10% or less." },
  ],
};
