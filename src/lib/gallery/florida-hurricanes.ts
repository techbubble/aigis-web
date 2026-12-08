import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from florida_hurricane_claims_by_county.csv
// or is quoted from the story's PDFs. The CSV holds three public datasets,
// each row placed at the county's Census 2024 Gazetteer internal point:
// - Florida Office of Insurance Regulation (OIR) catastrophe data call claim
//   counts by county, all lines of business, for Irma (as of November 9,
//   2020, 65 counties), Michael (December 13, 2019, 14 counties), Ian (March
//   4, 2025), Nicole (June 16, 2023), Idalia (November 16, 2023), Helene (June
//   10, 2025), Milton (December 9, 2025) and Isaias (November 6, 2026), the
//   top 20 counties each, from floir.gov;
// - FEMA OpenFEMA NFIP Redacted Claims v3 (as of November 16, 2026), Florida
//   claims tagged to ten hurricanes from Irma (2017) to Isaias (2026), summed
//   by county and split into non-residential occupancies (codes 4, 6, 17, 18
//   and 19) and residential; paid is building, contents and ICC payments;
// - Citizens Property Insurance Corporation Detail by County reports,
//   December 31, 2017 to 2025 and November 30, 2026: policies in force, and
//   commercial residential plus commercial non-residential policies and
//   exposure, by county.
// Statewide figures by line of business are quoted from OIR's catastrophe
// claims data pages (captured to PDF on December 7, 2026), OIR's Hurricane
// Isaias page and OIR's November 2019 Hurricane Michael data call report.
// Industry loss estimates are quoted from Aon's 2025 Climate and Catastrophe
// Insight.

export const sample: Sample = {
  id: "florida-hurricanes",
  title: "Florida Hurricane Claims",
  tagline: "OIR claims by county, NFIP commercial flood claims and Citizens policies, Irma to Isaias",
  blurb: "Insured claims by county for every Florida hurricane data call from Irma in 2017 to Isaias in 2026, from the Florida Office of Insurance Regulation; NFIP non-residential and residential flood claims and payments by county for ten hurricanes; and Citizens Property Insurance policies in force by county, including commercial residential and commercial non-residential policies, from 2017 to 2026. Includes OIR claims reports by line of business and Aon's 2025 Climate and Catastrophe Insight.",
  files: [
    "florida_hurricane_claims_by_county.csv",
    "florida_oir_catastrophe_claims_data.pdf",
    "florida_oir_hurricane_isaias_claims_2026.pdf",
    "florida_oir_hurricane_michael_data_call_2019.pdf",
    "aon_climate_catastrophe_insight_2025.pdf",
  ],
  sources: [
    { label: "Hurricane claims by county (OIR), NFIP flood claims by county (FEMA) and Citizens policies by county, 2017 to 2026", kind: "table" },
    { label: "Florida OIR Catastrophe Claims Data, Irma to Milton", kind: "pdf" },
    { label: "Florida OIR Hurricane Isaias Claims Data, November 2026", kind: "pdf" },
    { label: "Florida OIR Hurricane Michael Data Call, November 2019", kind: "pdf" },
    { label: "Aon 2025 Climate and Catastrophe Insight", kind: "pdf" },
  ],
  accent: "#1769ff",
  theme: "midnight",
  topic: "Hurricane",
  cover: "/samples/florida-hurricanes/cover.jpg",
};

// NFIP payments on non-residential buildings and contents in Florida for each
// hurricane, million dollars (line), and the number of non-residential claims
// (bars). Claims with a Florida county code; Isaias as of November 16, 2026.
const SERIES: Story["series"] = [
  ["2017-09", 152.5, 2645], ["2018-10", 21.7, 285], ["2020-09", 14.6, 286],
  ["2022-09", 284.8, 2689], ["2022-11", 5.3, 145], ["2023-08", 15.9, 233],
  ["2024-08", 6.0, 75], ["2024-09", 296.2, 2439], ["2024-10", 89.3, 1192],
  ["2026-10", 0.7, 42],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "florida-hurricanes",
  kicker: "Hurricane · Florida · 67 counties · Irma to Isaias · 2017 to 2026",
  headline: "NFIP paid $296.2 million on Helene's non-residential flood claims in Florida, the most of ten hurricanes from Irma to Isaias",
  dek: "Hurricane Ian produced 283,003 insured claims in Lee County alone, and Milton 74,851 in Hillsborough County two years later. Statewide, insurers reported 32,850 commercial property claims from Ian and 23,901 from Milton, with $1.03 billion incurred on Milton's. NFIP payments on non-residential buildings reached $296.2 million for Helene and $284.8 million for Ian. Citizens Property Insurance held 13,532 commercial policies at the end of 2023 and 3,768 on November 30, 2026. Data are OIR county claim counts, FEMA NFIP claims and Citizens county reports.",
  dataThrough: "November 2026",
  readMinutes: 7,
  highlights: [
    { value: "$296.2M", label: "Helene NFIP non-residential", detail: "NFIP payments on 2,439 Florida non-residential flood claims from Hurricane Helene, the most of the ten hurricanes from Irma to Isaias; $135.4 million of it in Pinellas County" },
    { value: "283,003", label: "Ian claims, Lee County", detail: "Insured claims across all lines of business in Lee County from Hurricane Ian as of March 4, 2025, the most for any county in OIR's data calls since 2017" },
    { value: "23,901", label: "Milton commercial property", detail: "Statewide commercial property claims from Hurricane Milton, with $1,028,401,242 incurred and 47.5% closed as of December 9, 2025, against 94.0% of homeowners claims" },
    { value: "-72.2%", label: "Citizens commercial policies", detail: "Citizens commercial residential and non-residential policies in force fell from 13,532 on December 31, 2023 to 3,768 on November 30, 2026; their exposure fell from $108.8 billion to $9.6 billion" },
  ],
  sections: [
    {
      heading: "Insured claims by county, Irma to Isaias",
      blocks: [
        { kind: "p", text: "The Florida Office of Insurance Regulation requires insurers to report claims by county after each hurricane. For Irma, which reached Florida on September 10, 2017, Miami-Dade County had 152,201 claims across all lines, Collier 112,957, Broward 103,023 and Lee 102,319 as of November 9, 2020. For Michael in October 2018, Bay County had 95,184 claims as of December 13, 2019, followed by Jackson at 14,834 and Leon at 10,569." },
        { kind: "p", text: "Ian produced the largest county count in the series: 283,003 claims in Lee County as of March 4, 2025, with 213,849 closed with payment and 57,105 closed without payment. Charlotte County had 107,303 and Sarasota 80,977. OIR put Ian's statewide estimated insured losses at $22,235,966,358, against $20,674,792,954 for Irma." },
        { kind: "p", text: "Helene and Milton reached Florida 13 days apart in 2024. Pinellas County had 53,460 Helene claims as of June 10, 2025 and 55,848 Milton claims as of December 9, 2025. Hillsborough had 18,881 from Helene and 74,851 from Milton, the most of any county for that storm. Manatee had 38,535 Milton claims and Sarasota 31,786." },
        { kind: "quote", text: "The second storm, Hurricane Milton, narrowly avoided a much greater catastrophe for western Florida by tracking just south of Tampa Bay. Nevertheless, impacts from flooding, storm surge, wind, and even several strong tornadoes generated approximately $35 billion in economic losses and $20 billion in insured losses.", source: "Aon, 2025 Climate and Catastrophe Insight" },
        { kind: "p", text: "Isaias reached the Panhandle on October 9, 2026. As of November 6, 2026, Santa Rosa County had 31,664 claims, of which 13,681 were open, and Escambia County 21,119, with 8,276 open. Okaloosa had 6,515 and Walton 2,662." },
      ],
    },
    {
      heading: "Commercial property and commercial residential claims",
      blocks: [
        { kind: "p", text: "OIR reports statewide claims by line of business. Irma produced 62,949 commercial property claims and 11,013 commercial residential claims out of 1,125,588 in all. Ian produced 32,850 commercial property claims and 4,168 commercial residential claims out of 789,066; 79.8% of the commercial property claims were closed by March 4, 2025, against 95.2% of homeowners claims." },
        { kind: "p", text: "For Michael, insurers had paid $1,832,328,005 on commercial property claims by October 25, 2019, 25.9% of the storm's $7,074,466,502 in paid losses. Homeowners claims were paid $3,350,453,369." },
        { kind: "quote", text: "Hurricane Irma produced over one million claims, costing more than $10.8 billion with an average claims cost of $10,800. Conversely, Hurricane Michael, with 149,448 claims, produced more than $7 billion in paid with an average claims cost of $62,661.", source: "Florida OIR, Hurricane Michael Data Call, November 12, 2019" },
        { kind: "p", text: "Milton's 23,901 commercial property claims carried $1,028,401,242 in incurred losses, out of $5,615,415,911 for all lines; 47.5% of them were closed as of December 9, 2025. Helene's 7,137 commercial property claims carried $708,838,483, more than its homeowners line at $437,056,807, and 42.7% were closed as of June 10, 2025. For Isaias, insurers reported 2,828 commercial property claims with $38,933,094 incurred and 450 commercial residential claims with $4,213,590 as of November 6, 2026; 15.6% of the commercial property claims were closed." },
      ],
    },
    {
      heading: "NFIP non-residential flood claims",
      blocks: [
        { kind: "p", text: "FEMA's National Flood Insurance Program claims records separate non-residential buildings from homes. Across the ten hurricanes from Irma to Isaias, Helene's 2,439 non-residential claims in Florida were paid $296.2 million and Ian's 2,689 claims $284.8 million. Irma's 2,645 were paid $152.5 million and Milton's 1,192 $89.3 million." },
        { kind: "chart" },
        { kind: "p", text: "Lee County's 1,318 non-residential claims from Ian were paid $182.4 million, the largest county total for any storm, and Collier's 720 were paid $63.2 million. Pinellas County's 853 Helene claims were paid $135.4 million, followed by Sarasota at $39.8 million and Manatee at $29.5 million. Monroe County accounted for 949 of Irma's non-residential claims and $66.8 million of its payments." },
        { kind: "p", text: "Residential NFIP payments were larger: $6.21 billion on 52,237 Helene claims, $4.59 billion on 44,872 Ian claims and $1.13 billion on 20,475 Milton claims. Pinellas County's Helene residential claims were paid $3.10 billion and Lee County's Ian residential claims $3.21 billion. As of November 16, 2026, FEMA listed 42 non-residential and 442 residential Isaias claims in Florida." },
        { kind: "quote", text: "Together, they were responsible for approximately $37.5 billion in losses to private and public entities, including the National Flood Insurance Program (NFIP).", source: "Aon, 2025 Climate and Catastrophe Insight, on Hurricanes Milton and Helene" },
      ],
    },
    {
      heading: "Citizens Property Insurance policies in force",
      blocks: [
        { kind: "p", text: "Citizens Property Insurance Corporation held 440,406 policies at the end of 2017, 1,145,811 at the end of 2022 and 1,228,718 at the end of 2023. It held 395,337 at the end of 2025 and 196,179 on November 30, 2026, 84.0% fewer than at the end of 2023." },
        { kind: "p", text: "Its commercial residential and commercial non-residential policies went from 9,753 at the end of 2017 to 4,830 at the end of 2021, then to 13,532 at the end of 2023, with $108.8 billion of exposure. On November 30, 2026 there were 3,768, with $9.6 billion of exposure. Miami-Dade County held 3,488 of the commercial policies at the end of 2023, with $28.7 billion of exposure, and 879 in November 2026." },
        {
          kind: "ranks",
          title: "Change in Citizens commercial policies in force, Dec. 2023 to Nov. 2026",
          leaders: [
            { place: "Hillsborough", value: -81.9 },
            { place: "Volusia", value: -80.4 },
            { place: "Collier", value: -79.9 },
            { place: "St. Lucie", value: -78.5 },
          ],
          laggards: [
            { place: "Monroe", value: -45.7 },
            { place: "Escambia", value: -60.9 },
            { place: "Walton", value: -63.6 },
            { place: "Okaloosa", value: -64.7 },
          ],
          note: "Percent change in commercial residential and commercial non-residential policies, 18 counties with at least 100 such policies on December 31, 2023. All 18 fell.",
        },
        { kind: "p", text: "Pinellas County, where Helene and Milton produced 109,308 claims between them, had 118,619 Citizens policies at the end of 2023 and 14,502 on November 30, 2026. Hillsborough went from 69,202 to 3,834." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "NFIP payments on Florida non-residential flood claims for each hurricane, million dollars (line), and the number of non-residential claims (bars): Irma, Michael, Sally, Ian, Nicole, Idalia, Debby, Helene, Milton and Isaias. FEMA OpenFEMA NFIP Redacted Claims v3 as of November 16, 2026; claims with a Florida county code. Isaias claims were still being filed.",
  lineLabel: "NFIP non-residential paid, $ million",
  barLabel: "Non-residential claims",
  unit: "M",
  sources: [
    { label: "Florida Office of Insurance Regulation, Catastrophe Claims Data and Reporting", detail: "Claims by county, all lines of business, from OIR's catastrophe data calls: Irma (65 counties, as of November 9, 2020), Michael (14 counties, December 13, 2019; Hamilton and Suwannee withheld as trade secrets) and the top 20 counties for Ian, Nicole, Idalia, Helene, Milton and Isaias. Statewide claims and incurred losses by line of business, including commercial property and commercial residential. The floir.gov pages were captured to PDF on December 7, 2026. OIR's county tables cover all lines, so county figures are not split by line. Data are unaudited insurer filings" },
    { label: "Florida Office of Insurance Regulation, Hurricane Michael Data Call, November 12, 2019", detail: "Claims and paid losses by line of business as of October 25, 2019, and the Irma comparison" },
    { label: "FEMA, OpenFEMA NFIP Redacted Claims v3", detail: "Florida claims with a flood event of Hurricane Irma, Michael, Sally, Ian, Nicole, Idalia, Debby, Helene, Milton or Isaias (2026), as of November 16, 2026, summed by county. Non-residential is occupancy types 4, 6, 17, 18 and 19. Paid is building, contents and increased cost of compliance payments. 54 claims without a county code are left out" },
    { label: "Citizens Property Insurance Corporation, Detail by County", detail: "Policies in force, building count and exposure by account and county at December 31, 2017 to 2025 and November 30, 2026. Commercial is the CR (commercial residential) and CNR (commercial non-residential) policy types. Reports exclude takeouts" },
    { label: "Aon, 2025 Climate and Catastrophe Insight", detail: "Economic and insured loss estimates for Helene and Milton, quoted" },
    { label: "Calculations", detail: "Rows are placed at each county's Census 2024 Gazetteer internal point. County sums, percentages and changes were computed for this story. OIR county figures come from different reporting dates for each storm and are not statewide totals" },
  ],
};
