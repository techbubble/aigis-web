import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from the two EIA tables in
// public/samples/data-centers-grid (EIA-861M commercial sales by state and the
// EIA-860M October 2026 generator inventory) or is quoted from the two
// Berkeley Lab reports in the same folder.

export const sample: Sample = {
  id: "data-centers-grid",
  title: "Data Centers and the Grid",
  tagline: "EIA sales and generator inventory + Berkeley Lab research",
  blurb: "Commercial electricity sales for every state, quarterly since 2019, alongside every power plant addition of 10 MW or more that came online since 2019 or is scheduled through 2028, read with Berkeley Lab's data center energy report and its brief on large-load tariffs. Select any window and Telligis shows where demand climbed and what was built to meet it.",
  files: [
    "eia_861m_commercial_electricity_sales_by_state.csv",
    "eia_860m_new_generators_2019_2028.csv",
    "lbnl_us_data_center_energy_usage_report_2025_update.pdf",
    "lbnl_electricity_rate_designs_for_large_loads_2025.pdf",
  ],
  sources: [
    { label: "EIA-861M commercial electricity sales, 50 states and DC, 12-month totals by quarter, 2019 to 2026", kind: "table" },
    { label: "EIA-860M generator inventory, October 2026: additions online since 2019 and planned through 2028", kind: "table" },
    { label: "Berkeley Lab, United States Data Center Energy Usage Report: 2025 Update", kind: "pdf" },
    { label: "Berkeley Lab, Electricity Rate Designs for Large Loads (2025)", kind: "pdf" },
  ],
  questions: [
    "Which states had the fastest growth in commercial electricity sales in this window?",
    "What kind of generation came online near the states where demand grew most?",
    "Where is new natural gas capacity planned, and when?",
    "What do the reports say about how utilities charge large data center loads?",
  ],
  accent: "#ff8a00",
  theme: "arctic",
  topic: "Energy",
  cover: "/samples/data-centers-grid/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2019-03", 1.1, 5.4], ["2019-06", 0.0, 5.5], ["2019-09", -1.2, 2.6], ["2019-12", -1.5, 8.7],
  ["2020-03", -1.5, 7.0], ["2020-06", -3.4, 7.2], ["2020-09", -4.6, 3.8], ["2020-12", -5.4, 13.9],
  ["2021-03", -5.9, 7.1], ["2021-06", -1.4, 6.6], ["2021-09", 1.2, 7.1], ["2021-12", 3.2, 15.5],
  ["2022-03", 5.6, 6.0], ["2022-06", 4.7, 10.9], ["2022-09", 4.7, 5.0], ["2022-12", 4.7, 9.0],
  ["2023-03", 3.5, 6.5], ["2023-06", 2.1, 10.2], ["2023-09", 1.5, 9.1], ["2023-12", 1.2, 17.6],
  ["2024-03", 1.6, 8.5], ["2024-06", 2.9, 12.2], ["2024-09", 2.8, 9.1], ["2024-12", 3.0, 19.1],
  ["2025-03", 3.4, 10.6], ["2025-06", 2.9, 13.5], ["2025-09", 3.3, 11.5], ["2025-12", 3.6, 20.3],
  ["2026-03", 3.2, 8.9], ["2026-06", 3.2, 20.3], ["2026-09", 4.1, 11.3],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "data-centers-grid",
  kicker: "Energy · 50 states and DC · 2019 to 2028",
  headline: "Five states took 71% of the new commercial load",
  dek: "U.S. commercial electricity sales grew 12.5% from early 2019 to late 2026, and Texas, Virginia, Ohio, Georgia and Oregon account for most of the increase. The 315 GW of generation built since 2019 is mostly solar; the 200 GW scheduled through 2028 leans more on gas. EIA sales and generator data read with two Berkeley Lab reports.",
  dataThrough: "October 2026",
  readMinutes: 6,
  highlights: [
    { value: "+12.5%", label: "Commercial sales", detail: "U.S. commercial electricity sales, 12 months to September 2026 vs 12 months to March 2019" },
    { value: "71%", label: "Five-state share", detail: "Share of that growth in Texas, Virginia, Ohio, Georgia and Oregon" },
    { value: "+69%", label: "Virginia", detail: "Virginia commercial sales, 52,626 to 89,053 GWh a year over the same span" },
    { value: "26%", label: "Gas in 2028 builds", detail: "Natural gas share of the 75.9 GW scheduled for 2028, against 4.9% of 2024 additions" },
  ],
  sections: [
    {
      heading: "Five states took most of the new load",
      blocks: [
        { kind: "p", text: "In the 12 months to March 2019, commercial customers in the United States, the class that includes most data centers, bought 1,377,588 GWh of electricity. In the 12 months to September 2026 they bought 1,549,317 GWh, 12.5% more. The pandemic pulled the 12-month total down 5.9% year over year by March 2021. It has grown year over year in every quarter since September 2021, and the 4.1% pace in September 2026 is the fastest since 2022." },
        { kind: "p", text: "The growth is concentrated. Texas added 43,275 GWh a year (+30.4%), Virginia 36,427 GWh (+69.2%), Ohio 17,041 GWh (+36.3%), Georgia 13,262 GWh (+28.2%) and Oregon 12,332 GWh (+74.3%). Together they account for 71% of the national increase. Virginia started with just over a third of Texas's commercial load and added almost as much." },
        { kind: "quote", text: "According to the Electric Power Research Institute (EPRI), 12 states accounted for 84% of data center growth since 2020 (EPRI, 2024).", source: "Berkeley Lab, Electricity Rate Designs for Large Loads" },
        { kind: "chart" },
      ],
    },
    {
      heading: "The fastest growth moved to Ohio, Indiana and Nebraska",
      blocks: [
        { kind: "p", text: "Virginia's 12-month growth peaked at 16.7% in December 2022 and was 5.3% in September 2026. Oregon's peaked at 38.6% in December 2023 and has nearly stopped, at 1.1%. The fastest growth is now in the middle of the country: Nebraska at 19.4%, Ohio 15.9%, Indiana 15.0% and Arizona 12.3% in the 12 months to September 2026. A year earlier Indiana was growing 4.4%." },
        { kind: "p", text: "Twelve states grew 5% or more in the latest 12 months, and six declined. Over the full span, commercial sales fell in 17 states and the District of Columbia, including all nine Northeast states, California, Illinois and Michigan." },
        {
          kind: "ranks",
          title: "Commercial electricity sales, 12 months to September 2026 vs 12 months to March 2019",
          leaders: [
            { place: "Nebraska", value: 79.0 },
            { place: "Oregon", value: 74.3 },
            { place: "Virginia", value: 69.2 },
            { place: "North Dakota", value: 66.3 },
            { place: "Wyoming", value: 60.0 },
          ],
          laggards: [
            { place: "District of Columbia", value: -12.5 },
            { place: "Maine", value: -9.0 },
            { place: "Illinois", value: -8.2 },
            { place: "Hawaii", value: -7.8 },
            { place: "Pennsylvania", value: -6.3 },
          ],
          note: "EIA-861M monthly retail sales to the commercial sector, summed to 12-month totals.",
        },
        { kind: "p", text: "Berkeley Lab's 2025 update puts the national data center total in context." },
        { kind: "quote", text: "The updated estimate of data center electricity use in 2024 is 192 terawatt-hours (TWh), accounting for 4.7% of total U.S. electricity consumption.", source: "Berkeley Lab, United States Data Center Energy Usage Report: 2025 Update" },
      ],
    },
    {
      heading: "Solar built most of the new capacity, and not where the load grew",
      blocks: [
        { kind: "p", text: "EIA's October 2026 generator inventory lists 315.4 GW of capacity that came online from January 2019 through October 2026, counting additions of 10 MW or more at a plant. Solar is 132.5 GW (42.0%), wind 73.0 GW (23.1%), batteries 54.1 GW (17.2%) and natural gas 52.3 GW (16.6%). The only nuclear additions are two 1,114 MW units at Vogtle, Georgia, in July 2023 and April 2024." },
        { kind: "p", text: "Gas led additions in 2019 with 8.7 GW. Solar passed it in 2020 and reached 29.5 GW in 2024 and 28.1 GW in 2025, with batteries second in both years at 10.6 GW and 16.2 GW. Gas additions fell to 2.4 GW in 2024, 4.9% of the year's total." },
        { kind: "p", text: "Texas added 80.6 GW, a quarter of the national total, in line with its lead in demand growth. Virginia, second in added load, added 5.0 GW, 94% of it solar. Oregon added 2.4 GW." },
      ],
    },
    {
      heading: "The next wave leans on gas",
      blocks: [
        { kind: "p", text: "The same inventory lists 200.2 GW planned or under construction through 2028, 88.9 GW of it already under construction. Solar is still the largest share at 49.2%, with batteries at 25.6% and gas at 15.8%. Gas grows each year: 11.5% of the 93.3 GW scheduled for 2027 and 25.9% of the 75.9 GW scheduled for 2028." },
        { kind: "p", text: "Texas has the most gas in the pipeline at 9.2 GW, followed by Mississippi (3.0 GW), Pennsylvania (2.5 GW), Missouri (2.0 GW) and Tennessee (1.8 GW). The largest single entries are the 2,640 MW Coastal Virginia Offshore Wind project, under construction for January 2027, a 1,831 MW gas plant at Kingston, Tennessee planned for December 2027, and two 1,256 MW gas additions at Homer City, Pennsylvania planned for 2028." },
        { kind: "quote", text: "Assuming a 50% average utilization rate, the Reference Case electricity use projections translate to 148 gigawatts (GW) of interconnection capacity needed to serve data centers in 2030.", source: "Berkeley Lab, United States Data Center Energy Usage Report: 2025 Update" },
        { kind: "p", text: "Planned capacity is not a commitment: entries in the inventory slip, shrink or are canceled. What the data does show is a change in direction, from a build dominated by solar and batteries toward one with a growing share of gas, as load growth spreads from Virginia to Ohio, Indiana and the Plains." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Year-over-year change in U.S. commercial electricity sales, 12-month totals summed across 50 states and DC (line, EIA-861M), and new generating capacity that came online in each quarter, additions of 10 MW or more (bars, gigawatts, EIA-860M October 2026 inventory).",
  lineLabel: "Commercial sales, 12-month change",
  barLabel: "Gigawatts brought online",
  unit: "%",
  explore: [
    "Move the window to 2025 and 2026 and watch Ohio, Indiana and Nebraska pull ahead",
    "Filter to natural gas and see where the 2027 and 2028 plants are planned",
    "Zoom to Virginia and compare its demand growth with what was built there",
    "Ask what the Berkeley Lab reports say about data center demand in 2030",
  ],
  sources: [
    { label: "EIA-861M, sales to ultimate customers", detail: "Commercial sector sales by state, monthly, summed to 12-month totals, March 2019 to September 2026" },
    { label: "EIA-860M, monthly generator inventory", detail: "October 2026 edition: operating generators online since January 2019 and planned generators through 2028, 10 MW or more per plant, month and technology" },
    { label: "Berkeley Lab, United States Data Center Energy Usage Report: 2025 Update", detail: "National data center electricity use for 2024 and scenarios to 2030" },
    { label: "Berkeley Lab, Electricity Rate Designs for Large Loads", detail: "Utility tariffs for data centers and other large loads, January 2025" },
  ],
};
