import { ENTRIES } from "./gallery";

// Long-form landing pages for gallery stories. Every figure here was
// computed from the story's own files (the Freddie Mac HPI metro CSV) or is
// quoted from its reports; the source is named next to each one.

export type Highlight = { value: string; label: string; detail: string };
export type Rank = { place: string; value: number };
export type Block =
  | { kind: "p"; text: string }
  | { kind: "quote"; text: string; source: string }
  | { kind: "chart" }
  | { kind: "ranks"; title: string; leaders: Rank[]; laggards: Rank[]; note: string };
export type Section = { heading: string; blocks: Block[] };

export type Story = {
  id: string; // matches the sample id
  kicker: string;
  headline: string;
  dek: string;
  dataThrough: string;
  readMinutes: number;
  highlights: Highlight[];
  sections: Section[];
  // Median year-over-year change across all metros, one per quarter, with
  // the count of metros below zero.
  series: { label: string; median: number; falling: number }[];
  seriesNote: string;
  // Legend and annotation wording; defaults suit the housing story.
  lineLabel?: string; // "Median year-over-year change"
  barLabel?: string; // "Metros falling"
  unit?: string; // suffix for line values, default "%"
  explore: string[];
  sources: { label: string; detail: string }[];
};

const HOUSING_SERIES: Story["series"] = [
  ["2019-03", 4.5, 3], ["2019-06", 4.2, 3], ["2019-09", 4.3, 2], ["2019-12", 4.8, 1],
  ["2020-03", 5.5, 1], ["2020-06", 5.5, 2], ["2020-09", 9.3, 1], ["2020-12", 11.6, 0],
  ["2021-03", 13.9, 0], ["2021-06", 18.9, 0], ["2021-09", 17.7, 0], ["2021-12", 17.6, 0],
  ["2022-03", 18.1, 0], ["2022-06", 14.4, 0], ["2022-09", 10.1, 0], ["2022-12", 7.0, 19],
  ["2023-03", 4.2, 46], ["2023-06", 2.6, 50], ["2023-09", 5.5, 7], ["2023-12", 6.3, 3],
  ["2024-03", 6.4, 3], ["2024-06", 4.7, 3], ["2024-09", 3.6, 12], ["2024-12", 3.9, 12],
  ["2025-03", 2.9, 22], ["2025-06", 2.0, 42], ["2025-09", 1.3, 61], ["2025-12", 0.8, 73],
  ["2026-03", 1.3, 66], ["2026-06", 1.6, 45], ["2026-09", 1.9, 34],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const STORIES: Story[] = [
  {
    id: "housing-markets",
    kicker: "Housing · 185 metros · 2019 to 2026",
    headline: "The housing boom moved north",
    dek: "The Sun Belt metros that led the pandemic surge became the laggards. Upstate New York, the industrial Midwest and northern New England, where far less was built, now lead. Seven years of Freddie Mac prices for 185 metros, read with four Freddie Mac and FHFA reports.",
    dataThrough: "September 2026",
    readMinutes: 6,
    highlights: [
      { value: "18.9%", label: "Peak median gain", detail: "Median year-over-year price change across 185 metros, June 2021" },
      { value: "73", label: "Metros falling", detail: "Metros with lower prices than a year earlier in December 2025, the most in the series" },
      { value: "4.0% vs 0.7%", label: "Northeast vs West", detail: "Median year-over-year change by region, September 2026" },
      { value: "+65%", label: "Since 2019", detail: "Median metro price gain from March 2019 to September 2026" },
    ],
    sections: [
      {
        heading: "Every metro rose at once",
        blocks: [
          { kind: "p", text: "In March 2020 the typical metro in the Freddie Mac House Price Index was up 5.5% on the year, close to its pre-pandemic pace. Fifteen months later the median was 18.9%. From December 2020 through September 2022, not one of the 185 metros in the set posted a year-over-year decline." },
          { kind: "p", text: "The surge was steepest in Florida, Idaho and Texas. Naples, Florida peaked at 40.9% in March 2022, the highest reading in the data. Cape Coral reached 39.9% in the same quarter, Boise 39.8% in June 2021, and Austin 33.1% in September 2021." },
          { kind: "chart" },
        ],
      },
      {
        heading: "The turn came fastest where the run was steepest",
        blocks: [
          { kind: "p", text: "When mortgage rates rose in 2022, the metros that had climbed fastest fell first. In December 2022, 19 metros were below their year-earlier prices; by June 2023 there were 50. Austin went from +33.1% to -9.95% in seven quarters, the lowest reading in the set. Boise fell to -8.4%, Seattle to -5.4% and Phoenix to -5.2%." },
          { kind: "p", text: "The reports explain why the Sun Belt kept struggling after the national market steadied: it had built far more. Freddie Mac's multifamily outlooks track a new supply ratio, new units as a share of existing inventory, and the gap between regions was wide." },
          { kind: "quote", text: "Colorado Springs, Austin, Raleigh/Durham, Nashville and Charlotte with supply ratios of 6.5% to 8.8%.", source: "Freddie Mac Multifamily Outlook 2025" },
          { kind: "quote", text: "Austin, Texas, which has been a high supply market for years, has seen the steepest rent decline at -5.9% for the year ending in October 2023.", source: "Freddie Mac Multifamily Outlook 2024" },
          { kind: "p", text: "Supply was thin at the other end of the country. The 2024 outlook put the Midwest and Northeast at 1.5% and 1.3% of inventory, and named Tulsa, Rochester, Long Island, Syracuse and New Orleans as markets with a new supply ratio of 0.4% or less. It also reported rent growth of 4.7% to 5.8% in Rochester, Buffalo and Syracuse." },
        ],
      },
      {
        heading: "2025: the second slowdown, and the rotation",
        blocks: [
          { kind: "p", text: "A brief recovery in late 2023 faded through 2025. The national median slid to 0.8% in December 2025, when 73 of the 185 metros were down on the year, more than at the 2023 trough. Every one of them was in the South or the West: California and Florida had 16 each, Texas 9, Arizona and Colorado 5 each. Not a single Midwest or Northeast metro was down." },
          { kind: "p", text: "By September 2026 the map had flipped. The median Northeast metro was up 4.0% and the median Midwest metro 3.6%; the South was at 1.4% and the West at 0.7%, with 19 of its 55 metros still falling." },
          {
            kind: "ranks",
            title: "Year-over-year price change, September 2026",
            leaders: [
              { place: "Rockford, IL", value: 9.92 },
              { place: "Anchorage, AK", value: 9.21 },
              { place: "Syracuse, NY", value: 8.47 },
              { place: "Daphne, AL", value: 7.68 },
              { place: "Portland, ME", value: 7.51 },
            ],
            laggards: [
              { place: "Corpus Christi, TX", value: -3.0 },
              { place: "Seattle, WA", value: -2.91 },
              { place: "Las Vegas, NV", value: -2.51 },
              { place: "St. George, UT", value: -2.29 },
              { place: "Cape Coral, FL", value: -2.28 },
            ],
            note: "Freddie Mac House Price Index, 185 metros, seasonally adjusted.",
          },
          { kind: "p", text: "FHFA's own index, built on different data, tells the same story. Its 2026 second-quarter report ranks Alaska first among states at 8.3% and Illinois fourth at 5.6%." },
          { kind: "quote", text: "The East North Central division recorded the strongest appreciation, posting a 4.5 percent increase. The Pacific division recorded the slowest appreciation slightly above 0.0 percent.", source: "FHFA House Price Index Report, 2026 Q2" },
        ],
      },
      {
        heading: "The long view",
        blocks: [
          { kind: "p", text: "Over the full span, March 2019 to September 2026, the median metro gained 65%. The biggest gains belong to places few would have picked in 2019: Lewiston, Maine (+106%), Knoxville (+103%), Syracuse (+102%), Rockford (+101%) and Portland, Maine (+100%). The smallest went to San Francisco (+25%), New Orleans (+24%) and Midland, Texas (+23%)." },
          { kind: "p", text: "Syracuse ties the threads together. Freddie Mac's 2024 outlook listed it among the markets with the least new supply; by 2026 it was third in the country for price growth. The data cannot prove the link, but it is the pattern the reports describe: where little was built, prices held, and where a lot was built, they gave back." },
        ],
      },
    ],
    series: HOUSING_SERIES,
    seriesNote: "Median year-over-year change across 185 metros (line) and the number of metros below their year-earlier price (bars). Freddie Mac House Price Index, quarterly.",
    explore: [
      "Move the timeline window to 2022 and watch the Sun Belt turn",
      "Ask which metros fell the most in any window, and what they have in common",
      "Switch on mortgage rates or building permits as outside context",
      "Zoom to one region and get a briefing for just those metros",
    ],
    sources: [
      { label: "Freddie Mac House Price Index", detail: "185 metros, quarterly, March 2019 to September 2026" },
      { label: "Freddie Mac Multifamily Outlook 2024", detail: "Supply ratios, rent growth and occupancy by market" },
      { label: "Freddie Mac Multifamily Midyear Outlook 2024", detail: "Regional rent and supply update" },
      { label: "Freddie Mac Multifamily Outlook 2025", detail: "Supply pipeline and market forecasts" },
      { label: "FHFA House Price Index Report, 2026 Q2", detail: "State and division house price changes" },
    ],
  },
];

STORIES.push(...ENTRIES.map((e) => e.story));

export function storyById(id: string) {
  return STORIES.find((s) => s.id === id) ?? null;
}
