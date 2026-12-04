import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from census_us_imports_by_country.csv
// (Census Bureau monthly imports by partner, not seasonally adjusted) or is
// quoted from the Census FT-900 release and the CRS tariff tracker.

export const sample: Sample = {
  id: "tariffs-imports",
  title: "Tariffs and U.S. Imports",
  tagline: "Census trade data + Census and CRS reports",
  blurb: "Monthly U.S. goods imports from the 60 largest trading partners, January 2022 to September 2026, from the Census Bureau, read together with the September 2026 trade release and the Congressional Research Service tracker of 2025 tariff actions. Select any window and Telligis shows which partners gained or lost ground, and what the tariff record says about why.",
  files: ["census_us_imports_by_country.csv", "census_ft900_september_2026_release.pdf", "crs_presidential_2025_tariff_actions.pdf"],
  sources: [
    { label: "Census Bureau U.S. imports by partner country, 60 partners, monthly 2022 to 2026", kind: "table" },
    { label: "Census Bureau and BEA, U.S. International Trade in Goods and Services, September 2026", kind: "pdf" },
    { label: "CRS, Presidential 2025 Tariff Actions: Timeline and Status", kind: "pdf" },
  ],
  questions: [
    "Which partners gained the most import share after April 2025?",
    "When did imports from China bottom out, and what changed afterward?",
    "Did Southeast Asia replace China, or did Mexico?",
    "Show the partners whose imports spiked ahead of the tariffs and then fell back",
  ],
  accent: "#10c45c",
  theme: "arctic",
  topic: "Trade",
  cover: "/samples/tariffs-imports/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2024-01", 14.11, 33], ["2024-02", 13.17, 28], ["2024-03", 11.56, 32], ["2024-04", 11.68, 16],
  ["2024-05", 12.76, 25], ["2024-06", 12.86, 23], ["2024-07", 14.2, 14], ["2024-08", 14.44, 22],
  ["2024-09", 15.11, 14], ["2024-10", 14.55, 16], ["2024-11", 13.9, 16], ["2024-12", 13.26, 9],
  ["2025-01", 13.14, 14], ["2025-02", 11.0, 19], ["2025-03", 8.62, 9], ["2025-04", 9.19, 24],
  ["2025-05", 7.41, 29], ["2025-06", 7.12, 27], ["2025-07", 9.03, 30], ["2025-08", 9.66, 36],
  ["2025-09", 8.5, 36], ["2025-10", 8.74, 39], ["2025-11", 7.91, 37], ["2025-12", 7.49, 27],
  ["2026-01", 8.08, 38], ["2026-02", 7.48, 33], ["2026-03", 6.9, 39], ["2026-04", 6.59, 33],
  ["2026-05", 7.54, 22], ["2026-06", 7.92, 17], ["2026-07", 8.13, 24], ["2026-08", 8.07, 8],
  ["2026-09", 8.9, 15],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "tariffs-imports",
  kicker: "Trade · 60 partners · 2022 to 2026",
  headline: "Imports left China for Taiwan, Vietnam and Mexico",
  dek: "The 2025 tariffs cut U.S. imports from China by a third. The goods kept coming, from Taiwan, Vietnam, Thailand and Mexico. Nearly five years of Census Bureau monthly imports from the 60 largest partners, read with the September 2026 trade release and the CRS tariff tracker.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "-33%", label: "China, January to September", detail: "U.S. imports from China in the first nine months of 2026: $215.0 billion, against $322.4 billion in the same months of 2024" },
    { value: "6.6%", label: "China's low point", detail: "China's share of all U.S. goods imports in April 2026, the lowest in the series. It was 19.3% in January 2022" },
    { value: "+150%", label: "Taiwan", detail: "Imports from Taiwan, January to September 2026 versus 2024. Taiwan outsold China for six straight months, December 2025 to May 2026" },
    { value: "$62.2B", label: "Mexico, September 2026", detail: "The largest monthly total for any partner in the set, up 39.6% on the year" },
  ],
  sections: [
    {
      heading: "Buyers ran ahead of the tariffs",
      blocks: [
        { kind: "p", text: "Imports from the 60 largest partners reached $334.2 billion in March 2025, up 32.1% from March 2024 and the biggest month in the set until September 2026. The surge was concentrated. Imports from Ireland were $31.1 billion that March, against $8.0 billion a year earlier. Imports from Switzerland hit $23.8 billion in January 2025, 466% above January 2024." },
        { kind: "p", text: "The tariffs those shipments were racing arrived in April. The CRS tracker records the escalation with China in two days:" },
        { kind: "quote", text: "Apr. 8-9: President increases the rate on goods from China from 34% to 84% and then from 84% to 125%, effective April 10.", source: "CRS, Presidential 2025 Tariff Actions: Timeline and Status" },
        { kind: "p", text: "The early spikes did not last. Imports from Ireland in the first nine months of 2026 were $44.0 billion, down 63.4% from the same months of 2025; Switzerland fell 59.5% to $38.1 billion." },
        { kind: "chart" },
      ],
    },
    {
      heading: "China's share fell by more than half",
      blocks: [
        { kind: "p", text: "Imports from China fell 41.7% year over year in May 2025 and 44.7% in June, when they totaled $18.9 billion, the smallest month in the series. For the full year 2025 they were $308.7 billion, down 29.9% from $440.3 billion in 2024." },
        { kind: "p", text: "The May truce cut the headline rate, but it did not restore China's place." },
        { kind: "quote", text: "Under the agreement, the United States and China reduced the tariffs imposed in April 2025 from 125% to 10% on each other’s goods (other U.S.-China tariffs remain in place).", source: "CRS, Presidential 2025 Tariff Actions: Timeline and Status" },
        { kind: "p", text: "China's share of all U.S. goods imports kept sliding through the truce, from 15.1% in September 2024 to 6.6% in April 2026. The slowdown spread: in October 2025 and again in March 2026, 39 of the 60 partners sold less to the United States than a year earlier." },
      ],
    },
    {
      heading: "Where the goods came from instead",
      blocks: [
        { kind: "p", text: "Taiwan gained the most. Imports from Taiwan rose from $116.3 billion in 2024 to $201.4 billion in 2025, up 73.2%, and reached $215.3 billion in the first nine months of 2026, more than the $215.0 billion from China. Taiwan outsold China every month from December 2025 through May 2026. The tariff record shows one reason electronics kept moving:" },
        { kind: "quote", text: "Apr. 11: President excludes certain semiconductors and consumer electronics from the tariffs.", source: "CRS, Presidential 2025 Tariff Actions: Timeline and Status" },
        { kind: "p", text: "Southeast Asia took much of the rest. Comparing January to September 2026 with the same months of 2024, imports from Vietnam rose 105.6% to $204.8 billion, Thailand 131.1% and Malaysia 73.3%. Mexico added $104.8 billion, a 27.8% gain, behind only Taiwan ($129.1 billion) and Vietnam ($105.2 billion) in dollar terms. Goods that qualify under the North American trade agreement were carved out of the fentanyl-related tariffs." },
        { kind: "quote", text: "Exception: imports that claim and qualify for duty-free preference under the U.S.-Mexico-Canada Agreement (USMCA).", source: "CRS, Presidential 2025 Tariff Actions: Timeline and Status" },
        {
          kind: "ranks",
          title: "Change in imports, January to September 2026 versus the same months of 2024",
          leaders: [
            { place: "Venezuela", value: 170.7 },
            { place: "Taiwan", value: 149.8 },
            { place: "Thailand", value: 131.1 },
            { place: "Vietnam", value: 105.6 },
            { place: "Philippines", value: 97.7 },
          ],
          laggards: [
            { place: "Iraq", value: -56.9 },
            { place: "Slovenia", value: -53.9 },
            { place: "Nigeria", value: -42.6 },
            { place: "Ireland", value: -41.3 },
            { place: "China", value: -33.3 },
          ],
          note: "Census Bureau imports by partner, 60 largest partners by 2024 value, not seasonally adjusted.",
        },
      ],
    },
    {
      heading: "China came back, to a smaller place",
      blocks: [
        { kind: "p", text: "From May 2026 imports from China rose again on a year earlier, against a weak 2025 base. In September 2026 they were $31.5 billion, up 33.9% on the year, but still 8.9% of all imports, against 15.1% two years before." },
        { kind: "p", text: "The partners that gained kept their gains. In September 2026 Mexico supplied 17.6% of U.S. imports, up from 15.4% in September 2024, and Vietnam 8.1%, its highest share in the series, ahead of Taiwan at 8.0%. Imports from Vietnam that month were up 61.3% on the year and imports from Taiwan 89.2%. Total imports from the 60 partners reached $347.0 billion, the largest month in the set. In August only 8 of the 60 partners had sold less than a year earlier." },
        { kind: "quote", text: "The deficit with Taiwan increased $3.6 billion to $21.9 billion in September. Exports increased $0.6 billion to $5.3 billion and imports increased $4.2 billion to $27.3 billion.", source: "Census Bureau and BEA, U.S. International Trade in Goods and Services, September 2026" },
        { kind: "quote", text: "Oct 26: Administration releases joint statements with Malaysia, Cambodia, Thailand, and Vietnam on trade and tariff issues.", source: "CRS, Presidential 2025 Tariff Actions: Timeline and Status" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "China's share of all U.S. goods imports (line) and the number of the 60 largest partners whose imports were below the same month a year earlier (bars). Census Bureau imports by partner country, monthly, not seasonally adjusted.",
  lineLabel: "China's share of U.S. imports",
  barLabel: "Partners falling",
  unit: "%",
  explore: [
    "Move the timeline window to April through June 2025 and watch China shrink",
    "Ask which partners gained the most share in any window, and from whom",
    "Zoom to Southeast Asia and get a briefing for just those partners",
    "Compare the months before and after the May 2025 U.S.-China truce",
  ],
  sources: [
    { label: "Census Bureau, U.S. imports by partner country", detail: "60 largest partners by 2024 value, monthly, January 2022 to September 2026" },
    { label: "Census Bureau and BEA, FT-900, September 2026", detail: "Release text: balances, imports by product and by partner" },
    { label: "CRS, Presidential 2025 Tariff Actions: Timeline and Status", detail: "Report R48549, updated January 12, 2026: tariff actions, truces and partner agreements" },
  ],
};
