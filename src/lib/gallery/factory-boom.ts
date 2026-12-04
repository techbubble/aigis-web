import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from census_manufacturing_construction_spending.csv
// (Census Bureau Value of Construction Put in Place, private manufacturing,
// seasonally adjusted annual rate, release of December 1, 2026),
// bls_qcew_battery_jobs_by_state.csv and bls_qcew_chip_solar_cell_jobs_by_state.csv
// (BLS Quarterly Census of Employment and Wages, private ownership, NAICS
// 335910 or 335911 plus 335912 for batteries, 334413 for semiconductors and
// solar cells, end-of-quarter employment; states only where BLS discloses the
// figure), or is quoted from the Rhodium Group and MIT CEEPR Clean Investment
// Monitor reports in the folder. Quarterly construction figures are the mean
// of the three monthly annual rates.

export const sample: Sample = {
  id: "factory-boom",
  title: "U.S. Factory Boom",
  tagline: "Census construction spending + BLS plant jobs + Clean Investment Monitor",
  blurb: "Monthly Census spending on new factories since 2019, with quarterly BLS employment in battery plants and in chip and solar cell plants for every state where it is disclosed. Read with three Clean Investment Monitor reports from Rhodium Group and MIT, it shows where the post-2021 factory boom landed, when it peaked, and which states are now giving jobs back.",
  files: [
    "census_manufacturing_construction_spending.csv",
    "bls_qcew_battery_jobs_by_state.csv",
    "bls_qcew_chip_solar_cell_jobs_by_state.csv",
    "rhodium_mit_two_year_impact_of_the_ira_2024.pdf",
    "rhodium_mit_us_clean_energy_supply_chains_2026.pdf",
    "rhodium_mit_clean_investment_monitor_q3_2026.pdf",
  ],
  sources: [
    { label: "Census Bureau construction spending, private manufacturing, monthly 2019 to 2026", kind: "table" },
    { label: "BLS QCEW, battery manufacturing jobs by state, quarterly 2019 to 2026", kind: "table" },
    { label: "BLS QCEW, semiconductor and solar cell manufacturing jobs by state, quarterly 2019 to 2026", kind: "table" },
    { label: "Clean Investment Monitor, Tallying the Two-Year Impact of the IRA, August 2024", kind: "pdf" },
    { label: "Clean Investment Monitor, The State of US Clean Energy Supply Chains in 2026", kind: "pdf" },
    { label: "Clean Investment Monitor, US Q3 2026 Update", kind: "pdf" },
  ],
  questions: [
    "Which states added the most battery plant jobs in this window?",
    "When did factory construction spending peak, and what drove it?",
    "Where are chip and solar cell plant jobs falling?",
    "Which manufacturing projects were canceled, and where?",
  ],
  accent: "#10c45c",
  theme: "arctic",
  topic: "Trade",
  cover: "/samples/factory-boom/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2019-03", 79.6, 6.9], ["2019-06", 81.3, 8.1], ["2019-09", 81.1, 9.0], ["2019-12", 80.3, 9.1],
  ["2020-03", 78.3, 9.4], ["2020-06", 73.8, 9.4], ["2020-09", 74.2, 9.1], ["2020-12", 74.2, 8.7],
  ["2021-03", 76.4, 7.7], ["2021-06", 77.1, 8.7], ["2021-09", 81.3, 11.2], ["2021-12", 91.4, 20.4],
  ["2022-03", 100.4, 27.2], ["2022-06", 114.2, 32.4], ["2022-09", 130.9, 46.6], ["2022-12", 150.6, 63.2],
  ["2023-03", 179.0, 83.9], ["2023-06", 198.8, 98.7], ["2023-09", 204.2, 99.8], ["2023-12", 224.9, 118.1],
  ["2024-03", 235.2, 121.4], ["2024-06", 244.0, 124.5], ["2024-09", 248.3, 124.6], ["2024-12", 245.1, 118.1],
  ["2025-03", 232.9, 112.8], ["2025-06", 222.3, 103.8], ["2025-09", 209.3, 94.1], ["2025-12", 192.2, 77.7],
  ["2026-03", 180.9, 64.2], ["2026-06", 171.8, 54.9], ["2026-09", 167.1, 52.2],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "factory-boom",
  kicker: "Trade · 50 states · 2019 to 2026",
  headline: "The factory boom peaked in 2024, and its first winners are cutting jobs",
  dek: "Spending on new U.S. factories tripled in under four years, and half of it went to plants for chips, batteries and other electronics. It has fallen by a third since late 2024. Battery plant jobs are still up 58% on 2019, but Kentucky, Ohio, Georgia and Tennessee, which led the investment wave, are now losing them. Census and BLS data, read with three Clean Investment Monitor reports.",
  dataThrough: "October 2026",
  readMinutes: 6,
  highlights: [
    { value: "$248B", label: "Peak construction pace", detail: "Manufacturing construction spending, third quarter of 2024, annual rate; 3.1 times the pace of early 2019" },
    { value: "-58%", label: "Chip and battery plant spending", detail: "Construction of computer, electronic and electrical plants, Q3 2024 to Q3 2026" },
    { value: "+57.7%", label: "Battery plant jobs", detail: "40,539 in June 2019 to 63,941 in June 2026" },
    { value: "-58.2%", label: "Kentucky battery jobs", detail: "June 2025 to June 2026, the steepest drop among states with at least 500 such jobs" },
  ],
  sections: [
    {
      heading: "Two industries tripled factory construction",
      blocks: [
        { kind: "p", text: "Through 2019 and 2020, private spending on manufacturing construction ran between $73.8 billion and $81.3 billion a year, by quarter. It took off in late 2021. By the third quarter of 2024 it averaged $248.3 billion at an annual rate, 3.1 times the pace of early 2019." },
        { kind: "p", text: "About 70% of the increase came from one Census category: plants that make computers, electronics and electrical equipment, which covers chip fabs and battery factories. Spending on them went from $6.9 billion to $124.6 billion over the same span, 18 times as much. In 2019 that category was 10.3% of factory construction; in 2024 it was 50.2%. Everything else rose too, from $72.7 billion to $123.7 billion, but far less." },
        { kind: "chart" },
      ],
    },
    {
      heading: "Battery jobs followed, in the Southeast and Midwest",
      blocks: [
        { kind: "p", text: "Employment at battery plants rose from 40,539 in June 2019 to a peak of 64,909 in December 2025, and stood at 63,941 in June 2026, up 57.7%. The number of battery establishments tripled, from 347 to 1,041." },
        { kind: "p", text: "The largest battery workforces in June 2026 were in Georgia (4,582), North Carolina (4,098), California (4,093), Michigan (3,679), Kansas (3,205), Ohio (3,117) and Tennessee (2,651). North Carolina added 2,802 jobs from its first disclosed reading in December 2020. Kansas went from 1,302 in March 2022 to 3,205, and is still climbing." },
        { kind: "p", text: "The investment data had pointed to the same places. Rhodium Group and MIT ranked states by clean manufacturing investment relative to the size of their economies." },
        { kind: "quote", text: "The top ten states in clean technology manufacturing as a share of gross state product since the IRA was enacted include traditional auto manufacturing states in the Midwest (Michigan, Ohio, and Indiana at #4, #9, and #10, respectively) and the Southeast (Tennessee, Kentucky, Georgia, and South Carolina)", source: "Clean Investment Monitor, Tallying the Two-Year Impact of the IRA, August 2024" },
      ],
    },
    {
      heading: "The turn",
      blocks: [
        { kind: "p", text: "Construction spending peaked in the third quarter of 2024 and fell in every quarter after. By the third quarter of 2026 it was $167.1 billion, down 32.7%. Spending on chip, battery and electronics plants fell 58.1%, to $52.2 billion. The preliminary reading for October 2026 was $166.3 billion." },
        { kind: "p", text: "Battery jobs nationally were still 2.5% higher in June 2026 than a year earlier, but the states that led the investment wave were shrinking. Kentucky fell from 2,469 jobs in September 2025 to 887 in June 2026. Ohio lost 951 jobs on the year and Georgia 827, which leaves Georgia 1,433 below its September 2023 peak of 6,015." },
        {
          kind: "ranks",
          title: "Change in battery plant jobs, June 2025 to June 2026",
          leaders: [
            { place: "Kansas", value: 47.0 },
            { place: "Illinois", value: 41.7 },
            { place: "North Carolina", value: 16.5 },
            { place: "Texas", value: 15.0 },
            { place: "Michigan", value: 13.7 },
          ],
          laggards: [
            { place: "Kentucky", value: -58.2 },
            { place: "Ohio", value: -23.4 },
            { place: "Georgia", value: -15.3 },
            { place: "Tennessee", value: -12.8 },
            { place: "Florida", value: -9.8 },
          ],
          note: "BLS QCEW, private battery manufacturing employment, states with at least 500 such jobs in June 2025 and disclosed figures in both quarters.",
        },
        { kind: "p", text: "The reports describe automakers pulling back after federal EV tax credits ended, and new announcements drying up." },
        { kind: "quote", text: "Since Q3 2025, CIM has tracked $6 billion in canceled EV manufacturing investment, as some automakers have pivoted toward established market ecosystems for traditional gas-powered vehicles, as well as cost-competitive, flexible hybrids and extended-range vehicles.", source: "Clean Investment Monitor, The State of US Clean Energy Supply Chains in 2026" },
        { kind: "quote", text: "In the third quarter of 2026, actual investment in US clean technology manufacturing decreased 11% quarter-on-quarter to $7 billion, the lowest quarter of investment since Q1 2023.", source: "Clean Investment Monitor, US Q3 2026 Update" },
      ],
    },
    {
      heading: "Chips: more fabs built, fewer jobs",
      blocks: [
        { kind: "p", text: "Semiconductor and solar cell plants employed 185,818 people in June 2019 and peaked at 206,512 in June 2024. Two years later the figure was 194,487, down 5.8% from the peak. The losses were concentrated in a few states: since December 2021 Oregon has lost 6,010 of these jobs, North Carolina 1,630 and Arizona 1,276. California gained 6,433 and Michigan 1,928." },
        { kind: "p", text: "Much of what was built is now running. The Clean Investment Monitor counts more operating clean energy factories in late 2026 than in early 2025, even as new investment slows." },
        { kind: "quote", text: "In Q1 2025, 305 solar, wind, battery, and EV manufacturing facilities were operating. As of Q3 2026, we track 418 projects in operations.", source: "Clean Investment Monitor, The State of US Clean Energy Supply Chains in 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Private manufacturing construction spending (line) and the part spent on computer, electronic and electrical plants, which includes chip fabs and battery factories (bars), in billions of dollars at a seasonally adjusted annual rate, averaged by quarter. Census Bureau, Value of Construction Put in Place, December 1, 2026 release.",
  lineLabel: "Manufacturing construction, $ billions a year",
  barLabel: "Chip, battery and electronics plant spending",
  unit: "B",
  explore: [
    "Move the timeline to 2023 and watch battery plant jobs rise across the Southeast",
    "Select 2025 to 2026 and ask which states lost battery jobs and why",
    "Compare chip and solar cell plant jobs in Oregon, Arizona and Texas over time",
    "Ask what the Clean Investment Monitor reports say about cancellations in any window",
  ],
  sources: [
    { label: "Census Bureau, Value of Construction Put in Place", detail: "Private manufacturing construction by type, monthly, January 2019 to October 2026" },
    { label: "BLS Quarterly Census of Employment and Wages", detail: "Battery (NAICS 335910) and semiconductor and solar cell (334413) employment by state, March 2019 to June 2026" },
    { label: "Clean Investment Monitor, August 2024", detail: "Tallying the Two-Year Impact of the Inflation Reduction Act, state rankings" },
    { label: "Clean Investment Monitor, October 2026", detail: "The State of US Clean Energy Supply Chains in 2026" },
    { label: "Clean Investment Monitor, November 2026", detail: "US Q3 2026 Update, investment, announcements and cancellations" },
  ],
};
