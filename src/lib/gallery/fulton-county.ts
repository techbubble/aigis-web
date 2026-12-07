import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from fulton_county_commercial_submarkets.csv
// (overall vacancy, asking rent, quarterly net absorption, space under
// construction and inventory for 6 office and 4 industrial submarkets in
// Fulton County, transcribed from the submarket tables of Cushman &
// Wakefield's quarterly Atlanta office and industrial MarketBeat reports,
// 1Q 2019 to 3Q 2026), or is quoted from Cushman & Wakefield's Q3 2026
// Atlanta office and industrial MarketBeats or its Q2 2026 industrial
// MarketBeat. Office reports for 3Q 2019, 2Q 2021, 4Q 2022 to 2Q 2023 and
// 3Q to 4Q 2024, and industrial reports for 3Q 2019, 2Q 2020, 2Q 2023 and
// 1Q to 3Q 2024, were not available. The 1Q and 2Q 2019 reports give
// year-to-date rather than quarterly net absorption; the 2Q 2019 figure and
// Downtown's 2Q 2022 figure (a repeat of 1Q 2022) are left blank, as are
// industrial net absorption for 3Q and 4Q 2023, when the tables gave only
// year-to-date totals. Area-level rates are inventory-weighted averages of
// the submarket rates, computed for this story.

export const sample: Sample = {
  id: "fulton-county",
  title: "Fulton County Commercial Real Estate",
  tagline: "Cushman & Wakefield submarket vacancy with Cushman & Wakefield MarketBeat reports",
  blurb: "Quarterly office and industrial vacancy, asking rents, net absorption and construction for 10 Fulton County submarkets, including Downtown, Midtown and Buckhead Atlanta, the Georgia 400 Corridor and Fulton Industrial, from 2019 to the third quarter of 2026. Includes Cushman & Wakefield's Q3 2026 Atlanta office and industrial MarketBeats and its Q2 2026 industrial MarketBeat.",
  files: [
    "fulton_county_commercial_submarkets.csv",
    "cushman_wakefield_atlanta_office_q3_2026.pdf",
    "cushman_wakefield_atlanta_industrial_q3_2026.pdf",
    "cushman_wakefield_atlanta_industrial_q2_2026.pdf",
  ],
  sources: [
    { label: "Office and industrial vacancy by submarket, Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Cushman & Wakefield Atlanta Office MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Atlanta Industrial MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Atlanta Industrial MarketBeat, Q2 2026", kind: "pdf" },
  ],
  accent: "#1769ff",
  theme: "midnight",
  topic: "Sun Belt",
  cover: "/samples/fulton-county/cover.jpg",
};

// Office vacancy across the six Fulton County office submarkets, weighted by
// inventory, and the number of those submarkets with positive net absorption
// in the quarter. Quarters without a report, and 2Q 2019, which has no
// quarterly absorption, are left out.
const SERIES: Story["series"] = [
  ["2019-01", 14.9, 5], ["2019-10", 17.9, 6], ["2020-01", 18.2, 3], ["2020-04", 18.9, 1],
  ["2020-07", 19.3, 1], ["2020-10", 21.0, 0], ["2021-01", 23.3, 0], ["2021-07", 24.2, 4],
  ["2021-10", 24.5, 5], ["2022-01", 24.5, 2], ["2022-04", 23.3, 2], ["2022-07", 24.1, 5],
  ["2023-07", 25.5, 2], ["2023-10", 25.9, 5], ["2024-01", 27.3, 2], ["2024-04", 28.0, 4],
  ["2025-01", 28.8, 2], ["2025-04", 28.3, 5], ["2025-07", 28.5, 1], ["2025-10", 28.6, 4],
  ["2026-01", 28.7, 2], ["2026-04", 28.5, 5], ["2026-07", 28.7, 4],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "fulton-county",
  kicker: "Sun Belt · Fulton County · 6 office and 4 industrial submarkets · 2019 to 2026",
  headline: "Downtown Atlanta office vacancy reached 34.3% as Fulton County's six office submarkets went from 14.9% to 28.7% vacant",
  dek: "Office vacancy across Downtown, Midtown, Buckhead, Central Perimeter, the Georgia 400 Corridor and Airport/South Atlanta was 14.9% in early 2019 and 28.7% in the third quarter of 2026. Downtown reached 34.3%, its highest in the series. Midtown added 7.1 million square feet of office space and its asking rent rose 34.7%. Fulton's four industrial submarkets were 2.5% vacant in early 2022 and 8.6% in the third quarter of 2026, led by Airport/South Atlanta at 11.4%. Data are quarterly Cushman & Wakefield submarket figures since 2019 and its Q2 and Q3 2026 Atlanta reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "34.3%", label: "Downtown office", detail: "Office vacancy in Downtown Atlanta in 3Q 2026, the highest reading in the series, up from 17.4% in 1Q 2019 and 2.7 points in a year" },
    { value: "$47.07", label: "Midtown asking rent", detail: "Midtown's average full-service office asking rent per square foot per year in 3Q 2026, up 34.7% from $34.95 in 1Q 2019, while its inventory grew 37.0% to 26.1 million square feet" },
    { value: "11.4%", label: "Airport/South Atlanta", detail: "Industrial vacancy in Airport/South Atlanta in 3Q 2026, up from 2.3% in 3Q 2022; the submarket's net absorption from 1Q 2025 to 3Q 2026 was negative 1.48 million square feet" },
    { value: "+103%", label: "Fulton Industrial rent", detail: "Warehouse and distribution asking rent in I-20 West/Fulton Industrial rose from $3.81 to $7.74 a square foot a year, net, from 1Q 2019 to 3Q 2026, as inventory grew by 17.5 million square feet" },
  ],
  sections: [
    {
      heading: "Fulton County office vacancy, 2019 to 2026",
      blocks: [
        { kind: "p", text: "Six of Cushman & Wakefield's nine Atlanta office submarkets lie wholly or partly in Fulton County: Downtown, Midtown and Buckhead, which make up the Atlanta CBD, plus Central Perimeter, the Georgia 400 Corridor and Airport/South Atlanta. Their combined inventory grew from 95.5 million square feet in the first quarter of 2019 to 109.5 million in the third quarter of 2026. Weighted by inventory, their vacancy rose from 14.9% to 28.7%, and vacant space from 14.2 million to 31.4 million square feet." },
        { kind: "p", text: "The six submarkets had a combined net absorption of negative 4.52 million square feet from the second quarter of 2020 to the first quarter of 2021, and none of the six absorbed space in the last two of those quarters. Buckhead alone gave back 1.10 million square feet in the first quarter of 2021. Combined vacancy was 25.5% in the third quarter of 2023 and peaked at 28.8% in the first quarter of 2025. In the seven quarters from 2025 to the third quarter of 2026, the six absorbed a net 1.26 million square feet and vacancy was between 28.3% and 28.8% in each quarter." },
        { kind: "chart" },
        { kind: "quote", text: "Following the Q3 completion of 1072 West Peachtree in Midtown, Atlanta had no office space under construction for the first time in recent history.", source: "Cushman & Wakefield, Atlanta Office MarketBeat, Q3 2026" },
        { kind: "p", text: "Space under construction in the six submarkets peaked at 5.54 million square feet in the fourth quarter of 2020, 4.48 million of it in Midtown. In the third quarter of 2026 it was zero in all six, the first such quarter in the series." },
      ],
    },
    {
      heading: "Downtown, Midtown and Buckhead",
      blocks: [
        { kind: "p", text: "Downtown vacancy was 17.4% in the first quarter of 2019, 25.1% at the end of 2021, 32.8% at the end of 2025 and 34.3% in the third quarter of 2026. Downtown lost a net 800,729 square feet in the first quarter of 2024 and 312,939 square feet from 2025 to the third quarter of 2026. Its full-service asking rent rose 18.4%, to $31.63 a square foot a year." },
        { kind: "p", text: "Midtown had the lowest office vacancy of the six in early 2019, 11.2%. Its inventory grew from 19.1 million to 26.1 million square feet, and its vacancy reached 33.7% in the first quarter of 2025 before easing to 32.3%. Midtown absorbed a net 520,477 square feet from 2025 to the third quarter of 2026, including 197,284 square feet in the third quarter, the most of the six. Its asking rent of $47.07 is the highest of the six. Buckhead went from 13.9% to 28.9% vacant, and its asking rent rose 14.8% to $40.35." },
        { kind: "quote", text: "The quarter’s three largest transactions were all Midtown renewals: Alston & Bird’s 300,000-sf renewal at One Atlantic Center, BakerHostetler’s 95,311-sf renewal and expansion at The Proscenium, and Learfield College’s 42,713-sf renewal at 12th & Midtown.", source: "Cushman & Wakefield, Atlanta Office MarketBeat, Q3 2026" },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Central Perimeter", value: -0.8 },
            { place: "Midtown", value: -0.2 },
            { place: "Georgia 400 Corridor", value: -0.1 },
          ],
          laggards: [
            { place: "Downtown", value: 2.7 },
            { place: "Airport/South Atlanta", value: 0.3 },
            { place: "Buckhead", value: 0.2 },
          ],
          note: "Percentage-point change in overall office vacancy, Cushman & Wakefield submarkets. Central Perimeter extends into DeKalb County and the Georgia 400 Corridor into Forsyth County.",
        },
        { kind: "p", text: "Outside the CBD, Central Perimeter vacancy rose from 16.7% in 2019 to a peak of 30.4% in the second quarter of 2024 and was 27.9% in the third quarter of 2026. The Georgia 400 Corridor, which includes Alpharetta, went from 14.5% to 23.7%. Airport/South Atlanta, the smallest at 4.7 million square feet, had the lowest vacancy of the six, 12.9%, down from 19.6% in early 2019." },
      ],
    },
    {
      heading: "Fulton County industrial vacancy",
      blocks: [
        { kind: "p", text: "Four Cushman & Wakefield industrial submarkets cover most of Fulton County's warehouse space: Airport/South Atlanta, I-20 West/Fulton Industrial, Chattahoochee/CBD and the Georgia 400 Corridor. Their combined inventory was 232.9 million square feet in the third quarter of 2026. Weighted by inventory, their vacancy was 4.7% at the end of 2019, fell to 2.5% in the first quarter of 2022 and rose to 8.7% in the second quarter of 2026. It was 8.6% in the third quarter of 2026." },
        { kind: "p", text: "In 2021 and 2022 the four absorbed a net 15.0 million square feet, all but 1.2 million of it in Airport/South Atlanta (7.42 million) and I-20 West/Fulton Industrial (6.39 million). From the first quarter of 2025 to the third quarter of 2026 their combined net absorption was negative 1.24 million square feet." },
        { kind: "p", text: "Airport/South Atlanta vacancy was 2.3% in the third quarter of 2022 and 11.6% in the second quarter of 2026, the highest in the series; it was 11.4% in the third quarter. The submarket lost a net 1.19 million square feet in the fourth quarter of 2025. Its warehouse and distribution asking rent rose from $4.70 in early 2019 to $7.26 a square foot a year, net. In the third quarter of 2026, Nike leased 1,039,570 square feet at Majestic Airport Center IV, the largest of Cushman & Wakefield's key industrial lease transactions for the metro that quarter." },
        { kind: "quote", text: "Several speculative deliveries and tenant moveouts contributed to the modest uptick, led by Airport/South Atlanta, where vacancy rose 60 bps.", source: "Cushman & Wakefield, Atlanta Industrial MarketBeat, Q2 2026 (direct vacancy, which excludes sublease space)" },
      ],
    },
    {
      heading: "Fulton Industrial, Chattahoochee and Georgia 400",
      blocks: [
        { kind: "p", text: "I-20 West/Fulton Industrial, which runs along Fulton Industrial Boulevard and extends west of the county along I-20, grew from 88.7 million to 106.2 million square feet. Its vacancy fell to 1.9% in the first quarter of 2022, when 6.54 million square feet was under construction, and has been between 7.0% and 8.2% in every report since the third quarter of 2023. Its warehouse asking rent more than doubled, from $3.81 to $7.74." },
        { kind: "quote", text: "Stitch Fix accounted for a significant share, recommitting to 925,800 sf in I-20 West, the leading submarket for renewals.", source: "Cushman & Wakefield, Atlanta Industrial MarketBeat, Q3 2026" },
        { kind: "p", text: "Chattahoochee/CBD, which covers industrial areas in and around central Atlanta, is the only one of the four that shrank: its inventory fell from 30.4 million to 22.8 million square feet, most of the drop after 2024. Its vacancy was between 2.5% and 3.6% in every report from the third quarter of 2020 to the first quarter of 2026, then 4.3% and 4.4% in the second and third quarters of 2026. Its warehouse asking rent rose 74.3%, to $11.17. Prologis Intown Station, a 351,230-square-foot speculative building at 1400 Murphy Avenue, was under construction in mid-2026." },
        { kind: "p", text: "Georgia 400 Corridor industrial vacancy was 2.5% in the second quarter of 2022 and 6.5% in the third quarter of 2026. Its 949,039 square feet under construction is the most of the four Fulton submarkets after I-20 West/Fulton Industrial, and its warehouse asking rent rose from $8.35 at the end of 2019 to $11.57." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Overall office vacancy across six Fulton County submarkets, weighted by inventory (line), and the number of those submarkets with positive net absorption in the quarter (bars; five in 2Q 2022, when Downtown's figure is left blank). Cushman & Wakefield quarterly reports, 1Q 2019 to 3Q 2026; quarters without an available report and 2Q 2019 are left out. Central Perimeter extends into DeKalb County and the Georgia 400 Corridor into Forsyth County.",
  lineLabel: "Office vacancy, inventory-weighted",
  barLabel: "Submarkets absorbing space",
  unit: "%",
  sources: [
    { label: "Cushman & Wakefield, Atlanta Office MarketBeat reports", detail: "24 quarterly reports, 1Q 2019 to 3Q 2026, excluding 3Q 2019, 2Q 2021, 4Q 2022 to 2Q 2023 and 3Q to 4Q 2024, which were not available: overall vacancy, full-service asking rent per square foot per year (all classes), quarterly net absorption, space under construction and inventory for Downtown, Midtown, Buckhead, Central Perimeter, Georgia 400 Corridor and Airport/South Atlanta. Northwest Atlanta, Northeast Atlanta, Northlake/Decatur and other submarkets that lie mostly outside Fulton County are left out" },
    { label: "Cushman & Wakefield, Atlanta Industrial MarketBeat reports", detail: "25 quarterly reports, 1Q 2019 to 3Q 2026, excluding 3Q 2019, 2Q 2020, 2Q 2023 and 1Q to 3Q 2024, which were not available. Fields: overall vacancy, weighted net asking rent for warehouse/distribution space per square foot per year, quarterly net absorption, space under construction and inventory for Airport/South Atlanta, I-20 West/Fulton Industrial, Chattahoochee/CBD (Chattahoochee/CBD Area from 2026) and Georgia 400 Corridor. Airport/South Atlanta extends into Clayton County, I-20 West/Fulton Industrial into Douglas County and counties farther west, and the Georgia 400 Corridor into Forsyth County" },
    { label: "Cushman & Wakefield, Atlanta MarketBeats, Q2 and Q3 2026", detail: "Quoted for market commentary and key lease and sale transactions. Their market-wide figures cover all of metro Atlanta" },
    { label: "Calculations", detail: "County-level rates are averages of the submarket rates weighted by inventory. Year-over-year comparisons skip quarters in which Cushman & Wakefield revised a submarket's inventory by more than 8% down or 15% up. Net absorption totals cover the quarters for which quarterly figures were published." },
  ],
};
