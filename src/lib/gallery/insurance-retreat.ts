import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from fio_homeowners_insurance_metros.csv
// (Treasury FIO ZIP-level homeowners metrics, 2018 to 2022, aggregated to
// metro and micro areas as the median across each area's ZIP codes) or
// fema_nfip_paid_claims_counties.csv (OpenFEMA NFIP claims with a payment,
// summed by county and month of loss, county-months with 10 or more paid
// claims), or is quoted from Treasury's January 2025 report. Florida is left
// out of the premium file because Treasury says its data there is limited;
// Texas nonrenewal rates are blank because Texas insurers did not report them.

export const sample: Sample = {
  id: "insurance-retreat",
  title: "The Homeowners Insurance Squeeze",
  tagline: "Treasury FIO premiums + FEMA NFIP flood claims",
  blurb: "Premiums per policy, nonrenewal rates, claim frequency and loss ratios for 856 metro and micro areas from Treasury's ZIP-level homeowners insurance data, 2018 to 2022, alongside FEMA flood insurance claims by county through November 2026. Read with Treasury's report on climate risk and homeowners insurance, the map shows where coverage got more expensive, where it got harder to keep, and where disasters sent the bills.",
  files: ["fio_homeowners_insurance_metros.csv", "fema_nfip_paid_claims_counties.csv", "treasury_fio_homeowners_insurance_markets_2018_2022.pdf"],
  sources: [
    { label: "Treasury FIO homeowners insurance metrics, 856 metro and micro areas, 2018 to 2022", kind: "table" },
    { label: "FEMA NFIP paid flood claims, 833 counties, monthly 2018 to 2026", kind: "table" },
    { label: "Treasury FIO, Analyses of U.S. Homeowners Insurance Markets, 2018-2022 (January 2025)", kind: "pdf" },
  ],
  questions: [
    "Where did premiums rise the most in this window, and what disasters hit those places?",
    "Which areas saw nonrenewals jump, and did premiums rise there too?",
    "Which hurricanes produced the most flood claims, and in which counties?",
    "What does Treasury's report say about residual markets and Florida?",
  ],
  accent: "#1769ff",
  theme: "arctic",
  topic: "Housing",
  cover: "/samples/insurance-retreat/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2018 Q1", 39.8, 3941], ["2018 Q2", 54.9, 2085], ["2018 Q3", 48.8, 17432], ["2018 Q4", 62.8, 5052],
  ["2019 Q1", 44.1, 3307], ["2019 Q2", 50.1, 6243], ["2019 Q3", 65.4, 13628], ["2019 Q4", 41.8, 775],
  ["2020 Q1", 34.7, 883], ["2020 Q2", 48.5, 2804], ["2020 Q3", 41.2, 11076], ["2020 Q4", 36.4, 5858],
  ["2021 Q1", 41.0, 1438], ["2021 Q2", 62.5, 4652], ["2021 Q3", 59.6, 24210], ["2021 Q4", 50.0, 1308],
  ["2022 Q1", 37.3, 381], ["2022 Q2", 47.7, 702], ["2022 Q3", 123.3, 40474], ["2022 Q4", 48.8, 3231],
  ["2023 Q1", 57.9, 1085], ["2023 Q2", 76.9, 3411], ["2023 Q3", 64.5, 7790], ["2023 Q4", 40.3, 1778],
  ["2024 Q1", 45.6, 2582], ["2024 Q2", 66.0, 3406], ["2024 Q3", 120.3, 59206], ["2024 Q4", 72.8, 17142],
  ["2025 Q1", 64.8, 2809], ["2025 Q2", 65.7, 2131], ["2025 Q3", 67.8, 1937], ["2025 Q4", 63.8, 1204],
  ["2026 Q1", 76.5, 431], ["2026 Q2", 45.1, 1524], ["2026 Q3", 42.9, 1930],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "insurance-retreat",
  kicker: "Housing · 856 metro and micro areas · 833 counties · 2018 to 2026",
  headline: "Wildfire country paid more, and the hurricane coast got dropped",
  dek: "Treasury's ZIP-level data show homeowners premiums rising fastest in California and Colorado from 2018 to 2022, while nonrenewals spiked along the Carolina and Louisiana coasts. FEMA flood claims show where the flood bill landed: $21.1 billion since 2018, two-thirds of it in Florida.",
  dataThrough: "2022 for premiums, November 2026 for flood claims",
  readMinutes: 6,
  highlights: [
    { value: "+56%", label: "Redding, CA premiums", detail: "Change in the median premium per policy from 2018 to 2022, the largest of 362 metros in Treasury's data outside Florida" },
    { value: "8.04%", label: "Charleston, SC nonrenewals", detail: "Share of policies not renewed in 2022, up from 1.63% in 2018 and the highest of 856 metro and micro areas" },
    { value: "68", label: "Areas at 2%+ nonrenewals", detail: "Metro and micro areas with a median nonrenewal rate of 2% or more in 2022, up from 22 in 2020" },
    { value: "$21.1B", label: "Flood claims paid", detail: "NFIP payments in county-months with 10 or more paid claims, January 2018 to November 2026; 67% went to Florida" },
  ],
  sections: [
    {
      heading: "Wildfire country saw the steepest increases",
      blocks: [
        { kind: "p", text: "Across 856 metro and micro areas, the median premium per policy rose 5.3% from 2018 to 2022 in Treasury's data. The spread was wide: 57 areas rose 20% or more, while 149 ended lower than they started." },
        { kind: "p", text: "The West led. Its median area rose 13.4%, against 6.7% in the Midwest, 3.3% in the South and 3.0% in the Northeast. California's 34 areas had a median increase of 24.3% and Colorado's 16 areas 21.8%. Among metros, Redding (+56.0%) and Santa Rosa (+53.2%), both in Northern California, rose the most; the micro area of Clearlake, California rose 57.3%." },
        { kind: "quote", text: "California had the largest number of average acres burned and the most residences destroyed due to wildfires of any state within the United States.", source: "Treasury FIO, Analyses of U.S. Homeowners Insurance Markets, 2018-2022" },
        {
          kind: "ranks",
          title: "Change in median premium per policy, 2018 to 2022",
          leaders: [
            { place: "Redding, CA", value: 56.0 },
            { place: "Santa Rosa, CA", value: 53.2 },
            { place: "Madera, CA", value: 37.5 },
            { place: "Santa Maria, CA", value: 37.0 },
            { place: "Napa, CA", value: 35.4 },
          ],
          laggards: [
            { place: "Brownsville, TX", value: -13.2 },
            { place: "Myrtle Beach, SC", value: -10.8 },
            { place: "Charleston, SC", value: -10.4 },
            { place: "Enid, OK", value: -9.7 },
            { place: "Hilton Head Island, SC", value: -9.5 },
          ],
          note: "Percent change. Treasury FIO ZIP-level data, median across each metro's ZIP codes; 362 metros, Florida excluded.",
        },
      ],
    },
    {
      heading: "On the coast, the squeeze came as nonrenewals",
      blocks: [
        { kind: "p", text: "Price is one lever; refusing to renew is another. The median area's nonrenewal rate fell from 0.74% in 2018 to 0.54% in 2020, then climbed to 0.87% in 2022, the highest of the five years. The number of areas at 2% or more went from 22 in 2020 to 68 in 2022." },
        { kind: "p", text: "The jumps were concentrated on the hurricane coast. Charleston, South Carolina went from 1.63% in 2018 to 8.04% in 2022, Hilton Head Island reached 6.78%, and Morgan City, Louisiana rose from 0.31% to 6.61%. New Orleans went from 0.36% to 3.79% and Lafayette from 0.47% to 3.42%. The median South Carolina area nearly tripled, from 0.73% to 2.1%. Three of the five metros with the largest premium declines were the same South Carolina coastal metros: there the pullback showed up in coverage rather than price, though the data cannot show which policies were dropped." },
        { kind: "p", text: "In places, losses ran far ahead of premiums. Paid loss ratios, claims paid as a share of premium, reached 1,489% in DeRidder, Louisiana in 2020 and 1,016% in Lake Charles in 2021. Areas in the top quarter by average loss ratio over the five years saw a median premium increase of 8.4%, against 4.3% in the bottom quarter." },
        { kind: "quote", text: "The average paid loss ratio for Louisiana was the highest of the states in the region due to Hurricane Ida in 2021, the second most severe (in terms of insured losses) hurricane to strike Louisiana, behind only Hurricane Katrina.", source: "Treasury FIO, Analyses of U.S. Homeowners Insurance Markets, 2018-2022" },
        { kind: "quote", text: "Between 2018 and 2022, the total number of residential policies in residual markets increased over 50 percent to more than 2.7 million policies, with the growth primarily in three states: California, Florida, and Louisiana.", source: "Treasury FIO, Analyses of U.S. Homeowners Insurance Markets, 2018-2022" },
      ],
    },
    {
      heading: "Flood is a separate bill, and Florida pays most of it",
      blocks: [
        { kind: "p", text: "Most homeowners policies do not cover flood, and most people who buy flood insurance buy it from FEMA's National Flood Insurance Program. Its claims show where water did the damage. From January 2018 to November 2026, county-months with 10 or more paid claims account for 258,278 claims and $21.1 billion in payments. Florida took 67.1% of the dollars; Texas and Louisiana 6.6% each." },
        { kind: "chart" },
        { kind: "p", text: "Two storms dominate. Hurricane Ian produced 23,635 paid claims and $3.38 billion in Lee County, Florida alone in September 2022, the largest county-month in the set. Hurricane Helene paid $6.78 billion across 59 counties in six states in 2024, led by Pinellas County, Florida with 21,674 claims and $3.24 billion. 2024 was the costliest year in the data at $8.72 billion, followed by 2022 at $5.20 billion." },
        { kind: "p", text: "Average payments jumped with the big storms: $123,300 per claim in the third quarter of 2022 and $120,300 in the third quarter of 2024, against $34,700 to $76,900 in every other quarter through September 2026." },
      ],
    },
    {
      heading: "What the map leaves out",
      blocks: [
        { kind: "p", text: "Treasury's data call covered most of the private market but not all of it, and it ends in 2022. It excludes residual market plans, surplus lines insurers and flood coverage, and Texas insurers did not report nonrenewals, so Texas areas carry premiums but no nonrenewal rate here. Florida is left off the premium layer entirely." },
        { kind: "quote", text: "The PCMI Data Call contains relatively limited data on the Florida insurance market.", source: "Treasury FIO, Analyses of U.S. Homeowners Insurance Markets, 2018-2022" },
        { kind: "p", text: "That gap matters because Florida is where the flood claims concentrate, and where Treasury's report says the state's residual insurer, Florida Citizens, increased its HO-3 policies by over 300 percent, to 585,411 in 2022. The premium layer shows where private coverage got costlier or scarcer through 2022; the flood layer shows the disasters that kept arriving after it." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Average paid NFIP flood claim in thousands of dollars (line) and the number of paid claims (bars), by quarter of loss, for county-months with 10 or more paid claims. OpenFEMA NFIP redacted claims, January 2018 to September 2026; the latest quarters may still be incomplete.",
  lineLabel: "Average paid claim, $ thousands",
  barLabel: "Paid flood claims",
  unit: "K",
  explore: [
    "Move the timeline window to 2022 and compare nonrenewals in the Carolinas with flood claims from Hurricane Ian",
    "Ask which areas had the largest premium increases, and what disasters hit them",
    "Switch on wildfire or hurricane tracks as outside context",
    "Zoom to the Gulf Coast and get a briefing on premiums, nonrenewals and flood claims",
  ],
  sources: [
    { label: "Treasury Federal Insurance Office, Supporting Underlying Metrics", detail: "ZIP-level premiums per policy, nonrenewal, claim frequency and loss ratio, 2018 to 2022, aggregated to 856 metro and micro areas" },
    { label: "FEMA OpenFEMA, NFIP Redacted Claims", detail: "Claims with a payment, by county and month of loss, January 2018 to November 2026" },
    { label: "Treasury FIO, Analyses of U.S. Homeowners Insurance Markets, 2018-2022", detail: "January 2025 report on climate-related risk, cost and availability of homeowners insurance" },
  ],
};
