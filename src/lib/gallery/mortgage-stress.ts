import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from cfpb_mortgage_delinquency_metros.csv
// (CFPB Mortgage Performance Trends, 310 metros, quarter-end months March
// 2020 to March 2026) or is quoted from the New York Fed's Quarterly Report on
// Household Debt and Credit, 2026 Q3. "Median" is the median across metros;
// regions are the four Census regions of each metro's principal state.

export const sample: Sample = {
  id: "mortgage-stress",
  title: "U.S. Mortgage Stress",
  tagline: "CFPB delinquency data + New York Fed household debt report",
  blurb: "The share of mortgages 30 to 89 and 90 or more days late in 310 metros, quarterly from March 2020 to March 2026, from the CFPB's Mortgage Performance Trends. Read with the New York Fed's 2026 third-quarter household debt report, the map shows where serious delinquency is climbing and how far the rise has spread.",
  files: ["cfpb_mortgage_delinquency_metros.csv", "nyfed_household_debt_credit_2026q3.pdf"],
  sources: [
    { label: "CFPB Mortgage Performance Trends, 310 metros, quarterly 2020 to 2026", kind: "table" },
    { label: "New York Fed Quarterly Report on Household Debt and Credit, 2026 Q3", kind: "pdf" },
  ],
  questions: [
    "Which metros saw serious delinquency rise the most in this window?",
    "Did the Gulf South turn before or after the rest of the country?",
    "Where are early-stage delinquencies highest, and does that predict the 90+ day share?",
    "What does the New York Fed report say about foreclosures and new borrowers?",
  ],
  accent: "#1769ff",
  theme: "arctic",
  topic: "Housing",
  cover: "/samples/mortgage-stress/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2020-03", 0.8, 67], ["2020-06", 0.7, 35], ["2020-09", 0.6, 21], ["2020-12", 0.6, 10],
  ["2021-03", 0.6, 8], ["2021-06", 0.5, 13], ["2021-09", 0.5, 25], ["2021-12", 0.5, 36],
  ["2022-03", 0.5, 35], ["2022-06", 0.5, 60], ["2022-09", 0.5, 50], ["2022-12", 0.5, 56],
  ["2023-03", 0.5, 58], ["2023-06", 0.5, 78], ["2023-09", 0.6, 99], ["2023-12", 0.6, 118],
  ["2024-03", 0.6, 138], ["2024-06", 0.6, 143], ["2024-09", 0.7, 148], ["2024-12", 0.8, 127],
  ["2025-03", 0.8, 158], ["2025-06", 0.7, 127], ["2025-09", 0.8, 139], ["2025-12", 0.95, 165],
  ["2026-03", 1.0, 194],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "mortgage-stress",
  kicker: "Housing · 310 metros · 2020 to 2026",
  headline: "Serious mortgage delinquency doubled, and the Gulf South leads it",
  dek: "The share of mortgages 90 or more days late sat at a floor from 2021 to 2023 and has climbed since. By March 2026 it was rising in 194 of 310 metros, and Louisiana, Texas and Florida held most of the worst readings. Six years of CFPB delinquency data, read with the New York Fed's household debt report.",
  dataThrough: "March 2026",
  readMinutes: 5,
  highlights: [
    { value: "1.0%", label: "Median metro, 90+ days late", detail: "Share of mortgages 90 or more days delinquent in the median metro, March 2026, double the 0.5% floor of June 2021 to June 2023" },
    { value: "194", label: "Metros rising", detail: "Metros where the 90+ day share rose at least 0.2 points over the year to March 2026, the most in the series" },
    { value: "3.4%", label: "Laredo, TX", detail: "The highest 90+ day reading in the set, March 2026; another 7.0% of Laredo mortgages were 30 to 89 days late" },
    { value: "8 of 8", label: "Louisiana metros at 1.6%+", detail: "Every Louisiana metro was at 1.6% or higher in March 2026, against a national median of 1.0%" },
  ],
  sections: [
    {
      heading: "From a floor to a six-year high",
      blocks: [
        { kind: "p", text: "In March 2020 the median metro in the CFPB data had 0.8% of its mortgages 90 or more days past due. The share fell to 0.5% by June 2021 and held there for nine straight quarters, through June 2023. Then it turned: 0.6% in September 2023, 0.8% in December 2024 and 1.0% in March 2026." },
        { kind: "p", text: "The rise is broad. In March 2022, 19 of the 310 metros had at least 1.0% of mortgages seriously delinquent and none had 1.5%. By March 2026, 175 were at 1.0% or more and 64 at 1.5% or more. 288 metros were higher than four years earlier, 185 had at least doubled, and 177 were at or tied with their highest reading since March 2020." },
        { kind: "chart" },
        { kind: "p", text: "Early-stage delinquency moved with it. The median share of mortgages 30 to 89 days late was 1.0% in March 2022 and 1.85% in March 2026. That is the stage every loan passes through before it reaches 90 days." },
      ],
    },
    {
      heading: "The Gulf South and Texas lead",
      blocks: [
        { kind: "p", text: "Fifteen metros had 2.0% or more of mortgages 90 days late in March 2026. Five were in Louisiana: Baton Rouge, New Orleans, Shreveport, Houma and Lafayette. The median Louisiana metro was at 1.0% in March 2022 and 2.15% four years later." },
        { kind: "p", text: "Texas and Florida each had 9 of their 21 metros at 1.5% or more. Laredo posted the highest reading in the data, 3.4%, and 7.0% of its mortgages were 30 to 89 days late, also the highest. Other border and Permian Basin metros followed on early-stage delinquency: McAllen at 5.0%, Odessa at 4.8% and Brownsville at 4.1%. In Florida, Lakeland rose 1.2 points in a year to 2.7%, and the median Florida metro went from 0.6% in March 2022 to 1.4%." },
        {
          kind: "ranks",
          title: "Share of mortgages 90 or more days late, March 2026",
          leaders: [
            { place: "Laredo, TX", value: 3.4 },
            { place: "Odessa, TX", value: 2.8 },
            { place: "Lakeland, FL", value: 2.7 },
            { place: "Baton Rouge, LA", value: 2.6 },
            { place: "New Orleans, LA", value: 2.5 },
          ],
          laggards: [
            { place: "Boulder, CO", value: 0.2 },
            { place: "Fort Collins, CO", value: 0.2 },
            { place: "Green Bay, WI", value: 0.2 },
            { place: "San Jose, CA", value: 0.2 },
            { place: "Barnstable Town, MA", value: 0.3 },
          ],
          note: "CFPB Mortgage Performance Trends, 310 metros. Lowest readings shown as laggards; several other metros tie at 0.3%.",
        },
      ],
    },
    {
      heading: "The West barely moved",
      blocks: [
        { kind: "p", text: "By Census region, the median Southern metro was at 1.3% in March 2026, the Northeast at 1.0%, the Midwest at 0.9% and the West at 0.7%. The South and the West more than doubled from March 2022, when the West stood at 0.3%; the Northeast and the Midwest rose by two-thirds or more." },
        { kind: "p", text: "California's 25 metros had a median of 0.6%, and coastal metros such as San Jose, Santa Rosa and San Luis Obispo were at 0.3% or below in March 2026. The pattern on the map is a band of stress across the South, from the Rio Grande to the Carolinas, with the highest readings along the Gulf." },
      ],
    },
    {
      heading: "What the New York Fed sees six months later",
      blocks: [
        { kind: "p", text: "The CFPB series ends in March 2026. The New York Fed's credit panel, built on Equifax data, runs through September and shows the deterioration continuing across household debt." },
        { kind: "quote", text: "Aggregate delinquency rates worsened. As of the end of September, 5.0% of outstanding debt was in some stage of delinquency, up 0.3 percentage points from the previous quarter.", source: "New York Fed, Household Debt and Credit, 2026 Q3" },
        { kind: "quote", text: "For mortgages, the transition rate into serious delinquency worsened but remains modest by historical standards.", source: "New York Fed, Household Debt and Credit, 2026 Q3" },
        { kind: "quote", text: "About 62,000 individuals had new foreclosures on their credit reports, an increase from the previous quarter.", source: "New York Fed, Household Debt and Credit, 2026 Q3" },
        { kind: "p", text: "The report's caution matters: most metros remain below 1.5%. What has changed is the direction, and how many places share it: in March 2026 more metros were rising than at any point in six years." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Median share of mortgages 90 or more days delinquent across 310 metros (line) and the number of metros where that share rose at least 0.2 percentage points from a year earlier (bars). CFPB Mortgage Performance Trends, quarter-end months, March 2020 to March 2026.",
  lineLabel: "Median share 90+ days late",
  barLabel: "Metros rising",
  unit: "%",
  explore: [
    "Move the timeline window to 2024 and watch where the rise began",
    "Ask which metros rose the most in any window, and what they have in common",
    "Compare early-stage (30 to 89 day) and serious delinquency in the Texas border metros",
    "Zoom to the Gulf Coast and get a briefing for just those metros",
  ],
  sources: [
    { label: "CFPB Mortgage Performance Trends", detail: "Share of mortgages 30 to 89 and 90 or more days delinquent, 310 metros, quarter-end months, March 2020 to March 2026" },
    { label: "New York Fed Quarterly Report on Household Debt and Credit, 2026 Q3", detail: "Delinquency transitions, foreclosures and originations from the Consumer Credit Panel" },
  ],
};
