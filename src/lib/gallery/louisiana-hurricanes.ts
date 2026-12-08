import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every NFIP count and dollar figure below was computed from
// louisiana_hurricane_claims.csv, which aggregates the 21,412 National Flood
// Insurance Program claims in Louisiana that OpenFEMA's NFIP Redacted Claims
// dataset (NfipClaims v3, as of November 16, 2026, downloaded December 7,
// 2026) assigns to one of 12 named tropical storms and hurricanes from 2020 to
// 2026 and to a parish (74 claims with no parish code are left out). Rows are
// one parish's claims for one storm, split into residential and commercial
// (non-residential occupancy types 4, 6, 17, 18 and 19). Paid amounts are the
// sums of amounts paid on building, contents and increased cost of compliance
// coverage. Storm dates are the most common date of loss among each storm's
// Louisiana claims. Parish locations are Census Bureau 2023 Gazetteer
// centroids. Four rows are insurer receiverships in Louisiana courts, with
// policies, estimated losses and shortfalls from Appendix D of the Louisiana
// Legislative Auditor's 2022 report and dates from Insurance Journal (November
// 15, 2021 and May 2, 2022) and Insurance Business (January 24, 2022).
// Private-market claim and payment figures (Louisiana Department of Insurance
// data calls), insolvency counts and Louisiana Citizens policy counts are
// quoted from the Legislative Auditor's reports of May 2022, October 2022 and
// January 2023; Ida insured and economic losses are quoted from Aon's 2021
// Weather, Climate and Catastrophe Insight report.

export const sample: Sample = {
  id: "louisiana-hurricanes",
  title: "Louisiana Hurricane Claims",
  tagline: "NFIP flood claims by parish and storm, with Louisiana Legislative Auditor and Aon reports",
  blurb: "21,412 National Flood Insurance Program claims in 53 Louisiana parishes from 12 tropical storms and hurricanes, 2020 to 2026, including Laura, Delta, Zeta, Ida and Francine, by parish and storm, with commercial (non-residential) claims as their own category, and four insurer receiverships after Hurricane Ida. Includes three Louisiana Legislative Auditor reports on the property insurance market, insurer insolvencies and Louisiana Citizens, and Aon's 2021 catastrophe report.",
  files: [
    "louisiana_hurricane_claims.csv",
    "lla_financial_condition_residential_property_market_2022.pdf",
    "lla_property_insurance_affordability_2023.pdf",
    "lla_residential_property_complaints_2022.pdf",
    "aon_weather_climate_catastrophe_insight_2021.pdf",
  ],
  sources: [
    { label: "NFIP flood claims by parish and storm, OpenFEMA, 2020 to 2026, and insurer receiverships", kind: "table" },
    { label: "Louisiana Legislative Auditor, Financial Condition of the Residential Property Insurance Market, 2022", kind: "pdf" },
    { label: "Louisiana Legislative Auditor, Property Insurance Affordability, 2023", kind: "pdf" },
    { label: "Louisiana Legislative Auditor, Residential Property Insurance Complaint Statistics, 2022", kind: "pdf" },
    { label: "Aon, 2021 Weather, Climate and Catastrophe Insight", kind: "pdf" },
  ],
  accent: "#0e7490",
  theme: "midnight",
  topic: "Hurricane",
  cover: "/samples/louisiana-hurricanes/cover.jpg",
};

// NFIP paid on each storm's Louisiana claims, $ millions (line), and
// commercial (non-residential) claims per storm (bars), in storm order.
const SERIES: Story["series"] = [
  ["2020-08-27", 49.2, 200], ["2020-09-22", 0.2, 12], ["2020-10-09", 74.4, 149], ["2020-10-28", 4.2, 70],
  ["2021-06-19", 14.3, 10], ["2021-08-29", 691.2, 851], ["2021-09-15", 1.0, 6],
  ["2024-06-19", 0.0, 3], ["2024-07-08", 0.0, 0], ["2024-09-11", 90.3, 119],
  ["2026-06-18", 30.1, 45], ["2026-10-09", 0.0, 0],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "louisiana-hurricanes",
  kicker: "Hurricane · Louisiana · 53 parishes · 12 storms · 2020 to 2026",
  headline: "Hurricane Ida's 14,647 NFIP flood claims in Louisiana drew $691.2 million, 72.4% of NFIP payments for the state's storms since 2020",
  dek: "The National Flood Insurance Program paid $954.9 million on 21,412 Louisiana claims from 12 tropical storms and hurricanes between August 2020 and October 2026. Hurricane Ida accounts for $691.2 million, and St. John the Baptist Parish for $374.1 million of Ida's total. Commercial (non-residential) buildings filed 1,465 claims and were paid $93.9 million, 9.8% of the total. Private insurers reported $9.8 billion paid on Ida claims of all lines by June 30, 2022, and 11 residential property insurers became insolvent between July 2021 and September 2022. Data are OpenFEMA's NFIP claims by parish and storm, with Louisiana Legislative Auditor and Aon reports.",
  dataThrough: "November 2026",
  readMinutes: 6,
  highlights: [
    { value: "$954.9M", label: "NFIP paid, 12 storms", detail: "Paid on 21,412 flood claims in 53 parishes from Hurricane Laura in August 2020 to Hurricane Isaias in October 2026; Ida, Francine, Delta and Laura account for 94.8%" },
    { value: "$691.2M", label: "Hurricane Ida", detail: "Paid on 14,647 NFIP claims in 28 parishes, 72.4% of the total; St. John the Baptist Parish had 3,573 claims and $374.1 million" },
    { value: "$93.9M", label: "Commercial claims", detail: "Paid on 1,465 claims on non-residential buildings, 9.8% of the total; $59.0 million of it from Ida and $14.4 million from Laura" },
    { value: "112,035", label: "Louisiana Citizens policies", detail: "Policies held by Louisiana Citizens in August 2022, up from 35,670 in January 2021; 5,917 of them were commercial, with $6.6 billion insured" },
  ],
  sections: [
    {
      heading: "NFIP flood claims from Louisiana storms, 2020 to 2026",
      blocks: [
        { kind: "p", text: "OpenFEMA's NFIP claims file assigns 21,412 Louisiana claims in 53 parishes to 12 named tropical storms and hurricanes from August 2020 to October 2026. The program paid $954.9 million on them for building, contents and increased cost of compliance coverage. Hurricane Ida in August 2021 accounts for $691.2 million on 14,647 claims, Hurricane Francine in September 2024 for $90.3 million on 2,030 claims, Hurricane Delta in October 2020 for $74.4 million on 2,049 claims and Hurricane Laura in August 2020 for $49.2 million on 1,222 claims." },
        { kind: "p", text: "Tropical Storm Arthur in June 2026 produced 698 claims and $30.1 million in payments, Tropical Storm Claudette in June 2021 294 claims and $14.3 million, and Hurricane Zeta in October 2020 367 claims and $4.2 million. Five other storms produced fewer than 70 claims each." },
        { kind: "chart" },
        { kind: "p", text: "Commercial buildings, the NFIP's non-residential occupancy types, filed 1,465 of the claims and were paid $93.9 million. Across all 12 storms, St. John the Baptist Parish had the most commercial payments, $19.01 million on 82 claims, followed by Jefferson Parish with $18.98 million on 289 claims and Cameron Parish with $10.52 million on 133 claims." },
        { kind: "p", text: "According to the Legislative Auditor, private property insurance policies and Louisiana Citizens policies generally do not cover flood damage, which the NFIP covers. The Louisiana Department of Insurance's claims data for all lines of insurance, as reproduced by the auditor, list 177,691 claims and $7.42 billion in paid losses for Laura, 89,451 claims and $751.0 million for Delta and 56,585 claims and $422.6 million for Zeta as of September 30, 2021, and 460,709 claims and $9.80 billion in paid losses for Ida as of June 30, 2022." },
        { kind: "quote", text: "In a span of two years, insurers have paid approximately $15.1 billion in losses for hurricane damages.", source: "Louisiana Legislative Auditor, Residential Property Insurance Complaint Statistics, May 2022" },
      ],
    },
    {
      heading: "Hurricane Ida, August 2021",
      blocks: [
        { kind: "p", text: "Ida's 14,647 NFIP claims came from 28 parishes and were paid $691.2 million. St. John the Baptist Parish had 3,573 claims and $374.1 million, 54.1% of the storm's NFIP payments. Jefferson Parish had 3,345 claims and $93.2 million, St. Tammany Parish 2,119 claims and $61.0 million and Tangipahoa Parish 1,005 claims and $53.3 million." },
        { kind: "p", text: "Commercial buildings filed 851 Ida claims and were paid $59.0 million, 8.5% of the storm's total: $43.7 million for buildings and $15.3 million for contents. St. John the Baptist Parish had $17.6 million on 76 commercial claims, Jefferson Parish $13.5 million on 200, Lafourche Parish $6.5 million on 92 and Orleans Parish $4.8 million on 117. Paid commercial claims averaged $115,237 against $66,149 for residential claims." },
        { kind: "quote", text: "The most significant was Hurricane Ida, which tied the record for the strongest Louisiana landfalling hurricane at 150 mph (240 kph).", source: "Aon, 2021 Weather, Climate and Catastrophe Insight" },
        { kind: "quote", text: "Total insured losses from Ida reached $36 billion; the third-costliest tropical cyclone on record for insurers.", source: "Aon, 2021 Weather, Climate and Catastrophe Insight" },
        { kind: "p", text: "The Legislative Auditor's complaint report counts 339,193 residential property claims from Ida, against 133,415 from Laura, and 4,025 residential property complaints to the Department of Insurance after Ida." },
      ],
    },
    {
      heading: "Laura, Delta and Zeta, 2020",
      blocks: [
        { kind: "p", text: "Cameron Parish had 528 of Laura's 1,222 NFIP claims and $37.4 million of its $49.2 million. Commercial claims made up 29.2% of Laura's NFIP payments, $14.4 million on 200 claims, and $10.2 million of that was on 91 claims in Cameron Parish." },
        { kind: "p", text: "Delta's claims, six weeks after Laura's, were concentrated in Calcasieu Parish, which had 1,324 of Delta's 2,049 NFIP claims and $50.0 million of its $74.4 million, and Rapides Parish 273 claims and $12.4 million. Zeta, in late October, produced 367 claims, with Lafourche Parish paid the most, $1.6 million. Commercial buildings received 41.8% of Zeta's $4.2 million." },
        {
          kind: "ranks",
          title: "Commercial share of NFIP payments, by storm",
          leaders: [
            { place: "Hurricane Zeta, 2020", value: 41.8 },
            { place: "Hurricane Laura, 2020", value: 29.2 },
            { place: "Tropical Storm Nicholas, 2021", value: 20.9 },
            { place: "Hurricane Francine, 2024", value: 11.3 },
          ],
          laggards: [
            { place: "Tropical Storm Claudette, 2021", value: 2.6 },
            { place: "Hurricane Delta, 2020", value: 7.6 },
            { place: "Tropical Storm Arthur, 2026", value: 7.6 },
            { place: "Hurricane Ida, 2021", value: 8.5 },
          ],
          note: "Percent of each storm's Louisiana NFIP payments made on non-residential buildings. The eight storms with 50 or more claims, 2020 to 2026.",
        },
        { kind: "p", text: "Paid commercial claims averaged $123,984 for Laura against $54,254 for residential claims, and $100,687 against $48,769 for Francine. Francine's claims were concentrated in Jefferson Parish, which had 1,058 of its 2,030 claims and $52.9 million of its $90.3 million." },
      ],
    },
    {
      heading: "Insurer insolvencies and Louisiana Citizens",
      blocks: [
        { kind: "p", text: "On November 10, 2021, the insurance commissioner filed injunctions in the 19th Judicial District Court in Baton Rouge against State National Fire Insurance Company and Access Home Insurance Company. Americas Insurance Company, with 24,000 policies and 13,000 pending Ida claims, was placed into receivership in the same court in January 2022, and the court ordered the liquidation of Lighthouse Property Insurance Corp. in late April 2022. The Legislative Auditor lists 11 residential property insurers that became insolvent between July 2021 and September 2022." },
        { kind: "quote", text: "According to LDI, while these insurance companies did have enough reinsurance for the calendar year 2020 hurricanes, six of these insurance companies became financially insolvent because they did not have adequate reinsurance to pay the claims resulting from Hurricane Ida.", source: "Louisiana Legislative Auditor, Financial Condition of the Residential Property Insurance Market, October 2022" },
        { kind: "p", text: "The auditor's table puts the Ida-related insolvencies at 125,324 policies, $1.32 billion in estimated losses, $1.10 billion in reinsurance and a $138.0 million shortfall. Southern Fidelity had the most policies, 42,357, followed by Lighthouse and Lighthouse Excalibur with 30,000, Americas with 24,000, Access Home with 19,967 and State National Fire with 9,000. Including FedNat, Gulfstream, Maison and Weston, the 11 insolvencies affected about 184,430 policies." },
        { kind: "quote", text: "Because of this, LIGA obtained approval in July 2022 to borrow up to $600 million to meet its obligations and goal of paying policyholders as timely and effectively as possible.", source: "Louisiana Legislative Auditor, Financial Condition of the Residential Property Insurance Market, October 2022" },
        { kind: "p", text: "Louisiana Citizens, the state's insurer of last resort, held 35,670 policies with about $6.7 billion insured in January 2021 and 112,035 policies with $33.3 billion insured in August 2022. Its direct written premium rose from $53.9 million in the first three quarters of 2021 to $338.8 million in the first three quarters of 2022, and it raised personal lines rates 63.1% effective January 1, 2023." },
        { kind: "quote", text: "As of August 31, 2022, there were 106,118 residential policies with a total insured value of $26.7 billion and 5,917 commercial policies with a total insured value of $6.6 billion.", source: "Louisiana Legislative Auditor, Financial Condition of the Residential Property Insurance Market, October 2022, on Louisiana Citizens" },
        { kind: "quote", text: "In addition, the IIABL survey indicated that 46 commercial property insurance companies had coverage changes, such as non-renewing all admitted business, not writing new business south of Interstate 10, and no longer providing Louisiana wind coverage.", source: "Louisiana Legislative Auditor, Financial Condition of the Residential Property Insurance Market, October 2022" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "NFIP paid on each storm's Louisiana claims, $ millions (line), and commercial (non-residential) claims per storm (bars): Laura, Beta, Delta and Zeta in 2020; Claudette, Ida and Nicholas in 2021; Alberto, Beryl and Francine in 2024; Arthur and Isaias in 2026. OpenFEMA NFIP claims as of November 16, 2026.",
  lineLabel: "NFIP paid, $ millions",
  barLabel: "Commercial claims",
  unit: "M",
  sources: [
    { label: "FEMA, OpenFEMA NFIP Redacted Claims (NfipClaims v3)", detail: "All Louisiana claims with a year of loss from 2020 that FEMA assigns to one of 12 named storms: Hurricane Laura, Tropical Storm Beta, Hurricane Delta, Hurricane Zeta, Tropical Storm Claudette, Hurricane Ida, Tropical Storm Nicholas, Tropical Storm Alberto, Hurricane Beryl, Hurricane Francine, Tropical Storm Arthur and Hurricane Isaias. Aggregated by parish and storm and split into residential and commercial (occupancy types 4, 6, 17, 18 and 19). Paid amounts are building, contents and increased cost of compliance payments. Claims FEMA does not assign to a named event, and 74 claims with no parish code, are left out. Data as of November 16, 2026" },
    { label: "Louisiana Legislative Auditor, Financial Condition of the Residential Property Insurance Market, October 2022", detail: "Louisiana Department of Insurance claims, paid losses and reserves for Laura, Delta, Zeta and Ida; the 11 insurers that became insolvent between July 2021 and September 2022, with policies, estimated losses, reinsurance, surplus and shortfall for the six tied to Ida; LIGA payments and borrowing; Louisiana Citizens policies and insured value. Quoted, and used for the policies and loss figures on the receivership rows" },
    { label: "Louisiana Legislative Auditor, Property Insurance Affordability, January 2023, and Residential Property Insurance Complaint Statistics, May 2022", detail: "Louisiana Citizens premiums and rate increases, insolvency counts, residential claims and complaints for Laura and Ida, and Department of Insurance paid losses for the 2020 and 2021 hurricanes as of December 31, 2021" },
    { label: "Aon, 2021 Weather, Climate and Catastrophe Insight", detail: "Hurricane Ida's landfall intensity and its $36 billion insured and $75 billion economic loss estimates. Quoted" },
    { label: "Insurance Journal and Insurance Business", detail: "Dates of the receivership filings for State National Fire and Access Home (November 10, 2021), the Americas Insurance receivership (reported January 24, 2022) and the Lighthouse liquidation order (reported May 2, 2022)" },
    { label: "Calculations", detail: "Parish rows are placed at Census Bureau 2023 Gazetteer parish centroids. Storm dates are the most common date of loss among each storm's Louisiana claims. Shares and averages were computed for this story; averages are over claims with a payment." },
  ],
};
