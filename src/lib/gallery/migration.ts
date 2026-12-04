import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from census_county_domestic_migration_2011_2025.csv
// (Census Bureau county components of change, 465 counties of 150,000+) or
// is quoted from the two Census Bureau documents in the sample.

export const sample: Sample = {
  id: "migration",
  title: "Where Americans Are Moving",
  tagline: "Census county estimates + Census Bureau analysis",
  blurb: "Net domestic migration for the 465 U.S. counties with 150,000 or more residents, every year from 2011 to 2025, from the Census Bureau's county population estimates, read with the Bureau's Vintage 2025 county release and its analysis of domestic migration hot spots. Select any window and Telligis shows which counties gained and lost movers, by how much, and what the reports say about why.",
  files: [
    "census_county_domestic_migration_2011_2025.csv",
    "census_vintage2025_county_estimates_release.pdf",
    "census_county_domestic_migration_trends_2011_2025.pdf",
  ],
  sources: [
    { label: "Census Bureau county components of change, 465 counties, 2011 to 2025", kind: "table" },
    { label: "Census Bureau Vintage 2025 county estimates release, March 2026", kind: "pdf" },
    { label: "Census Bureau, Some Like it Hot: County Domestic Migration Trends From 2011 to 2025", kind: "pdf" },
  ],
  questions: [
    "Which counties gained the most residents from domestic moves in this window?",
    "When did Florida's large counties stop gaining movers?",
    "How did the 2021 losses in Manhattan and San Francisco compare with earlier years?",
    "Which large counties turned from gaining movers to losing them?",
  ],
  accent: "#1769ff",
  theme: "arctic",
  topic: "Housing",
  cover: "/samples/migration/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2011", 69.9, 12.4], ["2012", 107.2, 0], ["2013", 110.8, 37.2], ["2014", 141.9, 88.4],
  ["2015", 188.3, 127.5], ["2016", 204.2, 226.2], ["2017", 148.9, 351.8], ["2018", 117.1, 398.2],
  ["2019", 125.1, 371.9], ["2020", 157.5, 395.2], ["2021", 230.0, 953.9], ["2022", 282.0, 714.7],
  ["2023", 153.4, 707.2], ["2024", 33.8, 633.7], ["2025", 5.2, 637.6],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "migration",
  kicker: "Housing · 465 counties · 2011 to 2025",
  headline: "The move to Florida stalled. The move to the exurbs did not.",
  dek: "In 2022 Florida's largest counties gained 282,040 residents from the rest of the country; in 2025 they gained 5,170. Miami-Dade now loses movers faster than any other large county, while fast-growing counties at the edges of Texas, Arizona and Carolina metros keep filling. Fifteen years of Census Bureau county estimates for the 465 counties with 150,000 or more residents, read with two Census Bureau reports.",
  dataThrough: "July 2025",
  readMinutes: 6,
  highlights: [
    { value: "637,634", label: "Lost by the largest counties", detail: "Net domestic migration loss of the 50 counties with 1 million or more residents, year to July 2025" },
    { value: "282k to 5k", label: "Florida's inflow faded", detail: "Net domestic migration into Florida's 34 largest counties, 2022 vs 2025" },
    { value: "125,343", label: "Biggest gainer since 2021", detail: "Net domestic migration into Collin County, Texas, 2021 to 2025, the most of any county" },
    { value: "+1.36", label: "Midwest turns positive", detail: "Median Midwest county's net domestic migration per 1,000 residents in 2025, its highest since 2011" },
  ],
  sections: [
    {
      heading: "The pandemic emptied the biggest counties",
      blocks: [
        { kind: "p", text: "Domestic migration counts people who move from one U.S. county to another. Through most of the 2010s, the 50 counties that now have a million or more residents lost modest numbers this way: 12,430 in the year to July 2011, and in 2012 they gained 61,682. Their losses grew to 398,154 in 2018 and 395,177 in 2020. Then, in the year to July 2021, they lost 953,854." },
        { kind: "p", text: "The exits were steepest in the most expensive cores. New York County, Manhattan, lost 112,912 people to domestic moves in 2021, or 69.34 per 1,000 residents, the lowest rate of any county in the set. San Francisco lost 56,494 (-66.81 per 1,000) and Los Angeles County 195,168, the largest count. The 415 counties between 150,000 and 1 million residents gained 479,651." },
        { kind: "chart" },
        { kind: "p", text: "One reading needs a caveat. Hampshire County, Massachusetts shows a gain of 117.33 per 1,000 in 2021, the highest value in the data, most likely students returning to college dormitories. These estimates include that group quarters population; the Census Bureau leaves it out of its own rankings." },
        { kind: "quote", text: "We focus on movement of the household population and exclude the group quarters (GQ) population (such as college dormitories, prisons, and nursing facilities) from our calculation of domestic migration rates due to its volatility", source: "Census Bureau, Some Like it Hot: County Domestic Migration Trends From 2011 to 2025" },
      ],
    },
    {
      heading: "Florida's boom ran out",
      blocks: [
        { kind: "p", text: "Florida's 34 counties of 150,000 or more gained 229,965 residents from domestic moves in 2021 and 282,040 in 2022, the most in the 15 years of data. Sumter County, home of The Villages, gained 80.16 per 1,000 in 2022. Then the inflow faded: 153,363 in 2023, 33,810 in 2024 and 5,170 in 2025." },
        { kind: "p", text: "The reversal ran through the state's big metros. Miami-Dade lost 72,254 people to domestic moves in 2025, up from 39,112 in 2022, and its rate of -25.74 per 1,000 was the lowest of the 465 counties. Hillsborough County went from a gain of 15,791 in 2022 to a loss of 15,620, Orange County from a gain of 5,073 to a loss of 20,271, and Palm Beach from a gain of 9,286 to a loss of 11,953. Broward's loss grew from 7,298 to 29,517." },
        { kind: "p", text: "Texas and Arizona cooled too. Texas's 35 largest counties gained 170,285 in 2022 and 31,504 in 2025, as Dallas County lost 46,226 and Harris County 43,377. Maricopa County, which gained 64,403 in 2020, more than any other county that year, gained 941 in 2025." },
        {
          kind: "ranks",
          title: "Net domestic migration per 1,000 residents, year to July 2025",
          leaders: [
            { place: "Brunswick County, NC", value: 50.25 },
            { place: "Kaufman County, TX", value: 46.83 },
            { place: "Pinal County, AZ", value: 40.4 },
            { place: "St. Johns County, FL", value: 36.93 },
            { place: "Marion County, FL", value: 36.69 },
          ],
          laggards: [
            { place: "Miami-Dade County, FL", value: -25.74 },
            { place: "Dallas County, TX", value: -17.36 },
            { place: "Suffolk County, MA", value: -16.36 },
            { place: "Queens County, NY", value: -16.27 },
            { place: "Broward County, FL", value: -14.66 },
          ],
          note: "Census Bureau Vintage 2025 county estimates, 465 counties with 150,000 or more residents.",
        },
      ],
    },
    {
      heading: "The edges keep winning",
      blocks: [
        { kind: "p", text: "The counties still gaining fastest are not the big Sun Belt cores but the counties around them and along the Carolina coast. Three of the five laggards in 2025 are in Florida and Texas, and so are three of the five leaders. Kaufman County, Texas ranked first or second by rate every year from 2021 to 2025, and first in 2023 at 64.23 per 1,000." },
        { kind: "quote", text: "Texas’ Kaufman County, east of Dallas, had the nation’s highest domestic migration rates from 2021 to 2023, followed closely by its neighbor, Rockwall County.", source: "Census Bureau, Some Like it Hot: County Domestic Migration Trends From 2011 to 2025" },
        { kind: "p", text: "Counted in people rather than rates, the biggest gainers from 2021 through 2025 were Collin County, Texas (125,343), Polk County, Florida (119,498), Montgomery County, Texas (116,575), Pasco County, Florida (107,118) and Pinal County, Arizona (95,001). The biggest losers were Los Angeles County (-667,953), Cook County, Illinois (-306,394), Kings County, New York (-295,781), Miami-Dade (-270,815) and Queens (-252,568)." },
      ],
    },
    {
      heading: "The old cores are losing less",
      blocks: [
        { kind: "p", text: "At the other end, the exodus from the largest Northern and coastal counties has slowed. Cook County lost 97,104 people to domestic moves in 2022 and 31,144 in 2025. Losses in the Bronx fell from 61,124 to 18,685, in Queens from 78,766 to 38,449 and in Los Angeles County from 146,583 to 105,471. In 2025, 267 of the 465 counties gained from domestic moves." },
        { kind: "p", text: "By region, the median Midwest county in the set gained 1.36 per 1,000 in 2025, its highest reading since 2011 and its third positive year in a row. The median Northeast county lost 0.91 per 1,000, its smallest loss in the series outside 2021. The South still led at 4.56, its lowest since 2011." },
        { kind: "quote", text: "Domestic migration patterns continue to redistribute the population from the largest counties to less populous ones.", source: "Census Bureau, Vintage 2025 county estimates release" },
        { kind: "quote", text: "This shift was largely due to NIM reductions, especially since net domestic migration losses waned and natural increase had no noticeable change.", source: "Census Bureau, Vintage 2025 county estimates release" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Net domestic migration into Florida's 34 counties of 150,000 or more (line, thousands) and the net domestic migration loss of the 50 counties with 1 million or more residents in 2025 (bars, thousands; none in 2012, when they gained). Years run July to June. Census Bureau county estimates: Vintage 2020 for 2011 to 2020, Vintage 2025 for 2021 to 2025, which the Bureau cautions are not strictly comparable.",
  lineLabel: "Florida's largest counties, thousands gained",
  barLabel: "50 largest counties, thousands lost",
  unit: "k",
  explore: [
    "Move the window to 2021 and watch the largest counties empty out",
    "Compare Florida in 2022 with Florida in 2025",
    "Ask which counties gained the most from domestic moves in any window, and what they have in common",
    "Switch on home prices or mortgage rates as outside context",
  ],
  sources: [
    { label: "Census Bureau county population estimates, Vintage 2025", detail: "Components of change by county, 2021 to 2025, July to June years" },
    { label: "Census Bureau county population estimates, Vintage 2020", detail: "Components of change by county, 2011 to 2020" },
    { label: "Census Bureau, Vintage 2025 county estimates release", detail: "Press release CB26-56, March 26, 2026" },
    { label: "Census Bureau, Some Like it Hot: County Domestic Migration Trends From 2011 to 2025", detail: "America Counts story, March 26, 2026" },
    { label: "Census Bureau Gazetteer files, 2020 and 2025", detail: "County coordinates" },
  ],
};
