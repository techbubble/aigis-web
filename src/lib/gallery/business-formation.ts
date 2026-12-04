import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from census_bfs_state_business_applications.csv
// (Census Bureau Business Formation Statistics, seasonally adjusted, summed
// to quarters) or is quoted from the three reports in the sample.

export const sample: Sample = {
  id: "business-formation",
  title: "The New Business Boom",
  tagline: "Census Business Formation Statistics + Census and Fed research",
  blurb: "Business applications and high-propensity applications for all 50 states and D.C., quarterly from 2018 to September 2026, from the Census Bureau's Business Formation Statistics, read with the Bureau's latest monthly release and Federal Reserve research on the pandemic surge. Select any window and Telligis shows which states filed the most, how far they ran above 2019, and what the research says about why.",
  files: [
    "census_bfs_state_business_applications.csv",
    "census_bfs_release_october_2026.pdf",
    "kansas_city_fed_business_applications_surge_2020.pdf",
    "decker_haltiwanger_surging_business_formation_2022_main_text.pdf",
  ],
  sources: [
    { label: "Census Bureau Business Formation Statistics, 50 states and D.C., quarterly 2018 to 2026", kind: "table" },
    { label: "Census Bureau Business Formation Statistics release, October 2026", kind: "pdf" },
    { label: "Federal Reserve Bank of Kansas City, U.S. Business Applications Surge in the Face of COVID-19", kind: "pdf" },
    { label: "Decker and Haltiwanger, Surging Business Formation in the Pandemic", kind: "pdf" },
  ],
  questions: [
    "Which states had the most business applications per resident in this window?",
    "Did the 2020 surge fade anywhere, and where did it keep growing?",
    "How do high-propensity applications compare with all applications by region?",
    "What did the research say caused the pandemic surge?",
  ],
  accent: "#10c45c",
  theme: "arctic",
  topic: "Trade",
  cover: "/samples/business-formation/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2018-03", 0.5, 0], ["2018-06", 1.0, 0], ["2018-09", -0.2, 0], ["2018-12", -0.4, 0],
  ["2019-03", -1.6, 0], ["2019-06", 0.7, 0], ["2019-09", -1.1, 0], ["2019-12", 1.9, 0],
  ["2020-03", -5.5, 0], ["2020-06", -8.0, 0], ["2020-09", 39.7, 5], ["2020-12", 17.5, 0],
  ["2021-03", 36.9, 2], ["2021-06", 41.3, 5], ["2021-09", 31.2, 0], ["2021-12", 35.1, 0],
  ["2022-03", 29.6, 1], ["2022-06", 29.7, 2], ["2022-09", 28.6, 1], ["2022-12", 30.7, 1],
  ["2023-03", 35.7, 2], ["2023-06", 37.5, 2], ["2023-09", 39.1, 3], ["2023-12", 42.5, 4],
  ["2024-03", 33.6, 2], ["2024-06", 26.9, 3], ["2024-09", 28.1, 2], ["2024-12", 30.9, 5],
  ["2025-03", 23.4, 3], ["2025-06", 29.0, 4], ["2025-09", 26.8, 5], ["2025-12", 27.4, 8],
  ["2026-03", 35.2, 6], ["2026-06", 37.3, 10], ["2026-09", 39.3, 18],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "business-formation",
  kicker: "Trade · 50 states and D.C. · 2018 to 2026",
  headline: "The new business boom kept growing. Likely employers did not.",
  dek: "Americans filed 5.67 million business applications in 2025, 61.2% more than in 2019, and the third quarter of 2026 set a new record. Applications with a high propensity to become employers have not grown since 2021, and their share of the total fell from 37.6% to 27.1%. Census Bureau Business Formation Statistics for every state, quarterly since 2018, read with Census Bureau and Federal Reserve research.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "1.64 million", label: "Record quarter", detail: "Business applications in the third quarter of 2026, summed across states, 86.4% above the 2019 quarterly average" },
    { value: "+81.2%", label: "2026 vs 2019", detail: "Applications January to September 2026 vs the same months of 2019; high-propensity applications +35.1%" },
    { value: "27.1%", label: "Likely employers' share", detail: "High-propensity share of all applications, third quarter of 2026, down from 37.6% in 2019" },
    { value: "181.4", label: "Florida per 1,000", detail: "Applications per 1,000 residents, January 2020 to September 2026, highest outside Wyoming and Delaware" },
  ],
  sections: [
    {
      heading: "A surge nobody expected",
      blocks: [
        { kind: "p", text: "In the second quarter of 2020 the 50 states and D.C. together logged 911,921 seasonally adjusted business applications, close to the 2019 quarterly average of 879,399. In the third quarter the total jumped to 1,463,454. Every state was above its 2019 pace, and five had doubled it, including Georgia (+135.7%), Louisiana (+142.0%) and Mississippi (+151.1%)." },
        { kind: "quote", text: "Surprisingly, the pandemic appears instead to have had the opposite effect: business applications have actually surged over the past few months.", source: "Federal Reserve Bank of Kansas City, Economic Bulletin, November 2020" },
        { kind: "p", text: "The Kansas City Fed tested two explanations at the time, job losses and remote work, and found support for neither." },
        { kind: "quote", text: "In contrast to the “creating opportunities” hypothesis, I find no relationship between unemployment and business application growth.", source: "Federal Reserve Bank of Kansas City, Economic Bulletin, November 2020" },
        { kind: "chart" },
      ],
    },
    {
      heading: "Then it kept going",
      blocks: [
        { kind: "p", text: "The surge did not fade. Applications summed across states reached 5.41 million in 2021 and 5.49 million in 2023, and 2025 set a record at 5.67 million, 61.2% above 2019. The third quarter of 2026, at 1,639,354, was the highest quarter since the series here begins in 2018, and the five most recent quarters all exceeded the 2020 peak." },
        { kind: "p", text: "The growth is broad. In the third quarter of 2026 the median state was 91.2% above its 2019 pace, and 18 states had at least doubled it, up from 5 a year earlier. Wyoming (+346.9%) led, followed by Missouri (+158.3%), New Mexico (+158.0%), Kentucky (+146.3%) and Montana (+144.2%). The smallest gains were in Hawaii (+19.0%), D.C. (+27.6%), Maryland (+44.2%) and New York (+47.4%)." },
        { kind: "quote", text: "Although application growth remains higher today than before COVID-19, it is too early to tell if this shift is temporary or permanent.", source: "Federal Reserve Bank of Kansas City, Economic Bulletin, November 2020" },
      ],
    },
    {
      heading: "The South and the Mountain West file the most",
      blocks: [
        { kind: "p", text: "Per resident, the map is dominated by Wyoming and Delaware, two states long favored for registering companies. Wyoming logged 652.2 applications per 1,000 residents from January 2020 through September 2026 and Delaware 326.4, against 105.4 for the country as a whole." },
        { kind: "p", text: "Among the rest, the South and the Mountain West lead. Florida (181.4), Georgia (165.1), D.C. (146.8), Colorado (145.1) and Montana (140.7) follow; West Virginia (56.7), Maine (65.0), Iowa (66.2), Rhode Island (68.2) and Nebraska (69.2) are lowest. In 2025 Southern states filed 18.8 applications per 1,000 residents and Western states 17.3, against 13.8 in both the Northeast and the Midwest." },
        {
          kind: "ranks",
          title: "Business applications per 1,000 residents, January 2020 to September 2026",
          leaders: [
            { place: "Wyoming", value: 652.2 },
            { place: "Delaware", value: 326.4 },
            { place: "Florida", value: 181.4 },
            { place: "Georgia", value: 165.1 },
            { place: "District of Columbia", value: 146.8 },
          ],
          laggards: [
            { place: "West Virginia", value: 56.7 },
            { place: "Maine", value: 65.0 },
            { place: "Iowa", value: 66.2 },
            { place: "Rhode Island", value: 68.2 },
            { place: "Nebraska", value: 69.2 },
          ],
          note: "Census Bureau Business Formation Statistics, seasonally adjusted; July 2025 population.",
        },
        { kind: "quote", text: "Growth was particularly strong in the south/southeast as well as many counties in the west.", source: "Decker and Haltiwanger, Surging Business Formation in the Pandemic, November 2022" },
        { kind: "p", text: "Georgia is the clearest case of a surge that peaked early. Its applications hit 101,985 in the third quarter of 2020, 135.7% above 2019, and were 72,894 in the third quarter of 2026, still 68.5% above. Louisiana followed the same path, from +142.0% at its 2020 peak to +56.7%." },
      ],
    },
    {
      heading: "Fewer of them will hire",
      blocks: [
        { kind: "p", text: "High-propensity applications are those whose filings point to a payroll: corporations, applicants that plan to pay wages or hire, and industries where new firms usually become employers. They rose too, from 1.32 million in 2019 to 1.85 million in 2021, but have not grown since: 1.84 million in 2023, 1.71 million in 2024 and 1.67 million in 2025. From January to September 2026 they were 35.1% above the same months of 2019, while all applications were 81.2% above." },
        { kind: "p", text: "As a result, the high-propensity share of applications slid from 37.6% in 2019 to 27.1% in the third quarter of 2026. In Florida, all applications were 88.5% above 2019 in that quarter but high-propensity applications only 20.6% above; Illinois (+14.6%) and Hawaii (+3.9%) were lower still. The Bureau's latest release shows where the volume sits: retail trade was the largest industry in October 2026, with 89,511 of 501,609 applications." },
        { kind: "quote", text: "Business Applications for October 2026, adjusted for seasonal variation, were 501,609, a decrease of 6.0 percent compared to September 2026.", source: "Census Bureau, Business Formation Statistics, October 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Median change across the 50 states and D.C. in high-propensity business applications against each state's own 2019 quarterly average (line), and the number of states whose total applications were at least double their 2019 quarterly average (bars). Census Bureau Business Formation Statistics, seasonally adjusted monthly data summed to quarters.",
  lineLabel: "Median state, high-propensity applications vs 2019",
  barLabel: "States where all applications doubled",
  unit: "%",
  explore: [
    "Move the window to the second half of 2020 and see which states surged first",
    "Compare Georgia and Missouri across the full span",
    "Ask which states have the smallest share of high-propensity applications",
    "Switch on unemployment or interest rates as outside context",
  ],
  sources: [
    { label: "Census Bureau Business Formation Statistics", detail: "Business applications and high-propensity applications by state, seasonally adjusted, January 2018 to September 2026" },
    { label: "Census Bureau Business Formation Statistics release, October 2026", detail: "National, regional and industry figures, released November 12, 2026" },
    { label: "Federal Reserve Bank of Kansas City, U.S. Business Applications Surge in the Face of COVID-19", detail: "Economic Bulletin, November 18, 2020" },
    { label: "Decker and Haltiwanger, Surging Business Formation in the Pandemic: Causes and Consequences", detail: "Federal Reserve Board and University of Maryland, November 2022" },
    { label: "Census Bureau population estimates and 2020 centers of population", detail: "State populations for per-resident rates (Vintages 2020 and 2025) and state coordinates" },
  ],
};
