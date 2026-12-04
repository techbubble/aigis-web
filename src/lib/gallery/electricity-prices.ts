import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from eia_861m_residential_prices_by_state.csv
// (EIA-861M average residential price, 50 states and D.C., monthly) or is
// quoted from the CPUC, FERC and D.C. Office of the People's Counsel reports.
// "Since 2019" compares the average of monthly prices, January to September,
// 2026 against the same months of 2019.

export const sample: Sample = {
  id: "electricity-prices",
  title: "U.S. Electricity Prices",
  tagline: "EIA-861M prices + CPUC, FERC and D.C. OPC reports",
  blurb: "Average residential electricity prices for all 50 states and D.C., monthly from 2019 to September 2026, from EIA's Form 861M survey of utility sales and revenue. Read together with California's 2026 rate report, FERC's 2025 State of the Markets and a D.C. consumer advocate study of PJM capacity prices, the map shows where bills climbed fastest and why.",
  files: ["eia_861m_residential_prices_by_state.csv", "cpuc_sb695_report_2026.pdf", "ferc_state_of_the_markets_2025.pdf", "dc_opc_pjm_capacity_market_report_2025.pdf"],
  sources: [
    { label: "EIA-861M average residential price, 50 states and D.C., monthly 2019 to 2026", kind: "table" },
    { label: "CPUC 2026 Senate Bill 695 Report on electric and gas rates", kind: "pdf" },
    { label: "FERC 2025 State of the Markets", kind: "pdf" },
    { label: "D.C. Office of the People's Counsel: PJM capacity market price surge, 2025", kind: "pdf" },
  ],
  questions: [
    "Which states had the largest price increases in this window, and what do they share?",
    "Did prices in the PJM states rise before or after the 2025 capacity auction?",
    "What do the reports say drove California's rates up?",
    "Where did prices fall from a year earlier?",
  ],
  accent: "#ff8a00",
  theme: "arctic",
  topic: "Energy",
  cover: "/samples/electricity-prices/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2019-03", -0.8, 2], ["2019-06", 1.9, 0], ["2019-09", 1.4, 0], ["2019-12", 0.6, 1],
  ["2020-03", 0.9, 1], ["2020-06", -1.6, 1], ["2020-09", 0.1, 3], ["2020-12", 0.9, 1],
  ["2021-03", 0.9, 0], ["2021-06", 2.0, 3], ["2021-09", 3.8, 5], ["2021-12", 5.7, 12],
  ["2022-03", 6.5, 14], ["2022-06", 7.7, 21], ["2022-09", 9.6, 25], ["2022-12", 5.7, 18],
  ["2023-03", 7.6, 20], ["2023-06", 4.5, 14], ["2023-09", 2.3, 9], ["2023-12", 5.9, 13],
  ["2024-03", 5.8, 5], ["2024-06", 3.0, 4], ["2024-09", 5.1, 8], ["2024-12", 4.2, 3],
  ["2025-03", 3.5, 4], ["2025-06", 5.7, 15], ["2025-09", 6.2, 11], ["2025-12", 6.0, 8],
  ["2026-03", 8.3, 20], ["2026-06", 5.4, 9], ["2026-09", 4.1, 4],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "electricity-prices",
  kicker: "Energy · 50 states and D.C. · 2019 to 2026",
  headline: "Power prices rose a third, and nearly doubled in D.C.",
  dek: "Residential electricity got more expensive in every state between 2019 and 2026. The steepest increases cluster on the PJM grid from Illinois to New Jersey, in California and in northern New England. Seven years of EIA prices, read with reports from California's regulator, FERC and the D.C. consumer advocate.",
  dataThrough: "September 2026",
  readMinutes: 5,
  highlights: [
    { value: "+34%", label: "Median state increase", detail: "Average residential price, January to September 2026 vs the same months of 2019, median of 50 states and D.C." },
    { value: "+92%", label: "District of Columbia", detail: "From 13.0 to 25.0 cents per kWh, the largest increase in the set" },
    { value: "8 of 15", label: "On the PJM grid", detail: "Of the 15 fastest-rising jurisdictions since 2019, eight are in the PJM footprint" },
    { value: "$119 to $166", label: "Median monthly bill", detail: "Median state's average residential bill, January to September, 2019 vs 2026" },
  ],
  sections: [
    {
      heading: "Flat for three years, then a jump",
      blocks: [
        { kind: "p", text: "From 2019 through 2021 residential electricity prices barely moved. In June 2020, 34 of the 51 jurisdictions in the set were charging less than a year earlier. Then increases spread almost everywhere. In September 2022 the median state was up 9.6% on the year and 25 states posted double-digit gains. The monthly median peaked at 15.1% in February 2023." },
        { kind: "p", text: "Northern New England took the sharpest hit. Maine's price was up 54.6% year over year in May 2022 and New Hampshire's 56.2% in September 2022, the two highest readings in the data. Maine's average monthly price went from 17.04 cents per kWh in 2021 to 27.54 cents in 2023." },
        { kind: "chart" },
      ],
    },
    {
      heading: "The PJM corridor",
      blocks: [
        { kind: "p", text: "Eight of the 15 fastest-rising jurisdictions sit wholly or partly inside PJM, the grid operator that runs the wholesale market from Illinois to New Jersey and south to Virginia: the District of Columbia (+91.7%), Maryland (+62.6%), Pennsylvania (+54.6%), Ohio (+51.0%), New Jersey (+49.6%), Illinois (+48.7%), Delaware (+45.5%) and Virginia (+41.3%). Across all 14 jurisdictions served at least in part by PJM, the median increase was 43.4%, against 31.2% everywhere else." },
        { kind: "p", text: "The climb steepened in 2025. The District's average monthly price rose 23.5% from 2024 to 2025, New Jersey's 15.4% and Maryland's 9.8%. The reports point to PJM's capacity market, which pays power plants to be available at peak demand." },
        { kind: "quote", text: "We estimate that starting in June 2025, the start of the 2025/2026 delivery year, the average residential electric customer will see a $10 increase in their monthly bill as a result of this latest capacity auction (holding all other bill changes constant), or a 9 percent increase", source: "D.C. Office of the People's Counsel, PJM capacity market report, 2025" },
        { kind: "quote", text: "In PJM, two Base Residual Auctions (BRAs) were held in 2025 with both auctions hitting their respective price caps across the PJM footprint of $329.17/MW-day for the 2026/2027 BRA and $333.44/MW-day for the 2027/2028 BRA", source: "FERC 2025 State of the Markets" },
      ],
    },
    {
      heading: "California: wildfires and rooftop solar",
      blocks: [
        { kind: "p", text: "California's average residential price rose from 19.12 cents per kWh in 2019 to 32.07 cents in 2024, up 67.7%, then slipped 2.3% in 2025. In September 2026 it stood at 30.86 cents, 3.2% below a year earlier. The state regulator's annual rate report names two costs behind the climb." },
        { kind: "quote", text: "Subsidies for rooftop solar account for between 12 and 20 percent of the monthly bill of residential customers without rooftop solar, depending on the IOU. Wildfire-related revenue requirements account for between 10 and 14 percent of residential customers’ monthly electricity bills, depending on the IOU.", source: "CPUC 2026 Senate Bill 695 Report" },
        { kind: "p", text: "The same report notes that PG&E and SCE rates have held relatively steady over the last two years, possibly because some approved wildfire costs have been fully recovered, and warns that new wildfire costs may still be added." },
      ],
    },
    {
      heading: "Where prices held",
      blocks: [
        { kind: "p", text: "At the other end, Nevada (+13.3%) and Iowa (+13.4%) rose the least, followed by North Dakota, Nebraska and Kansas. By region, the median Northeast state rose 41.1%, the South 34.5%, the West 28.3% and the Midwest 26.1%." },
        {
          kind: "ranks",
          title: "Change in average residential price, Jan to Sep 2019 vs Jan to Sep 2026",
          leaders: [
            { place: "District of Columbia", value: 91.7 },
            { place: "Maine", value: 69.8 },
            { place: "California", value: 67.9 },
            { place: "New York", value: 63.2 },
            { place: "Maryland", value: 62.6 },
          ],
          laggards: [
            { place: "Nevada", value: 13.3 },
            { place: "Iowa", value: 13.4 },
            { place: "North Dakota", value: 17.6 },
            { place: "Nebraska", value: 18.6 },
            { place: "Kansas", value: 20.0 },
          ],
          note: "EIA-861M average residential price, mean of monthly values. 2026 data are preliminary.",
        },
        { kind: "p", text: "The pressure has not eased everywhere. In September 2026 the median state was still up 4.1% on the year. Hawaii, the most expensive state at 48.31 cents per kWh, was up 22.2%; Connecticut was down 10.9%. In the wholesale markets that feed the Northeast, FERC found the sharpest increases of 2025." },
        { kind: "quote", text: "Notably, NYISO Zone J experienced a nearly 70% increase and ISO-NE Internal Hub experienced an over 60% increase in price. Higher fuel costs, increasing demand, and tightening supply conditions largely drove these price increases.", source: "FERC 2025 State of the Markets" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Median year-over-year change in the average residential electricity price across 50 states and D.C. (line) and the number of them up 10% or more (bars), at each quarter-end month. EIA-861M monthly sales and revenue; 2026 values are preliminary.",
  lineLabel: "Median year-over-year change",
  barLabel: "States with double-digit increases",
  unit: "%",
  explore: [
    "Move the timeline window to 2022 and watch New England spike first",
    "Zoom to the Mid-Atlantic and ask why D.C. and Maryland rose so fast",
    "Ask which states got cheaper than a year earlier in any window",
    "Switch on natural gas prices as outside context",
  ],
  sources: [
    { label: "EIA-861M Monthly Electric Power Industry Report", detail: "Average residential price, sales and revenue by state, January 2019 to September 2026" },
    { label: "CPUC 2026 Senate Bill 695 Report", detail: "Cost drivers and rate trends for PG&E, SCE and SDG&E" },
    { label: "FERC 2025 State of the Markets", detail: "Wholesale prices, capacity auctions and fuel costs by region" },
    { label: "D.C. Office of the People's Counsel, 2025", detail: "Drivers of PJM's capacity price surge and bill impacts in Washington, D.C., prepared by Synapse Energy Economics" },
  ],
};
