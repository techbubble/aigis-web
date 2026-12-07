import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from orange_county_commercial_submarkets.csv
// (total vacancy, asking rent, direct net absorption and inventory for 31
// Orange County office submarkets and 26 industrial submarkets, transcribed
// from Kidder Mathews' quarterly Orange County office and industrial reports,
// 1Q 2019 to 3Q 2026), or is quoted from Kidder Mathews' 3Q 2026 Orange County
// office and industrial reports or Cushman & Wakefield's Q3 2026 Orange County
// office and industrial MarketBeats. County-level rates are inventory-weighted
// averages of the submarket rates, computed for this story.

export const sample: Sample = {
  id: "orange-county",
  title: "Orange County Commercial Real Estate",
  tagline: "Kidder Mathews submarket vacancy + Kidder Mathews and Cushman & Wakefield reports",
  blurb: "Office and industrial vacancy, asking rents and absorption for 57 Orange County submarkets, from Irvine Spectrum and Newport Beach to Anaheim and Huntington Beach, by quarter from 2019 to the third quarter of 2026, with the latest Kidder Mathews and Cushman & Wakefield reports.",
  files: [
    "orange_county_commercial_submarkets.csv",
    "kidder_mathews_orange_county_office_3q_2026.pdf",
    "kidder_mathews_orange_county_industrial_3q_2026.pdf",
    "cushman_wakefield_orange_county_office_q3_2026.pdf",
    "cushman_wakefield_orange_county_industrial_q3_2026.pdf",
  ],
  sources: [
    { label: "Office and industrial vacancy by submarket, Kidder Mathews, 2019 to 2026", kind: "table" },
    { label: "Kidder Mathews Orange County Office, 3Q 2026", kind: "pdf" },
    { label: "Kidder Mathews Orange County Industrial, 3Q 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Orange County Office MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Orange County Industrial MarketBeat, Q3 2026", kind: "pdf" },
  ],
  accent: "#0369a1",
  theme: "terracotta",
  topic: "West",
  cover: "/samples/orange-county/cover.jpg",
};

// Industrial vacancy across the industrial submarkets, weighted by inventory,
// and the number of those submarkets above their year-earlier rate.
const SERIES: Story["series"] = [
  ["2019-01", 3.6, 0], ["2019-04", 3.9, 0], ["2019-07", 3.7, 0], ["2019-10", 3.4, 0],
  ["2020-01", 3.0, 11], ["2020-04", 3.0, 10], ["2020-07", 3.1, 12], ["2020-10", 3.1, 14],
  ["2021-01", 2.9, 13], ["2021-04", 2.5, 12], ["2021-07", 1.9, 6], ["2021-10", 1.7, 5],
  ["2022-01", 1.7, 3], ["2022-04", 1.9, 6], ["2022-07", 1.9, 12], ["2022-10", 1.3, 9],
  ["2023-01", 2.0, 13], ["2023-04", 2.3, 11], ["2023-07", 2.6, 20], ["2023-10", 2.9, 18],
  ["2024-01", 3.6, 16], ["2024-04", 4.4, 20], ["2024-07", 5.0, 19], ["2024-10", 5.5, 18],
  ["2025-01", 5.8, 17], ["2025-04", 5.6, 11], ["2025-07", 6.3, 14], ["2025-10", 6.7, 15],
  ["2026-01", 6.5, 10], ["2026-04", 6.9, 17], ["2026-07", 6.7, 14],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "orange-county",
  kicker: "West · Orange County · 31 office and 26 industrial submarkets · 2019 to 2026",
  headline: "Orange County industrial vacancy rose from 1.3% to 6.7% while office vacancy fell from 14.5% to 11.8%",
  dek: "Industrial vacancy across Orange County's 26 industrial submarkets, weighted by inventory, was 1.3% at the end of 2022 and 6.7% in 3Q 2026. Irvine Spectrum industrial vacancy went from 1.0% to 15.0%. Office vacancy across the office submarkets peaked at 14.5% in 3Q 2023 and was 11.8% in 3Q 2026, with the largest declines in Santa Ana, The City and the Stadium Area. Quarterly Kidder Mathews data since 2019 for office and industrial space, with the latest Kidder Mathews and Cushman & Wakefield reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "6.7%", label: "Industrial vacancy", detail: "Total industrial vacancy across the 26 submarkets in 3Q 2026, weighted by inventory, up from 1.3% in 4Q 2022. The high was 6.9% in 2Q 2026" },
    { value: "15.0%", label: "Irvine Spectrum industrial", detail: "Irvine Spectrum's industrial vacancy in 3Q 2026, up from 6.1% a year earlier and 1.0% in 4Q 2022" },
    { value: "11.8%", label: "Office vacancy", detail: "Total office vacancy across the office submarkets in 3Q 2026, weighted by inventory, down from 14.5% in 3Q 2023 and up from 10.6% in 4Q 2019" },
    { value: "-7.7 pts", label: "Santa Ana office", detail: "Santa Ana's office vacancy fell from 16.0% in 3Q 2025 to 8.3% in 3Q 2026, the largest drop of the office submarkets" },
  ],
  sections: [
    {
      heading: "Industrial vacancy, 2019 to 2026",
      blocks: [
        { kind: "p", text: "Kidder Mathews tracks about 238 million square feet of industrial space in Orange County in 26 submarkets grouped into the Airport Area, North County, South County and West County. Weighted by inventory, their combined total vacancy was 3.4% at the end of 2019. It fell to 1.3% in the fourth quarter of 2022, rose in each of the next nine quarters and reached 6.9% in the second quarter of 2026. It was 6.7% in the third quarter." },
        { kind: "p", text: "Twenty of 25 submarkets were above their year-earlier rates in the third quarter of 2023 and again in the second quarter of 2024. Their quarterly direct net absorption added up to negative 2.8 million square feet in 2024. Anaheim, the largest industrial submarket at 45.3 million square feet, went from 0.9% vacant at the end of 2022 to 7.2% in the third quarter of 2026, its highest rate since 2019." },
        { kind: "p", text: "Average NNN asking rents across the submarkets, weighted by inventory, rose from $0.96 a square foot a month at the end of 2019 to $1.72 in the third quarter of 2023, and were $1.48 in the third quarter of 2026." },
        { kind: "chart" },
        { kind: "quote", text: "The OC industrial vacancy rate climbed to 6.0% in Q3 2026, increasing 60 basis points (bps) quarter-over-quarter (QOQ) and 110 bps YOY, its highest level in a decade.", source: "Cushman & Wakefield, Orange County Industrial MarketBeat, Q3 2026 (a different inventory from Kidder Mathews)" },
      ],
    },
    {
      heading: "Industrial vacancy by submarket, 3Q 2026",
      blocks: [
        { kind: "p", text: "La Palma's industrial vacancy was 27.8% in the third quarter of 2026, up from 4.1% a year earlier, the highest of the 26 submarkets. Cypress was at 16.3% and Irvine Spectrum at 15.0%. Buena Park, at 0.6% at the end of 2022, peaked at 14.4% in the first quarter of 2025 and was 9.7%. Fourteen of the 26 submarkets were above their year-earlier rates." },
        {
          kind: "ranks",
          title: "Change in industrial vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Westminster", value: -4.5 },
            { place: "Irvine", value: -3.2 },
            { place: "Los Alamitos/Stanton", value: -2.3 },
          ],
          laggards: [
            { place: "La Palma", value: 23.7 },
            { place: "Irvine Spectrum", value: 8.9 },
            { place: "Dana Point/San Juan/San Clemente", value: 4.1 },
          ],
          note: "Percentage-point change in total industrial vacancy, Kidder Mathews submarkets.",
        },
        { kind: "quote", text: "Two full-building move-outs in La Palma and Buena Park drove losses, totaling more than 820,000 sf.", source: "Cushman & Wakefield, Orange County Industrial MarketBeat, Q3 2026" },
        { kind: "quote", text: "As of the end of Q3 2026, five industrial buildings totaling 534,944 sf were under construction across OC, the smallest pipeline in a decade.", source: "Cushman & Wakefield, Orange County Industrial MarketBeat, Q3 2026" },
        { kind: "quote", text: "Advanced manufacturing has become one of the market's most active areas of interest, replacing industrial outdoor storage as the sector receiving the greatest attention from owners, investors, and occupiers.", source: "Kidder Mathews, Orange County Industrial, 3Q 2026" },
      ],
    },
    {
      heading: "Office vacancy, 2019 to 2026",
      blocks: [
        { kind: "p", text: "Kidder Mathews divides the Orange County office market into 31 submarkets in five areas: the Airport Area, Central, North, South and West. Weighted by inventory, their combined total vacancy was 10.6% at the end of 2019 and 12.7% in early 2021, when 23 of 30 were above their year-earlier rates. It peaked at 14.5% in the third quarter of 2023 and was 11.8% in the third quarter of 2026." },
        { kind: "p", text: "Costa Mesa's vacancy reached 19.3% in the third quarter of 2022 and was 11.7% in the third quarter of 2026, its lowest since 2019. Irvine/Tustin Legacy, the largest submarket at 26.7 million square feet, was at 18.3% in early 2023 and 13.7% in the third quarter of 2026. Irvine Spectrum was at 11.0% and Newport Beach at 10.4%." },
        { kind: "quote", text: "The overall vacancy rate was 14.2%, up 30 basis points (bps) quarter-over-quarter (QOQ) but down 280 bps YOY and well below the Q1 2024 peak of 17.8%.", source: "Cushman & Wakefield, Orange County Office MarketBeat, Q3 2026 (a different inventory from Kidder Mathews)" },
      ],
    },
    {
      heading: "Office vacancy by submarket and asking rents, 3Q 2026",
      blocks: [
        { kind: "p", text: "Santa Ana's office vacancy fell from 16.0% to 8.3% in the year to the third quarter of 2026. The City fell 5.8 points to 20.1% and the Stadium Area 4.6 points to 13.0%. Cypress rose 11.6 points to 22.8%, the highest of the office submarkets. South Santa Ana was at 21.1%. Twelve of 30 submarkets were above their year-earlier rates." },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Santa Ana", value: -7.7 },
            { place: "The City", value: -5.8 },
            { place: "Stadium Area", value: -4.6 },
            { place: "Irvine/Tustin Legacy", value: -3.8 },
          ],
          laggards: [
            { place: "Cypress", value: 11.6 },
            { place: "Civic Center Area", value: 2.9 },
            { place: "Huntington Beach", value: 2.2 },
          ],
          note: "Percentage-point change in total office vacancy, Kidder Mathews submarkets. Laguna Niguel/Laguna Beach is left out: its 3Q 2026 vacancy rate (54.0%) is far above its availability rate (4.7%) in the same table.",
        },
        { kind: "p", text: "Full-service office asking rents across the submarkets, weighted by inventory, rose 9.4% from the end of 2019 to the third quarter of 2026, to $2.94 a square foot a month. Costa Mesa's rose 24.6% to $3.49 and Newport Beach's 15.3% to $3.91, the highest in the county. Irvine Spectrum's fell 5.3% to $3.06." },
        { kind: "quote", text: "Activity was headlined by Broadcom's $325M acquisition of the 660,900-sf campus at 15101-15191 Alton Parkway in Irvine Spectrum, which accounted for 55% of quarterly volume.", source: "Cushman & Wakefield, Orange County Office MarketBeat, Q3 2026" },
        { kind: "quote", text: "Large-block demand strengthened, with three commitments exceeding 100,000 sf: Envista (117,702 sf) at Lakeview Business Center in Irvine Spectrum, the Regional Center of Orange County (108,153 sf) in Cypress and Anduril (102,417 sf) in Newport Beach.", source: "Cushman & Wakefield, Orange County Office MarketBeat, Q3 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Total industrial vacancy across Orange County's industrial submarkets, weighted by inventory (line), and the number of those submarkets above their year-earlier rate (bars). Kidder Mathews quarterly reports, 1Q 2019 to 3Q 2026; the bars start in 2020.",
  lineLabel: "Industrial vacancy, inventory-weighted",
  barLabel: "Submarkets rising",
  unit: "%",
  sources: [
    { label: "Kidder Mathews, Orange County Office market reports", detail: "31 quarterly reports, 1Q 2019 to 3Q 2026: inventory, total vacancy, quarterly direct net absorption and full-service asking rent per square foot per month for 31 submarkets. Rows whose vacancy rate is far above the availability rate in the same table are left out: Laguna Niguel/Laguna Beach in 3Q 2026 and Los Alamitos/Stanton from 1Q 2019 to 1Q 2020. Santa Ana's 4Q 2020 inventory figure is left out" },
    { label: "Kidder Mathews, Orange County Industrial market reports", detail: "31 quarterly reports, 1Q 2019 to 3Q 2026, 26 submarkets, NNN asking rent; RSM/CDC/Ladera Ranch is reported from 4Q 2024. The 1Q 2019 report has no quarterly absorption column. La Palma's 3Q 2020 row is left out for the same reason as above" },
    { label: "Cushman & Wakefield, Orange County Office and Industrial MarketBeats, Q3 2026", detail: "Quoted only. Cushman & Wakefield measures a different inventory (87.8 million square feet of office space), so its rates differ from Kidder Mathews'" },
    { label: "Calculations", detail: "County-level rates and rents are averages of the submarket figures weighted by inventory, computed for this story. Kidder Mathews' own Orange County totals include the Laguna Niguel/Laguna Beach 3Q 2026 office figure and office space not assigned to a listed submarket. No under-construction figures are reported by submarket." },
  ],
};
