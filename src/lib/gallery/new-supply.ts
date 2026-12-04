import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from census_bps_permits_metros.csv (Census
// Building Permits Survey county files summed to 382 metros, annual 2014 to
// 2025 plus January to October 2026) or is quoted from the Census and Federal
// Reserve reports.

export const sample: Sample = {
  id: "new-supply",
  title: "The New Supply Wave",
  tagline: "Census building permits + Census and Fed reports",
  blurb: "Housing units authorized by building permits in 382 U.S. metros, every year from 2014 to 2025 plus January to October 2026, split into single-family and multifamily and scaled to each metro's 2020 population. Read with the Census October 2026 construction release and the October 2026 Beige Book, it shows where the 2021 to 2022 building wave was biggest and how fast it receded.",
  files: ["census_bps_permits_metros.csv", "census_new_residential_construction_2026_10.pdf", "fed_beige_book_2026_10.pdf"],
  sources: [
    { label: "Census Building Permits Survey, 382 metros, 2014 to October 2026", kind: "table" },
    { label: "Census New Residential Construction, October 2026", kind: "pdf" },
    { label: "Federal Reserve Beige Book, October 2026", kind: "pdf" },
  ],
  questions: [
    "Which metros permitted the most homes per resident in this window?",
    "Where did multifamily permits fall the most after 2022?",
    "Which metros are still permitting more than a year ago?",
    "What do the Fed's district reports say about apartment supply?",
  ],
  accent: "#1769ff",
  theme: "arctic",
  topic: "Housing",
  cover: "/samples/new-supply/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2014", 2.2, 173], ["2015", 9.2, 137], ["2016", 8.9, 136], ["2017", 5.8, 147],
  ["2018", 0.9, 183], ["2019", 4.3, 158], ["2020", 9.4, 135], ["2021", 15.6, 93],
  ["2022", -7.0, 231], ["2023", -9.8, 253], ["2024", 4.8, 161], ["2025", -0.4, 191],
  ["2026 YTD", -0.8, 194],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "new-supply",
  kicker: "Housing · 382 metros · 2014 to 2026",
  headline: "The building boom peaked in 2021 and has been unwinding since",
  dek: "U.S. metros permitted 1.6 million homes in 2021, two-thirds more than in 2014, and the surge was concentrated in a handful of Sun Belt markets. Apartments kept climbing into 2022, then fell hardest. Twelve years of Census permits for 382 metros, read with the October 2026 Census construction release and Beige Book.",
  dataThrough: "October 2026",
  readMinutes: 6,
  highlights: [
    { value: "1.60M", label: "2021 peak", detail: "Housing units permitted across 382 metros in 2021, the most since 2014 and 65.9% more than in 2014" },
    { value: "-29.9%", label: "Apartments", detail: "Multifamily units (5+ per building) permitted in 2025 versus the 2022 peak of 631,006" },
    { value: "131.9", label: "Per 1,000 residents", detail: "Homes permitted in North Port, Florida, 2018 to 2025, per 1,000 residents, the most of any metro over 500,000" },
    { value: "85 of 104", label: "Below the peak", detail: "Metros of 500,000+ that permitted fewer homes in 2025 than in their 2021 or 2022 high" },
  ],
  sections: [
    {
      heading: "The wave crested in 2021",
      blocks: [
        { kind: "p", text: "Permits in the 382 metros rose from 963,036 units in 2014 to 1,598,026 in 2021, a gain of 65.9%. In 2021 the median metro permitted 15.6% more homes than a year earlier, and only 93 metros permitted fewer. For 91 metros, 2021 was the biggest year since 2014, more than any other year." },
        { kind: "p", text: "Single-family and apartment permits peaked a year apart. Single-family authorizations topped out at 1,000,163 units in 2021. Units in buildings with five or more homes kept rising to 631,006 in 2022, when they made up 41.0% of all units permitted, the highest share in the series." },
        { kind: "chart" },
      ],
    },
    {
      heading: "Where the most was built",
      blocks: [
        { kind: "p", text: "Relative to population, the wave was concentrated. Austin permitted 50,907 units in 2021, 22.3 for every 1,000 residents, the highest rate of any metro over 500,000 that year. Over 2018 to 2025, North Port, Cape Coral and Austin each permitted about 130 homes per 1,000 residents, followed by Lakeland and Boise. Buffalo, Providence and Syracuse permitted about 10." },
        {
          kind: "ranks",
          title: "Homes permitted per 1,000 residents, 2018 to 2025",
          leaders: [
            { place: "North Port, FL", value: 131.9 },
            { place: "Cape Coral, FL", value: 130.2 },
            { place: "Austin, TX", value: 129.6 },
            { place: "Lakeland, FL", value: 110.3 },
            { place: "Boise City, ID", value: 105.1 },
          ],
          laggards: [
            { place: "Scranton, PA", value: 8.3 },
            { place: "Buffalo, NY", value: 10.2 },
            { place: "Providence, RI", value: 10.7 },
            { place: "Syracuse, NY", value: 10.7 },
            { place: "Modesto, CA", value: 11.6 },
          ],
          note: "Census Building Permits Survey, units permitted 2018 to 2025 per 1,000 residents (2020 Census base), 104 metros of 500,000 or more.",
        },
        { kind: "p", text: "The South's share of metro permits rose from 51.8% in 2018 to 56.0% in 2023. Florida alone holds three of the top five places on the list." },
      ],
    },
    {
      heading: "How the wave unwound",
      blocks: [
        { kind: "p", text: "The retreat began in 2022 and deepened in 2023, when 253 of the 382 metros permitted fewer homes than a year earlier and the median metro was down 9.8%. By 2025 metro permits totaled 1,289,596 units, 19.3% below 2021, and apartment permits were 29.9% below their 2022 high. Of the 104 metros with at least 500,000 people in 2020, 85 permitted fewer homes in 2025 than in their 2021 or 2022 peak; the median was 16.5% lower." },
        { kind: "p", text: "The steepest drops among large metros came in Philadelphia, from 36,307 units to 12,900 (-64.5%), and San Antonio, from 24,336 to 10,546 (-56.7%), where apartment permits fell 86.6%. Washington (-49.6%), Seattle (-49.1%) and Denver (-46.9%) also roughly halved. Austin went from 50,907 units in 2021 to 27,322 in 2025." },
        { kind: "quote", text: "Supply continued to outpace demand in multifamily markets, though a large developer in the Mountain West observed vacancies slowly being absorbed and leasing concessions easing.", source: "Federal Reserve Beige Book, October 2026 (San Francisco)" },
        { kind: "quote", text: "Apartment demand remained solid, vacancy rates improved, and year-over-year rent declines have moderated, though concessions remained elevated.", source: "Federal Reserve Beige Book, October 2026 (Dallas)" },
      ],
    },
    {
      heading: "2026: still slowing, in new places",
      blocks: [
        { kind: "p", text: "From January to October 2026 the 382 metros permitted 1,076,485 units, 1.4% fewer than the 1,092,000 in the same months of 2025, and 54 of the 104 large metros permitted fewer homes. The sharpest declines were in Las Vegas (-40.9%), Baton Rouge (-34.2%), Orlando (-32.9%) and Provo (-31.7%). Austin was down 11.8%, at 20,221 units. Some markets moved the other way: Los Angeles was up 41.4%, Kansas City 36.5% and Boston 33.6%." },
        { kind: "p", text: "Southwest Florida is still building fastest relative to its size, at 13.8 units per 1,000 residents in North Port and 12.2 in Cape Coral through October. Syracuse, one of the least-built metros of the decade, permitted 2,041 units in 2025, nearly three times its 693 in 2021." },
        { kind: "quote", text: "Privately-owned housing units authorized by building permits in October were at a seasonally adjusted annual rate of 1,295,000.", source: "Census New Residential Construction, October 2026" },
        { kind: "quote", text: "an excess supply of homes built without secured buyers has led to steep discounting by competitors.", source: "Federal Reserve Beige Book, October 2026 (Philadelphia)" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Median change in housing units permitted versus the year before across 382 metros (line) and the number of metros that permitted fewer units than the year before (bars). Census Building Permits Survey, annual county totals summed to 2023 metro definitions; 2026 YTD compares January to October with the same months of 2025.",
  lineLabel: "Median year-over-year change in permits",
  barLabel: "Metros permitting fewer",
  unit: "%",
  explore: [
    "Move the timeline to 2021 and see where permits per resident peaked",
    "Ask which metros cut apartment permits the most after 2022",
    "Compare permits per 1,000 residents in Florida and upstate New York",
    "Switch on rents or home prices as outside context",
  ],
  sources: [
    { label: "Census Building Permits Survey", detail: "County annual files 2014 to 2025 and January to October 2026 year to date, summed to 382 metros (2023 delineation, Connecticut excluded)" },
    { label: "Census Population Estimates, Vintage 2025", detail: "Metro county lists and April 2020 population base" },
    { label: "Census New Residential Construction, October 2026", detail: "National permits, starts and completions" },
    { label: "Federal Reserve Beige Book, October 2026", detail: "District reports on construction and apartment markets" },
  ],
};
