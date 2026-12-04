import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from the two EIA-860M CSVs in
// public/samples/solar-battery (October 2026 generator inventory, solar PV and
// battery generators aggregated per plant, technology and month) or is quoted
// from the FERC and CAISO reports.

export const sample: Sample = {
  id: "solar-battery",
  title: "The Solar and Battery Buildout",
  tagline: "EIA-860M generator inventory + FERC and CAISO reports",
  blurb: "Every utility-scale solar and battery plant that came online from January 2019 to October 2026, and every one planned through 2031, from EIA's monthly generator inventory. Read together with FERC's 2025 State of the Markets and the California ISO's battery report, the map shows where the buildout happened year by year and where it goes next.",
  files: ["eia_860m_solar_battery_operating.csv", "eia_860m_solar_battery_planned.csv", "ferc_state_of_the_markets_2025.pdf", "caiso_dmm_battery_storage_report_2024.pdf"],
  sources: [
    { label: "EIA-860M operating solar PV and battery plants, 2019 to October 2026", kind: "table" },
    { label: "EIA-860M planned solar PV and battery plants, October 2026 to 2031", kind: "table" },
    { label: "FERC 2025 State of the Markets", kind: "pdf" },
    { label: "CAISO Department of Market Monitoring, 2024 Special Report on Battery Storage", kind: "pdf" },
  ],
  questions: [
    "Which states added the most solar and battery capacity in this window?",
    "When did Texas pass California in new batteries?",
    "Which states build solar without storage?",
    "Show the largest projects planned for 2027 and how far along they are",
  ],
  accent: "#ff8a00",
  theme: "arctic",
  topic: "Energy",
  cover: "/samples/solar-battery/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2019-Q1", 1.2, 113], ["2019-Q2", 0.6, 103], ["2019-Q3", 0.9, 127], ["2019-Q4", 3.4, 235],
  ["2020-Q1", 2.0, 141], ["2020-Q2", 2.2, 118], ["2020-Q3", 2.0, 99], ["2020-Q4", 5.1, 366],
  ["2021-Q1", 2.9, 138], ["2021-Q2", 2.7, 203], ["2021-Q3", 3.9, 169], ["2021-Q4", 7.3, 304],
  ["2022-Q1", 2.8, 144], ["2022-Q2", 3.8, 144], ["2022-Q3", 3.6, 130], ["2022-Q4", 5.4, 192],
  ["2023-Q1", 2.8, 133], ["2023-Q2", 5.0, 125], ["2023-Q3", 6.1, 186], ["2023-Q4", 13.2, 301],
  ["2024-Q1", 7.6, 174], ["2024-Q2", 9.7, 204], ["2024-Q3", 7.4, 166], ["2024-Q4", 17.6, 423],
  ["2025-Q1", 9.0, 160], ["2025-Q2", 10.9, 199], ["2025-Q3", 10.2, 189], ["2025-Q4", 16.0, 365],
  ["2026-Q1", 8.1, 125], ["2026-Q2", 12.4, 201], ["2026-Q3", 9.9, 154],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "solar-battery",
  kicker: "Energy · 5,880 plant additions · 2019 to 2031",
  headline: "Solar and batteries went from 6 GW a year to 46, and Texas took the lead",
  dek: "Annual additions of utility-scale solar and storage grew more than sevenfold in six years. California built batteries first; Texas now builds more of both than anyone, and holds a third of what is planned next. EIA's plant-by-plant inventory, read with FERC and the California ISO's market monitor.",
  dataThrough: "October 2026",
  readMinutes: 5,
  highlights: [
    { value: "198.8 GW", label: "Added since 2019", detail: "Utility-scale solar (142.8 GW) and batteries (56.0 GW) online from January 2019 to October 2026" },
    { value: "7.6x", label: "Growth in annual additions", detail: "From 6.1 GW in 2019 to 46.1 GW in 2025" },
    { value: "30.6%", label: "Texas share in 2025", detail: "Of all solar and battery capacity added that year, up from 11.9% in 2019; California fell to 12.3%" },
    { value: "186.9 GW", label: "In the pipeline", detail: "Solar and batteries planned from October 2026 to 2031; 72.9 GW is under construction or built and testing" },
  ],
  sections: [
    {
      heading: "From 6 GW a year to 46",
      blocks: [
        { kind: "p", text: "In 2019 the United States added 6.1 GW of utility-scale solar and batteries. In 2025 it added 46.1 GW: 29.7 GW of solar and 16.4 GW of batteries. Battery additions grew from 0.2 GW to 16.4 GW over those six years, and their energy capacity from 0.6 GWh to 46.7 GWh." },
        { kind: "p", text: "The pace has not slowed. From January to October 2026, 33.6 GW came online, level with the 33.5 GW added in the same months of 2025. Additions bunch up at year end: the fourth quarter of 2024 alone brought 17.6 GW across 423 plant additions." },
        { kind: "chart" },
      ],
    },
    {
      heading: "Texas took the lead",
      blocks: [
        { kind: "p", text: "Texas added 52.9 GW of solar and batteries from 2019 to October 2026, 26.6% of the national total and far ahead of California at 30.9 GW. Its share of each year's additions rose from 11.9% in 2019 to 30.6% in 2025, while California's fell from 17.8% to 12.3%. Texas also passed California in new batteries in 2024, adding 4.1 GW to California's 3.8 GW, and widened the gap in 2025 with 5.8 GW to 3.4 GW." },
        { kind: "p", text: "Two of the three largest additions in the set are Texan: Hecate Energy's Longhorn Solar (650 MW), online in April 2026, and Hornet Solar (600 MW), online in April 2025. Only Gemini Solar in Nevada (690 MW, March 2024) is larger." },
        { kind: "quote", text: "Among the RTOs/ISOs, ERCOT added the most generating capacity with 14.7 GW coming on-line in 2025.", source: "FERC 2025 State of the Markets" },
      ],
    },
    {
      heading: "California built storage first",
      blocks: [
        { kind: "p", text: "Of the states that added at least 2 GW, California is the only one that built more battery capacity than solar since 2019: 16.3 GW of batteries against 14.6 GW of solar. Arizona, Nevada and New Mexico came closest, with a third or more of their new capacity in storage. Much of the Midwest and East built solar alone: Illinois added 6.0 GW with almost no batteries, and Ohio 5.0 GW with 0.8% in storage." },
        { kind: "quote", text: "Battery storage capacity grew from about 500 MW in 2020 to 13,000 MW in December 2024 in the CAISO balancing area. Over half of this capacity is physically paired with solar or wind generation, either sharing a point of interconnection under the co-located model or as a single hybrid resource.", source: "CAISO Department of Market Monitoring, 2024 Special Report on Battery Storage" },
        {
          kind: "ranks",
          title: "Batteries as a share of solar and battery capacity added, 2019 to October 2026",
          leaders: [
            { place: "California", value: 52.6 },
            { place: "Arizona", value: 47.5 },
            { place: "Texas", value: 37.3 },
            { place: "Nevada", value: 37.2 },
            { place: "New Mexico", value: 35.5 },
          ],
          laggards: [
            { place: "Illinois", value: 0.1 },
            { place: "Ohio", value: 0.8 },
            { place: "Arkansas", value: 1.0 },
            { place: "Michigan", value: 3.4 },
            { place: "Virginia", value: 4.6 },
          ],
          note: "States with at least 2 GW of solar and batteries added. EIA-860M, October 2026 inventory, nameplate MW.",
        },
      ],
    },
    {
      heading: "What comes next",
      blocks: [
        { kind: "p", text: "Developers report 186.9 GW of solar and batteries planned from October 2026 through 2031: 122.2 GW of solar and 64.7 GW of storage. Another 28.3 GW is scheduled for the last three months of 2026 and 72.7 GW for 2027. These are developer dates; 72.9 GW is under construction or built and testing, and the rest is still awaiting approvals or construction." },
        { kind: "p", text: "Texas holds 62.9 GW of the pipeline, 33.7% of the total and 37.3% of planned batteries. California follows with 18.1 GW and Arizona with 11.9 GW. Oregon is fourth at 7.5 GW, more than four times the 1.7 GW it added since 2019, in line with the California ISO's view of where western storage is headed." },
        { kind: "quote", text: "Most of the planned battery capacity to come on-line by 2034 in the western interconnection will be sited outside of California, in either the Northwest Central or Desert Southwest regions.", source: "CAISO Department of Market Monitoring, 2024 Special Report on Battery Storage" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Utility-scale solar PV and battery capacity that entered operation each quarter, in gigawatts of nameplate capacity (line), and the number of plant additions (bars). EIA-860M, October 2026 inventory of operating generators; a plant adding both solar and batteries counts once for each.",
  lineLabel: "Solar and battery capacity added",
  barLabel: "Plant additions",
  unit: " GW",
  explore: [
    "Move the timeline window year by year and watch Texas fill in",
    "Zoom to California and ask how its battery fleet grew",
    "Slide past October 2026 to see the planned pipeline by status",
    "Ask which states build solar without storage, and why",
  ],
  sources: [
    { label: "EIA-860M Preliminary Monthly Electric Generator Inventory", detail: "October 2026 release: operating and planned solar PV and battery generators with plant coordinates" },
    { label: "FERC 2025 State of the Markets", detail: "Capacity additions, battery growth by region and market conditions in 2025" },
    { label: "CAISO Department of Market Monitoring", detail: "2024 Special Report on Battery Storage, published May 2025" },
  ],
};
