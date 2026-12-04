import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from zillow_rents_home_values_metros.csv
// (Zillow ZORI and ZHVI, 150 metros, quarterly snapshots January 2018 to
// October 2026) or is quoted from the Census and Federal Reserve reports.

export const sample: Sample = {
  id: "rents-vs-prices",
  title: "Rents vs. Home Prices",
  tagline: "Zillow rent and value indexes + Census and Fed reports",
  blurb: "Zillow's observed rent index and home value index for 150 U.S. metros, every quarter from January 2018 to October 2026, with the year-over-year change in each and the ratio of a year's rent to the typical home value. Read with the Census third-quarter 2026 vacancy release and the November 2026 Beige Book, it shows where rents pulled ahead of prices after 2022, and where they fell.",
  files: ["zillow_rents_home_values_metros.csv", "census_housing_vacancies_2026q3.pdf", "fed_beige_book_2026_11.pdf"],
  sources: [
    { label: "Zillow Observed Rent Index and Home Value Index, 150 metros, 2018 to 2026", kind: "table" },
    { label: "Census Quarterly Residential Vacancies and Homeownership, Q3 2026", kind: "pdf" },
    { label: "Federal Reserve Beige Book, November 2026", kind: "pdf" },
  ],
  questions: [
    "Where did rents rise faster than home values in this window?",
    "Which metros saw rents fall, and what do they have in common?",
    "How did the rent-to-price ratio change in the West compared with the Midwest?",
    "What do the Fed's district reports say about rental markets right now?",
  ],
  accent: "#1769ff",
  theme: "arctic",
  topic: "Housing",
  cover: "/samples/rents-vs-prices/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2018-01", 4.3, 31], ["2018-04", 3.9, 21], ["2018-07", 3.7, 25], ["2018-10", 3.8, 27],
  ["2019-01", 4.1, 46], ["2019-04", 3.8, 47], ["2019-07", 4.1, 64], ["2019-10", 4.0, 56],
  ["2020-01", 3.8, 44], ["2020-04", 3.6, 20], ["2020-07", 3.8, 31], ["2020-10", 5.5, 28],
  ["2021-01", 6.1, 7], ["2021-04", 7.2, 9], ["2021-07", 10.7, 10], ["2021-10", 12.6, 27],
  ["2022-01", 12.9, 54], ["2022-04", 12.6, 40], ["2022-07", 11.1, 34], ["2022-10", 8.2, 27],
  ["2023-01", 6.4, 57], ["2023-04", 5.4, 123], ["2023-07", 3.4, 129], ["2023-10", 3.5, 94],
  ["2024-01", 3.7, 68], ["2024-04", 3.6, 27], ["2024-07", 3.5, 55], ["2024-10", 3.4, 85],
  ["2025-01", 3.6, 79], ["2025-04", 3.5, 115], ["2025-07", 2.8, 124], ["2025-10", 2.5, 120],
  ["2026-01", 2.4, 119], ["2026-04", 2.3, 114], ["2026-07", 2.5, 110], ["2026-10", 2.8, 120],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "rents-vs-prices",
  kicker: "Housing · 150 metros · 2018 to 2026",
  headline: "After 2022, rents outran home prices almost everywhere",
  dek: "Home values led the pandemic run-up while rents trailed. Since mid-2022 the order has reversed: the median metro's rent has risen nearly twice as fast as its home value. Quarterly Zillow rent and value indexes for 150 metros since 2018, read with the Census vacancy survey and the Fed's Beige Book.",
  dataThrough: "October 2026",
  readMinutes: 6,
  highlights: [
    { value: "125 of 150", label: "Rents ahead", detail: "Metros where rents rose more than home values from July 2022 to October 2026" },
    { value: "+14.0% vs +7.2%", label: "Rent vs value", detail: "Median metro change in rent and in home value, July 2022 to October 2026" },
    { value: "-11.2%", label: "Austin rents", detail: "Rent change in Austin since July 2022, the steepest drop of the 150 metros" },
    { value: "+12.2%", label: "San Francisco", detail: "Year-over-year rent growth in October 2026, the fastest of the 150 metros" },
  ],
  sections: [
    {
      heading: "Prices ran first",
      blocks: [
        { kind: "p", text: "From January 2018 to July 2022 the median metro's typical home value rose 53.2% while its typical rent rose 38.4%. Rents grew faster than values in only 6 of the 150 metros over that stretch. The ratio of a year's rent to the typical home value, a rough gauge of what a landlord earns on price, fell from a median of 6.17% in January 2018 to 5.64% in October 2022, its low in the series." },
        { kind: "p", text: "Rents did surge, just later and less. Median year-over-year rent growth peaked at 12.9% in January 2022. The six fastest peaks were all in Florida: Naples at 37.8% in January 2022, then Cape Coral, Miami, North Port, Port St. Lucie and Tampa, each above 25%." },
        { kind: "chart" },
      ],
    },
    {
      heading: "The crossover",
      blocks: [
        { kind: "p", text: "When mortgage rates rose in 2022, values stalled and rents kept climbing. In April 2023 rents were growing faster than values in 123 metros; by July 2023 it was 129, while home values were below their year-earlier level in 64. From July 2022 to October 2026 the median rent rose 14.0% and the median home value 7.2%, and rents outpaced values in 125 of the 150 metros." },
        { kind: "p", text: "In 42 metros rents rose while values fell, among them Seattle, Sacramento, Atlanta, Houston, Nashville, Orlando and Tampa. The gap was widest in the West, where the median metro's rent rose 9.4% and its home value fell 1.9%, and in the South, at 9.5% against 2.7%. The Midwest saw both climb, rents by 18.9% and values by 16.0%. The Northeast was the one region where values still edged out rents, 19.7% to 18.4%." },
        { kind: "quote", text: "The rental vacancy rate was highest in the South (9.2 percent).", source: "Census Quarterly Residential Vacancies and Homeownership, Q3 2026" },
      ],
    },
    {
      heading: "Where rents gave ground",
      blocks: [
        { kind: "p", text: "Six metros had lower rents in October 2026 than in July 2022, all in Texas, Florida and Arizona. Austin fell furthest: its typical rent went from $1,783 to $1,584, down 11.2%, while its typical home value fell 26.6%. The number of metros with rents below their year-earlier level reached 19 in April 2026, the most in the series, and then eased to 2 by October, Savannah and San Antonio." },
        {
          kind: "ranks",
          title: "Rent change, July 2022 to October 2026",
          leaders: [
            { place: "Rockford, IL", value: 36.6 },
            { place: "Peoria, IL", value: 27.7 },
            { place: "Youngstown, OH", value: 26.1 },
            { place: "Springfield, MA", value: 25.6 },
            { place: "Hartford, CT", value: 24.4 },
          ],
          laggards: [
            { place: "Austin, TX", value: -11.2 },
            { place: "San Antonio, TX", value: -3.7 },
            { place: "Cape Coral, FL", value: -3.0 },
            { place: "Phoenix, AZ", value: -1.0 },
            { place: "North Port, FL", value: -0.7 },
          ],
          note: "Zillow Observed Rent Index, percent change, 150 metros.",
        },
        { kind: "p", text: "In the Fed's Kansas City District, contacts expect rents to firm as new construction falls off." },
        { kind: "quote", text: "Many contacts expected a modest pickup in rental rates for homes around the start of the new year because existing supply had been absorbed and new supply was expected to decline sharply.", source: "Federal Reserve Beige Book, November 2026 (Kansas City)" },
      ],
    },
    {
      heading: "Where it stands in October 2026",
      blocks: [
        { kind: "p", text: "The median metro's rent was up 2.8% on the year and its home value 1.3%, and rents outpaced values in 120 metros. San Francisco led with rents up 12.2% against values up 3.6%; in San Jose rents rose 8.9% while values slipped 0.1%. New York's typical rent reached $3,450, up 4.2% on the year." },
        { kind: "quote", text: "Rental markets remained strong, particularly in New York City, where rents stood near record highs.", source: "Federal Reserve Beige Book, November 2026 (New York)" },
        { kind: "p", text: "The median rent-to-price ratio has recovered to 5.87% from its 2022 low but remains below the 6.17% of January 2018. The spread across the country is wide: a year's rent equals 8.84% of the typical home value in Brownsville, Texas, and 2.99% in San Jose." },
        { kind: "quote", text: "National vacancy rates in the third quarter 2026 were 7.6 percent for rental housing and 1.2 percent for homeowner housing.", source: "Census Quarterly Residential Vacancies and Homeownership, Q3 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Median year-over-year change in the Zillow Observed Rent Index across 150 metros (line) and the number of metros where rents grew faster than the Zillow Home Value Index over the same year (bars). Quarterly snapshots, January 2018 to October 2026.",
  lineLabel: "Median year-over-year rent change",
  barLabel: "Metros where rents outpaced",
  unit: "%",
  explore: [
    "Move the timeline window to 2023 and watch rents pull ahead of values",
    "Ask which metros saw rents fall while home values held up",
    "Compare the rent-to-price ratio in the West and the Midwest",
    "Switch on rental vacancy or building permits as outside context",
  ],
  sources: [
    { label: "Zillow Observed Rent Index (ZORI)", detail: "All homes plus multifamily, smoothed, 150 metros, quarterly snapshots January 2018 to October 2026" },
    { label: "Zillow Home Value Index (ZHVI)", detail: "Mid-tier single-family and condo, smoothed and seasonally adjusted, same metros and months" },
    { label: "Census Quarterly Residential Vacancies and Homeownership, Q3 2026", detail: "Rental vacancy and asking rents by region" },
    { label: "Federal Reserve Beige Book, November 2026", detail: "District reports on rental and housing markets" },
  ],
};
