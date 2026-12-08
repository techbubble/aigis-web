import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from colorado_front_range_hail_fire.csv or is
// quoted from the story's PDFs. The CSV holds: every hail report of 1 inch or
// larger in Adams, Arapahoe, Boulder, Denver, Douglas, El Paso, Jefferson,
// Larimer and Weld counties in NOAA NCEI's Storm Events Database, January 2010
// to August 2026 (yearly counts for 2010 to 2025 match the Storm Prediction
// Center's hail database exactly); the Marshall Fire residential structures
// destroyed and damaged by street, and each commercial structure, from Boulder
// County's damage assessment list of January 6, 2022, geocoded with the Census
// Bureau geocoder; the Colorado Division of Insurance's Marshall Fire total-loss
// claims and incurred dollars by community (April 26, 2022 release, also in its
// July 2022 presentation to the Wildfire Matters Review Committee); and the
// Rocky Mountain Insurance Association's (RMIIA) insured-loss figures for Front
// Range hailstorms and wildfires since 2010, from its Hail and Catastrophe Facts
// and Statistics pages (Internet Archive copies of March and October 2026).
// Quotes and city hail claim counts come from the DOI presentation, NICB's
// 2017-2019 hail loss claims ForeCAST (published by RMIIA) and RMIA's 2024
// Colorado homeowners insurance rate fact sheet. NOAA reports do not separate
// commercial from residential property; Boulder County's list does.

export const sample: Sample = {
  id: "colorado-front-range",
  title: "Colorado Front Range Hail and Fire",
  tagline: "NOAA large hail reports, Marshall Fire structure losses and Colorado insured losses",
  blurb: "Every report of hail 1 inch or larger in nine Front Range counties from Fort Collins and Greeley to Colorado Springs, 2010 to August 2026, with the Marshall Fire's destroyed and damaged homes and businesses by street, Colorado Division of Insurance Marshall Fire claims by community and RMIIA insured losses for the region's largest hailstorms and wildfires. Includes the Division of Insurance's Marshall Fire underinsurance presentation and NICB's 2017 to 2019 hail claims report.",
  files: [
    "colorado_front_range_hail_fire.csv",
    "colorado_doi_marshall_fire_underinsurance_2022.pdf",
    "nicb_hail_loss_claims_2017_2019.pdf",
    "rmia_colorado_homeowners_insurance_rates_2024.pdf",
  ],
  sources: [
    { label: "Hail reports of 1 inch or larger, NOAA NCEI Storm Events, 2010 to 2026, with Marshall Fire structures and insured losses", kind: "table" },
    { label: "Colorado Division of Insurance, Marshall Fire and Underinsurance, July 2022", kind: "pdf" },
    { label: "National Insurance Crime Bureau, 2017-2019 United States Hail Loss Claims", kind: "pdf" },
    { label: "Rocky Mountain Insurance Association, Rising Homeowner's Insurance Rates in Colorado, 2024", kind: "pdf" },
  ],
  accent: "#c026d3",
  theme: "arctic",
  topic: "Hail",
  cover: "/samples/colorado-front-range/cover.jpg",
};

// Reports of hail 1 inch or larger per year in the nine counties (line) and
// days with at least one report of 2 inches or larger (bars). 2026 runs
// through August 26.
const SERIES: Story["series"] = [
  ["2010", 173, 4], ["2011", 87, 2], ["2012", 103, 2], ["2013", 83, 1], ["2014", 182, 3], ["2015", 146, 3],
  ["2016", 229, 11], ["2017", 83, 3], ["2018", 345, 8], ["2019", 259, 8], ["2020", 113, 5], ["2021", 97, 3],
  ["2022", 53, 2], ["2023", 375, 11], ["2024", 150, 4], ["2025", 177, 4], ["2026", 129, 4],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "colorado-front-range",
  kicker: "Hail · Colorado Front Range · nine counties · 2010 to 2026",
  headline: "Nine Front Range counties logged 1,569 large hail reports from 2018 to 2025, 44.5% more than in the eight years before",
  dek: "NOAA recorded 2,784 reports of hail 1 inch or larger in nine Colorado Front Range counties from January 2010 to August 2026, 256 of them 2 inches or larger. El Paso County had 928. The May 8, 2017 hailstorm over the Denver metro area caused $2.3 billion in insured losses, the largest figure in RMIIA's list of Colorado catastrophes. The December 30, 2021 Marshall Fire destroyed 1,084 homes and 7 commercial structures in Boulder County, and insurers reported $1.02 billion incurred on 951 total-loss home claims by April 2022. Data are NOAA Storm Events reports, Boulder County's damage list, Colorado Division of Insurance claims figures and RMIIA insured-loss estimates.",
  dataThrough: "August 2026",
  readMinutes: 7,
  highlights: [
    { value: "2,784", label: "Reports of 1 in+ hail", detail: "NOAA Storm Events reports of hail 1 inch or larger in Adams, Arapahoe, Boulder, Denver, Douglas, El Paso, Jefferson, Larimer and Weld counties, January 2010 to August 2026, on 387 days; 256 were 2 inches or larger, on 78 days" },
    { value: "$2.3B", label: "May 8, 2017 hailstorm", detail: "RMIIA's insured-loss figure for the Denver metro hailstorm of May 8, 2017; NOAA lists 34 reports of 1-inch or larger hail that day, 17 of them in Jefferson County, up to 2.75 inches at Edgewater" },
    { value: "1,091", label: "Marshall Fire structures destroyed", detail: "1,084 homes and 7 commercial structures destroyed in Louisville, Superior and unincorporated Boulder County on December 30, 2021; 149 homes and 30 commercial structures were damaged" },
    { value: "$1.02B", label: "Marshall Fire home claims", detail: "Incurred on the 951 total-loss homeowners claims the Colorado Division of Insurance analyzed in April 2022: $466.0 million in Louisville, $305.2 million in Superior and $251.1 million in unincorporated Boulder County" },
  ],
  sections: [
    {
      heading: "Large hail reports in nine counties, 2010 to 2026",
      blocks: [
        { kind: "p", text: "NOAA's Storm Events Database lists 2,784 reports of hail 1 inch in diameter or larger in Adams, Arapahoe, Boulder, Denver, Douglas, El Paso, Jefferson, Larimer and Weld counties from January 2010 through August 26, 2026. Hail fell at that size on 387 days. 256 reports were of hail 2 inches or larger, on 78 days, and 23 were 3 inches or larger." },
        { kind: "p", text: "From 2010 to 2017 the nine counties had 1,086 reports of 1-inch hail and 103 of 2-inch hail. From 2018 to 2025 they had 1,569 and 148, increases of 44.5% and 43.7%. 2023 had the most reports, 375, with 2-inch or larger hail on 11 days. 2018 had 345, and 2016 had 229 with 2-inch hail on 11 days. 2022 had the fewest, 53. Through August 26, 2026 had 129 reports, 5 of them 2 inches or larger." },
        { kind: "chart" },
        { kind: "p", text: "June accounts for 1,111 reports, 39.9% of the total, followed by July with 686, May with 505 and August with 385. May through August hold 96.5% of all reports. The single day with the most reports was May 30, 2024, with 77, 31 of them in Denver County and 23 in Adams County. July 5, 2019 had 69, 24 of them in Boulder County." },
        { kind: "quote", text: "Texas had the highest number of total claims each year beside 2018 where Colorado had the most claims for that year with 191,679 claims.", source: "National Insurance Crime Bureau, 2017-2019 United States Hail Loss Claims, April 2020" },
      ],
    },
    {
      heading: "Where the large hail fell",
      blocks: [
        { kind: "p", text: "El Paso County, which includes Colorado Springs, had 928 reports, one third of the total, and 80 of 2-inch or larger hail. Its count rose from 17 in 2017 to 153 in 2018 and was 143 in 2023 and 92 in 2025. Weld County had 497 reports and 64 of 2-inch hail. Denver County had 151, and its two highest years were 2024, with 31, and 2023, with 29." },
        {
          kind: "ranks",
          title: "Reports of 2-inch or larger hail by county, 2010 to August 2026",
          leaders: [
            { place: "El Paso", value: 80 },
            { place: "Weld", value: 64 },
            { place: "Arapahoe", value: 31 },
          ],
          laggards: [
            { place: "Douglas", value: 7 },
            { place: "Denver", value: 9 },
            { place: "Boulder", value: 11 },
          ],
          note: "Count of NOAA Storm Events hail reports of 2 inches or larger. Adams County had 26, Jefferson 14 and Larimer 14.",
        },
        { kind: "p", text: "Six reports were of hail 4 inches or larger. The largest was 4.5 inches, at Watkins in Adams County on July 13, 2011. 4.25-inch hail fell at Deer Trail in Arapahoe County on June 10, 2010 and at Pierce in Weld County on June 12, 2017. On August 6, 2018, 4-inch hail was reported at Widefield in El Paso County. NOAA lists 38 reports that day, 30 of them in El Paso County and 13 of 2-inch or larger hail." },
        { kind: "p", text: "NICB's count of hail loss claims in ISO ClaimSearch puts four Front Range cities in the national top 10 for 2017 to 2019. Denver had 33,077 hail claims in 2017, the year of the May 8 storm, and 51,887 over the three years. Colorado Springs had 34,147 in 2018, Greeley 18,576 in 2018 and Lakewood 18,986 in 2017." },
      ],
    },
    {
      heading: "Insured losses from Front Range hailstorms",
      blocks: [
        { kind: "p", text: "RMIIA's table of Colorado's most costly hailstorms includes six storms since 2010 in the nine counties. The May 8, 2017 Denver metro storm caused $2.3 billion in insured losses. NOAA lists 34 reports of 1-inch or larger hail that day, 17 of them in Jefferson County, and nine of 2 inches or larger, including 2.75 inches at Edgewater and 2.5 inches in Denver." },
        { kind: "p", text: "The July 28, 2016 Colorado Springs storm caused $352.8 million; 39 of NOAA's 46 reports that day were in El Paso County. The June 6 and 7, 2012 Front Range storms caused $321.1 million, with 91 reports over the two days, 45 in El Paso County. The June 18 and 19, 2018 storms over north Denver and the Denver metro area caused $276.4 million, with 106 reports and 24 of 2-inch or larger hail. The September 29, 2014 Denver metro storm caused $213.3 million from 10 reports of hail up to 1.75 inches, 8 of them in Arapahoe County. The July 13, 2011 Front Range storm caused $164.8 million." },
        { kind: "quote", text: "Colorado ranks second in the US for hail claims based on data from 2017 to 2019, with policyholders filing more than 380,000 claims.", source: "Rocky Mountain Insurance Association, Rising Homeowner's Insurance Rates in Colorado, 2024" },
      ],
    },
    {
      heading: "The Marshall Fire, December 30, 2021",
      blocks: [
        { kind: "p", text: "Boulder County's damage assessment list of January 6, 2022 counts 1,084 homes destroyed and 149 damaged in the Marshall Fire. Louisville lost 550 homes and had 43 damaged, Superior lost 378 and had 58 damaged, and unincorporated Boulder County lost 156 and had 48 damaged. 17 streets lost 20 or more homes each. Saint Andrews Lane in Louisville lost 66, Arapahoe Circle in Louisville 57 and Mohawk Circle in Superior 54." },
        { kind: "p", text: "The list counts 7 commercial structures destroyed and 30 damaged. Four storefronts at 1116 and 1124 West Dillon Road in Louisville were destroyed, along with the Element Boulder hotel and a Tesla building on South Marshall Road in Superior and a structure on Coal Creek Drive in Superior. The damaged commercial structures include the Costco and Target stores on Marshall Road in Superior and the Hampton Inn, Courtyard by Marriott and La Quinta hotels on West Dillon Road in Louisville." },
        { kind: "p", text: "The Colorado Division of Insurance collected Marshall Fire claims data from homeowners insurers and analyzed 951 total-loss claims in April 2022. Incurred claim dollars on those homes totaled $1.02 billion: $466.0 million on 465 homes in Louisville, $305.2 million on 362 in Superior and $251.1 million on 124 in unincorporated Boulder County, an average of $2.03 million per home there against $1.00 million in Louisville and $843,000 in Superior. The data call did not capture rental homes covered by commercial policies or homes insured in the surplus lines market." },
        { kind: "quote", text: "At $350, estimated total underinsurance is $155 million", source: "Colorado Division of Insurance, Marshall Fire and Underinsurance, presentation to the Wildfire Matters Review Committee, July 27, 2022, for the 951 homes at a rebuilding cost of $350 per square foot" },
        { kind: "quote", text: "At $350, 639 (67%) are underinsured", source: "Colorado Division of Insurance, Marshall Fire and Underinsurance, July 27, 2022" },
      ],
    },
    {
      heading: "Other Front Range wildfires",
      blocks: [
        { kind: "p", text: "RMIIA lists five other wildfires in the nine counties since 2010 among Colorado's largest insured catastrophes. The June 2012 Waldo Canyon Fire at Colorado Springs caused $453.7 million in insured losses. The June 2013 Black Forest Fire in El Paso County caused $420.5 million from about 4,173 homeowner and auto claims; El Paso County reported 486 structures burned. The September 2010 Fourmile Canyon Fire west of Boulder burned 169 homes and caused $217.0 million. The June 2012 High Park Fire west of Fort Collins burned 259 homes and caused $113.7 million on 1,293 claims. The 2020 Cameron Peak Fire in Larimer County caused $71 million." },
        { kind: "quote", text: "Since 2017, Colorado loss ratios have been above countrywide averages, leading to yearly underwriting losses for the insurance industry.", source: "Rocky Mountain Insurance Association, Rising Homeowner's Insurance Rates in Colorado, 2024" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Reports of hail 1 inch or larger in Adams, Arapahoe, Boulder, Denver, Douglas, El Paso, Jefferson, Larimer and Weld counties per year (line), and days with at least one report of 2-inch or larger hail (bars). NOAA NCEI Storm Events Database, January 2010 to August 26, 2026.",
  lineLabel: "Reports of 1-inch or larger hail",
  barLabel: "2-inch hail days",
  unit: "",
  sources: [
    { label: "NOAA NCEI Storm Events Database", detail: "Annual detail files, 2010 to 2026 (2026 through August 26), from ncei.noaa.gov/pub/data/swdi/stormevents/csvfiles. Every Hail event of 1 inch or larger in the nine counties: date, location, coordinates and hail size. Dates are Mountain Standard Time. Yearly counts of 1-inch and 2-inch reports for 2010 to 2025 match the Storm Prediction Center's hail database (spc.noaa.gov/wcm)" },
    { label: "Boulder County, list of structures damaged or destroyed in the Marshall Fire", detail: "January 6, 2022, from assets.bouldercounty.gov. 1,233 residential addresses, aggregated by street and jurisdiction, and 37 commercial structures listed individually. Addresses geocoded with the U.S. Census Bureau batch geocoder; streets without a Census match placed with OpenStreetMap" },
    { label: "Colorado Division of Insurance, Marshall Fire claims data", detail: "April 26, 2022 news release, Division of Insurance Releases Initial Estimates of Underinsurance for Homes in the Marshall Fire (Figures 1 and 2), and the July 27, 2022 presentation to the Wildfire Matters Review Committee (leg.colorado.gov). Homeowners policies only; excludes commercial and surplus lines policies" },
    { label: "Rocky Mountain Insurance Association (RMIIA), Hail and Catastrophe Facts and Statistics", detail: "Colorado's Most Costly Hail Storms and Most Costly Catastrophes in the Rocky Mountain Region tables, rmiia.org, read from Internet Archive copies of March 11 and October 29, 2026. Insured losses in dollars of the year they occurred. Placed on the map at downtown Denver or Colorado Springs for hailstorms and near each fire's origin for wildfires" },
    { label: "NICB and RMIA reports", detail: "National Insurance Crime Bureau, 2017-2019 United States Hail Loss Claims ForeCAST (April 14, 2020), from ISO ClaimSearch, and RMIA, Rising Homeowner's Insurance Rates in Colorado (2024), both from rmiia.org via the Internet Archive" },
    { label: "Calculations", detail: "Increases compare 2010 to 2017 with 2018 to 2025. Per-home averages divide DOI incurred dollars by total-loss homes in each community. NOAA reports cover all property and do not separate commercial from residential." },
  ],
};
