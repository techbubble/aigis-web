import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from fdic_bank_cre_exposure_quarterly.csv
// (one row per bank per quarter, 1Q 2019 to 3Q 2026, for the 185 FDIC-insured
// banks with at least $10 billion in assets in some quarter since 2018 and at
// least $250 million of CRE loans, built from call report data in the FDIC
// BankFind Suite API: CRE loans as a percentage of capital, construction loans
// as a percentage of capital, the noncurrent rate on CRE loans and total
// assets), or is quoted from the FDIC's Quarterly Banking Profile for the
// third quarter of 2026 or the Federal Reserve's November 2026 Financial
// Stability Report.

export const sample: Sample = {
  id: "bank-cre-exposure",
  title: "Bank Exposure to Commercial Real Estate",
  tagline: "FDIC call report data for 185 large banks + FDIC and Federal Reserve reports",
  blurb: "Commercial real estate loans relative to capital, and the share of those loans gone bad, for 185 large U.S. banks mapped at their headquarters, every quarter from 2019 to the third quarter of 2026, read with the FDIC's latest Quarterly Banking Profile and the Federal Reserve's November 2026 Financial Stability Report. It shows fewer big banks carrying heavy CRE loads and more of them carrying troubled ones, with the pressure concentrated around New York.",
  files: [
    "fdic_bank_cre_exposure_quarterly.csv",
    "fdic_quarterly_banking_profile_q3_2026.pdf",
    "federal_reserve_financial_stability_report_november_2026.pdf",
  ],
  sources: [
    { label: "CRE loans to capital and noncurrent CRE rates for 185 banks, FDIC call reports, 2019 to 2026", kind: "table" },
    { label: "FDIC Quarterly Banking Profile, third quarter 2026", kind: "pdf" },
    { label: "Federal Reserve Financial Stability Report, November 2026", kind: "pdf" },
  ],
  questions: [
    "Which large banks hold CRE loans above 300% of their capital?",
    "Where are noncurrent CRE loans highest, and how fast did they rise?",
    "How did Flagstar's CRE book change after it absorbed New York Community Bank?",
    "Which banks cut their CRE concentration the most since 2019?",
  ],
  accent: "#1769ff",
  theme: "midnight",
  topic: "National",
  cover: "/samples/bank-cre-exposure/cover.jpg",
};

// Median noncurrent rate on CRE loans across the banks (line), and the number
// of banks with 2% or more of their CRE loans noncurrent (bars).
const SERIES: Story["series"] = [
  ["2019-01", 0.2, 4], ["2019-04", 0.17, 3], ["2019-07", 0.18, 3], ["2019-10", 0.14, 2],
  ["2020-01", 0.17, 4], ["2020-04", 0.24, 6], ["2020-07", 0.3, 8], ["2020-10", 0.35, 13],
  ["2021-01", 0.37, 15], ["2021-04", 0.34, 12], ["2021-07", 0.29, 11], ["2021-10", 0.18, 7],
  ["2022-01", 0.17, 8], ["2022-04", 0.17, 7], ["2022-07", 0.15, 5], ["2022-10", 0.14, 7],
  ["2023-01", 0.16, 7], ["2023-04", 0.21, 8], ["2023-07", 0.34, 12], ["2023-10", 0.36, 15],
  ["2024-01", 0.41, 18], ["2024-04", 0.42, 20], ["2024-07", 0.46, 23], ["2024-10", 0.54, 28],
  ["2025-01", 0.56, 25], ["2025-04", 0.56, 31], ["2025-07", 0.59, 29], ["2025-10", 0.58, 22],
  ["2026-01", 0.67, 23], ["2026-04", 0.61, 20], ["2026-07", 0.61, 18],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "bank-cre-exposure",
  kicker: "National · Banks · 185 lenders · 2019 to 2026",
  headline: "Half as many big banks carry heavy commercial real estate loads, but the typical bank's troubled share has quadrupled",
  dek: "At the end of 2019, 29 of the largest U.S. banks held commercial real estate loans worth 300% or more of their capital. By the third quarter of 2026 only 14 did, after failures, mergers and years of pulling back. Over the same period the median bank's noncurrent CRE rate went from 0.14% to 0.61%, and 18 banks had at least 2% of their CRE loans in trouble. FDIC call report data for 185 banks since 2019, with the FDIC's Quarterly Banking Profile and the Federal Reserve's Financial Stability Report.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "14 banks", label: "Above 300% of capital", detail: "Banks with CRE loans at or above 300% of capital in 3Q 2026, down from 29 in 4Q 2019, out of 144 and 173 banks in the set" },
    { value: "0.61%", label: "Median noncurrent rate", detail: "The median bank's share of CRE loans 90 days or more past due or not accruing in 3Q 2026, up from 0.14% in 4Q 2019" },
    { value: "8.24%", label: "Flagstar noncurrent", detail: "Flagstar Bank's noncurrent CRE rate in 3Q 2026, the highest of any bank with CRE above 300% of capital, up from 0.07% in 1Q 2023" },
    { value: "443.9%", label: "Highest concentration", detail: "ConnectOne Bank's CRE loans as a share of capital in 3Q 2026, the highest of the 144 banks; the top four were all in New Jersey or New York" },
  ],
  sections: [
    {
      heading: "Fewer heavy lenders",
      blocks: [
        { kind: "p", text: "Bank regulators' 2006 guidance flags lenders whose commercial real estate loans reach 300% of their capital. Measured that way, using construction, multifamily and non-owner-occupied commercial property loans against total risk-based capital, 29 of the 173 banks in this set were at or above the line at the end of 2019. In the third quarter of 2026, 14 of 144 were." },
        { kind: "p", text: "Part of the drop is banks that no longer exist. Signature Bank held CRE loans worth 541.4% of its capital in early 2019 and 299.5% in its last report before it failed in March 2023. New York Community Bank, at 772.1% at the end of 2019, merged into Flagstar. The rest is banks pulling back: the median ratio was 209.6% at the end of 2019 and 197.0% in the third quarter of 2026, and Axos Bank, Amerant Bank, EagleBank, M&T Bank and TriState Capital each cut theirs by more than 115 points." },
        {
          kind: "ranks",
          title: "Change in CRE loans as a share of capital, 4Q 2019 to 3Q 2026",
          leaders: [
            { place: "Axos Bank", value: -176.3 },
            { place: "Amerant Bank", value: -147.2 },
            { place: "EagleBank", value: -131.1 },
            { place: "M&T Bank", value: -125.4 },
            { place: "TriState Capital Bank", value: -117.9 },
          ],
          laggards: [
            { place: "Capitol Federal", value: 161.7 },
            { place: "Optum Bank", value: 134.1 },
            { place: "OceanFirst Bank", value: 118.3 },
            { place: "NBH Bank", value: 104.3 },
            { place: "WaFd Bank", value: 101.9 },
          ],
          note: "Percentage-point change in CRE loans relative to capital. Flagstar is left out because its charter absorbed New York Community Bank in 4Q 2022.",
        },
      ],
    },
    {
      heading: "More loans going bad",
      blocks: [
        { kind: "p", text: "Credit quality moved the other way. The median bank's noncurrent rate on CRE loans, the share 90 days or more past due or no longer accruing interest, was 0.14% at the end of 2019. It rose to 0.37% in early 2021, fell back to 0.14% by the end of 2022 as pandemic-era problems cleared, then climbed over the next three years to 0.67% in the first quarter of 2026. It was 0.61% in the third quarter." },
        { kind: "p", text: "The number of banks with at least 2% of their CRE loans noncurrent went from 2 at the end of 2019 to 31 in the second quarter of 2025. It has since come down to 18." },
        { kind: "chart" },
        { kind: "quote", text: "The largest quarterly increases were in credit card loans (up $2.4 billion or 18 basis points to 2.99 percent) and real estate loans secured by multifamily residential properties (up $2.4 billion or 34 basis points to 1.74 percent).", source: "FDIC, Quarterly Banking Profile, third quarter 2026, on loans 30 or more days past due or in nonaccrual status" },
      ],
    },
    {
      heading: "The New York area carries the most",
      blocks: [
        { kind: "p", text: "The four banks with the highest CRE concentration in the third quarter of 2026 were all in New Jersey or New York: ConnectOne Bank at 443.9% of capital, Apple Bank at 423.6%, Provident Bank at 418.5% and OceanFirst Bank at 388.3%. Seven of the 14 banks above 300% were in the two states." },
        { kind: "p", text: "Flagstar Bank, which absorbed New York Community Bank at the end of 2022, shows both trends at once. Its CRE loans fell from 490.7% of capital in the first quarter of 2023 to 322.1% in the third quarter of 2026, while its noncurrent CRE rate went from 0.07% to 8.24%. Banc of California, at 5.20%, and EagleBank, at 4.75%, had the next-highest noncurrent rates among banks with CRE above 100% of capital." },
        { kind: "p", text: "Some of the highest noncurrent rates sit at large banks for which CRE is a small business: HSBC Bank USA's was 18.50%, State Street's 12.82% and Goldman Sachs Bank USA's 7.07%, but their CRE loans were 6.3%, 10.8% and 22.6% of capital." },
      ],
    },
    {
      heading: "Prices steady, refinancing ahead",
      blocks: [
        { kind: "p", text: "The Federal Reserve's November 2026 Financial Stability Report describes a market that has stopped falling but still faces a wall of maturities." },
        { kind: "quote", text: "Aggregate CRE prices measured in inflation-adjusted terms have been fairly stable since the previous report (figure 1.13).", source: "Federal Reserve, Financial Stability Report, November 2026" },
        { kind: "quote", text: "A substantial volume of non-agency commercial mortgage-backed securities (CMBS) debt is set to mature in late 2026, and, if borrowers face difficulties in refinancing, potential forced property sales could occur and push prices lower.", source: "Federal Reserve, Financial Stability Report, November 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Median noncurrent rate on CRE loans across the banks in the set (line), and the number of banks with 2% or more of their CRE loans noncurrent (bars). FDIC call report data, 1Q 2019 to 3Q 2026; between 144 and 179 banks per quarter.",
  lineLabel: "Median noncurrent CRE rate",
  barLabel: "Banks at 2% or more noncurrent",
  unit: "%",
  explore: [
    "Move the timeline from 2023 to 2026 and watch noncurrent CRE rates rise around New York",
    "Ask which banks held CRE loans above 300% of capital in the third quarter of 2026",
    "Compare Flagstar with Valley National and Dime since 2022",
    "Look at the third quarter of 2026 and find the banks with the most CRE loans in trouble",
  ],
  sources: [
    { label: "FDIC BankFind Suite API, institution financials", detail: "Quarterly call report data, 1Q 2018 to 3Q 2026, for FDIC-insured banks with at least $3 billion in assets in a quarter; the set keeps the 185 banks that reached $10 billion in some quarter and held at least $250 million in CRE loans. Branches of foreign banks, which do not report capital, are left out" },
    { label: "Definitions", detail: "CRE loans are construction and land development, multifamily, and non-owner-occupied nonfarm nonresidential loans (FDIC fields LNRECONS, LNREMULT, LNRENROT). Capital is total risk-based capital, or Tier 1 capital plus the allowance for loan losses for banks using the community bank leverage ratio. The noncurrent rate is noncurrent loans in the same three categories over their total" },
    { label: "Mapping", detail: "Banks are placed at their headquarters in FDIC records and named as they reported in each quarter, so a bank that moved or was renamed appears at its old location before the change" },
    { label: "FDIC Quarterly Banking Profile, third quarter 2026, and Federal Reserve Financial Stability Report, November 2026", detail: "Quoted for national context" },
  ],
};
