import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from dfw_hail_reports_2010_2026.csv (every
// hail report of 1 inch or larger in Collin, Dallas, Denton, Ellis, Johnson,
// Kaufman, Parker, Rockwall and Tarrant counties in NOAA NCEI's Storm Events
// Database, January 2010 to August 2026, with the National Weather Service
// property damage estimate attached to each report), or is quoted from the
// Texas Department of Insurance's February 2017 presentation to the Texas
// Legislature on weather-related property claims and Aon's 2024 and 2025
// Climate and Catastrophe Insight reports. Report counts for 2010 to 2025
// match the Storm Prediction Center's hail database (2023: SPC 305, NCEI
// 300). NWS damage estimates are not insured losses and do not separate
// commercial from residential property; the TDI figures cover residential
// property only.

export const sample: Sample = {
  id: "texas-hail",
  title: "Dallas-Fort Worth Hail",
  tagline: "NOAA large hail reports and damage estimates with TDI and Aon catastrophe reports",
  blurb: "Every report of hail 1 inch or larger in nine Dallas-Fort Worth counties from 2010 to August 2026, with National Weather Service property damage estimates. Includes the Texas Department of Insurance hail claims data call and Aon's 2024 and 2025 Climate and Catastrophe Insight reports.",
  files: [
    "dfw_hail_reports_2010_2026.csv",
    "tdi_weather_related_property_claims_2017.pdf",
    "aon_climate_catastrophe_insight_2024.pdf",
    "aon_climate_catastrophe_insight_2025.pdf",
  ],
  sources: [
    { label: "Hail reports of 1 inch or larger, NOAA NCEI Storm Events, 2010 to 2026", kind: "table" },
    { label: "Texas Department of Insurance, Weather-Related Property Claims and Litigation, 2017", kind: "pdf" },
    { label: "Aon, 2024 Climate and Catastrophe Insight", kind: "pdf" },
    { label: "Aon, 2025 Climate and Catastrophe Insight", kind: "pdf" },
  ],
  accent: "#22d3ee",
  theme: "midnight",
  topic: "Hail",
  cover: "/samples/texas-hail/cover.jpg",
};

// Reports of hail 1 inch or larger per year in the nine counties (line) and
// the number of days with at least one report of 2 inches or larger (bars).
// 2026 runs through August 26.
const SERIES: Story["series"] = [
  ["2010", 28, 2], ["2011", 245, 9], ["2012", 110, 3], ["2013", 37, 1], ["2014", 88, 3], ["2015", 46, 1],
  ["2016", 107, 3], ["2017", 136, 5], ["2018", 82, 2], ["2019", 107, 5], ["2020", 89, 2], ["2021", 167, 6],
  ["2022", 87, 1], ["2023", 300, 10], ["2024", 231, 8], ["2025", 203, 5], ["2026", 135, 5],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "texas-hail",
  kicker: "Hail · Dallas-Fort Worth · nine counties · 2010 to 2026",
  headline: "Dallas-Fort Worth logged 1,266 large hail reports from 2018 to 2025, 58.8% more than in the eight years before",
  dek: "NOAA recorded 2,198 reports of hail 1 inch or larger in nine Dallas-Fort Worth counties from January 2010 to August 2026, 377 of them 2 inches or larger, on 243 days. 2023 had the most, 300. National Weather Service property damage estimates attached to the reports total $5.83 billion, and five storm days account for 74.3% of it. The largest stone measured 5.9 inches, at Sanger in Denton County on June 15, 2023. Texas Department of Insurance data put Dallas-Fort Worth residential windstorm and hail losses paid in the first nine months of 2016 at $2.8 billion.",
  dataThrough: "August 2026",
  readMinutes: 6,
  highlights: [
    { value: "2,198", label: "Reports of 1 in+ hail", detail: "NOAA Storm Events reports of hail 1 inch or larger in Collin, Dallas, Denton, Ellis, Johnson, Kaufman, Parker, Rockwall and Tarrant counties, January 2010 to August 2026, on 243 days" },
    { value: "377", label: "Reports of 2 in+ hail", detail: "Reports of hail 2 inches or larger, on 71 days; 76 reports were 3 inches or larger and 21 were 4 inches or larger" },
    { value: "$5.83B", label: "NWS damage estimates", detail: "Property damage estimates the National Weather Service attached to the 2,198 reports; reports of 2-inch or larger hail carry $4.28 billion of it" },
    { value: "300", label: "Reports in 2023", detail: "The most of any year since 2010, including 74 reports of 2-inch or larger hail on 10 days and the 5.9-inch stone at Sanger on June 15" },
  ],
  sections: [
    {
      heading: "Large hail reports in nine counties, 2010 to 2026",
      blocks: [
        { kind: "p", text: "NOAA's Storm Events Database lists 2,198 reports of hail 1 inch in diameter or larger in Collin, Dallas, Denton, Ellis, Johnson, Kaufman, Parker, Rockwall and Tarrant counties from January 2010 through August 26, 2026. Hail fell at that size on 243 days. 377 reports were of hail 2 inches or larger, on 71 days." },
        { kind: "p", text: "From 2010 to 2017 the nine counties had 797 reports of 1-inch hail and 138 of 2-inch hail. From 2018 to 2025 they had 1,266 and 208, increases of 58.8% and 50.7%. 2023 had the most reports, 300, including 74 of 2-inch or larger hail on 10 separate days. 2024 had 231 and 2025 had 203. Through August 26, 2026 had 135 reports, 31 of them 2 inches or larger." },
        { kind: "chart" },
        { kind: "p", text: "April accounts for 737 reports, 33.5% of the total, followed by May with 483, March with 372 and June with 356. March through June hold 88.6% of all reports. The single day with the most reports was May 27, 2024, with 88, 62 of them in Tarrant County. June 1, 2025 had 76, in Tarrant, Parker, Johnson and Dallas counties." },
        { kind: "quote", text: "Hail damage in the United States was exceptional in 2023, especially in Texas and Colorado. While hail caused the majority of total SCS losses, wind impacts were still significant.", source: "Aon, 2024 Climate and Catastrophe Insight (United States)" },
      ],
    },
    {
      heading: "Where the large hail fell",
      blocks: [
        { kind: "p", text: "Tarrant County had the most reports, 552, and the most of 2-inch or larger hail, 82. Denton County had 407 and 77, and Collin County 328 and 71. Rockwall County had 46 reports, 15 of them 2 inches or larger. Tarrant County's count rose from 5 reports in 2010 to 81 in 2024 and 64 in 2025." },
        {
          kind: "ranks",
          title: "Reports of 2-inch or larger hail by county, 2010 to August 2026",
          leaders: [
            { place: "Tarrant", value: 82 },
            { place: "Denton", value: 77 },
            { place: "Collin", value: 71 },
          ],
          laggards: [
            { place: "Kaufman", value: 9 },
            { place: "Rockwall", value: 15 },
            { place: "Ellis", value: 19 },
          ],
          note: "Count of NOAA Storm Events hail reports of 2 inches or larger. Dallas County had 49, Johnson 30 and Parker 25.",
        },
        { kind: "p", text: "21 reports were of hail 4 inches or larger. The largest was 5.9 inches, near Sanger in Denton County on June 15, 2023. A 5.25-inch stone fell in Wylie, Collin County, on April 11, 2016, and a 5.0-inch stone in Mansfield, Tarrant County, on June 12, 2023. On April 28, 2026, 4.5-inch hail was reported at Cleburne Municipal Airport in Johnson County, one of 16 reports of 2-inch or larger hail in the region that day." },
        { kind: "quote", text: "This is particularly relevant for severe convective storm risk, as it significantly increases the area potentially impacted by otherwise relatively small-scale phenomena.", source: "Aon, 2025 Climate and Catastrophe Insight, on urban sprawl; its Exhibit 31 shows the Dallas-Fort Worth urban area growing 530 square miles, or 32%, from 1990 to 2023" },
      ],
    },
    {
      heading: "Property damage estimates",
      blocks: [
        { kind: "p", text: "The National Weather Service attached property damage estimates to 818 of the 2,198 reports. They total $5.83 billion. Five storm days account for $4.33 billion, or 74.3%: May 19, 2023, almost all in Collin County ($1.30 billion); June 13, 2012, almost all in Dallas County ($1.12 billion); March 23, 2016 in Collin and Denton counties ($750 million); March 17, 2016 in Tarrant County ($601 million); and April 3, 2014, almost all in Denton County ($554 million)." },
        { kind: "p", text: "On June 13, 2012, 41 reports were filed, 31 of them in Dallas County. Hail of 2.75 inches near Highland Park carries a $900 million estimate, the largest single figure in the data; the narrative describes damaged roofs in the Lakewood area. On May 19, 2023, 12 of 15 reports were in Collin County, and seven reports in Allen, Lucas and south Frisco carry estimates of $100 million to $400 million each. Estimates on reports of 2-inch or larger hail total $4.28 billion, 73.5% of the sum." },
        {
          kind: "ranks",
          title: "NWS property damage estimates by county, 2010 to August 2026 ($ millions)",
          leaders: [
            { place: "Collin", value: 2185.0 },
            { place: "Tarrant", value: 1460.6 },
            { place: "Dallas", value: 1147.4 },
          ],
          laggards: [
            { place: "Kaufman", value: 1.8 },
            { place: "Parker", value: 3.5 },
            { place: "Johnson", value: 3.8 },
          ],
          note: "Sum of the property damage estimates attached to hail reports of 1 inch or larger. Estimates cover all property and are not insured losses. Denton County's total is $924.5 million.",
        },
      ],
    },
    {
      heading: "Insurance claims data from the Texas Department of Insurance",
      blocks: [
        { kind: "p", text: "In 2016 the Texas Department of Insurance collected a 100 percent sample of residential wind and hail claims for nine events from the 15 insurers with the most claims in them. Two were in Dallas-Fort Worth. Insurers reported 12,676 claims for the June 20 to 22, 2011 storms in the Dallas-Fort Worth area, with an average incurred loss of $13,489. They reported 17,439 claims for April 2 to 5, 2014 in Collin County, with an average incurred loss of $10,804. NOAA lists 44 reports of 1-inch or larger hail on April 3, 2014, 30 in Denton County and 12 in Collin County, up to 4.25 inches." },
        { kind: "quote", text: "Preliminary market data for the third quarter of 2016, which TDI received in January 2017, shows that insurers paid approximately $4.3 billion in residential property hail losses in the first three quarters of 2016.", source: "Texas Department of Insurance, presentation to the Texas Legislature, February 1, 2017" },
        { kind: "p", text: "TDI's chart of 2016 windstorm and hail losses paid through September 30 by region shows $2.8 billion for the Dallas-Fort Worth Metroplex and $1.2 billion for Central Texas. Before 2016, the most insurers had paid in residential hail losses in a full year was about $1.9 billion, in 2015. In the NOAA data, three 2016 storm days, March 17, March 23 and April 11, carry $1.69 billion in damage estimates: $876.2 million in Collin County, $601.4 million in Tarrant, $152.8 million in Denton and $62.3 million in Rockwall." },
        { kind: "quote", text: "While most of the 2016 hail losses are from the Dallas-Fort Worth Metroplex, the April hailstorms in the San Antonio area also contributed to the total hail losses.", source: "Texas Department of Insurance, presentation to the Texas Legislature, February 1, 2017" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Reports of hail 1 inch or larger in Collin, Dallas, Denton, Ellis, Johnson, Kaufman, Parker, Rockwall and Tarrant counties per year (line), and days with at least one report of 2-inch or larger hail (bars). NOAA NCEI Storm Events Database, January 2010 to August 26, 2026.",
  lineLabel: "Reports of 1-inch or larger hail",
  barLabel: "2-inch hail days",
  unit: "",
  sources: [
    { label: "NOAA NCEI Storm Events Database", detail: "Annual detail files, 2010 to 2026 (2026 through August 26), from ncei.noaa.gov/pub/data/swdi/stormevents/csvfiles. Every Hail event of 1 inch or larger in the nine counties: date, location, coordinates, hail size, NWS property damage estimate, report source and narrative. Times are Central Standard Time" },
    { label: "NOAA Storm Prediction Center hail database", detail: "Annual hail files, 2010 to 2025, from spc.noaa.gov/wcm, filtered by county FIPS code. Counts of 1-inch and 2-inch reports match the NCEI data in every year except 2023 (SPC 305 and NCEI 300 reports of 1 inch or larger)" },
    { label: "Texas Department of Insurance, Interim Charges: The Cost of Weather-Related Property Claims and Related Litigation", detail: "Final presentation to the Texas Legislature, February 1, 2017, from the 2016 residential property hail litigation data call. Covers residential property only and excludes TWIA, the FAIR Plan and farm mutual insurers unless noted" },
    { label: "Aon, Climate and Catastrophe Insight, 2024 and 2025 editions", detail: "Quoted for U.S. severe convective storm losses in 2023 and urban growth in Dallas-Fort Worth from 1990 to 2023" },
    { label: "Calculations", detail: "Increases compare 2010 to 2017 with 2018 to 2025. Damage totals sum the NWS estimates on individual reports; estimates are made by NWS offices from news and spotter accounts and do not separate commercial from residential property." },
  ],
};
