import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from harris_county_commercial_submarkets.csv
// (overall vacancy, asking rent, quarterly net absorption, space under
// construction and inventory for 13 Harris County industrial submarkets,
// transcribed from the submarket tables of Cushman & Wakefield's quarterly
// Houston industrial MarketBeats, 1Q 2019 to 3Q 2026, and for 18 Harris County
// office submarkets, transcribed from the submarket tables of Colliers'
// quarterly Houston office reports, 1Q 2024 to 3Q 2026), or is quoted from
// Cushman & Wakefield's Q2 and Q3 2026 Houston industrial MarketBeats or
// Colliers' Q3 2026 Houston office report. The 3Q 2019 industrial report was
// not available, and the 2Q 2019 industrial report gives only year-to-date
// absorption. Colliers office figures start in 1Q 2024, when Colliers changed
// its tracked building set and split the Katy Freeway submarket. County-level
// rates are inventory-weighted averages of the submarket rates, computed for
// this story.

export const sample: Sample = {
  id: "harris-county",
  title: "Harris County Commercial Real Estate",
  tagline: "Cushman & Wakefield industrial and Colliers office submarket vacancy with their 2026 Houston reports",
  blurb: "Quarterly industrial vacancy, asking rents, net absorption and construction for 13 Harris County submarkets from 2019, and office vacancy for 18 submarkets from the Houston CBD to the Energy Corridor since 2024, through the third quarter of 2026. Includes Cushman & Wakefield's Q2 and Q3 2026 Houston industrial MarketBeats and Colliers' Q3 2026 Houston office report.",
  files: [
    "harris_county_commercial_submarkets.csv",
    "cushman_wakefield_houston_industrial_q3_2026.pdf",
    "cushman_wakefield_houston_industrial_q2_2026.pdf",
    "colliers_houston_office_q3_2026.pdf",
  ],
  sources: [
    { label: "Industrial vacancy by submarket, Cushman & Wakefield, 2019 to 2026, and office vacancy by submarket, Colliers, 2024 to 2026", kind: "table" },
    { label: "Cushman & Wakefield Houston Industrial MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Houston Industrial MarketBeat, Q2 2026", kind: "pdf" },
    { label: "Colliers Houston Office Report, Q3 2026", kind: "pdf" },
  ],
  accent: "#1769ff",
  theme: "blueprint",
  topic: "Sun Belt",
  cover: "/samples/harris-county/cover.jpg",
};

// Industrial vacancy across the 13 industrial submarkets, weighted by
// inventory, and the number of those submarkets with positive net absorption
// in the quarter. 2Q and 3Q 2019 are missing: the 3Q 2019 report was not
// available and the 2Q 2019 report gives only year-to-date absorption.
const SERIES: Story["series"] = [
  ["2019-01", 7.3, 3], ["2019-10", 9.5, 6], ["2020-01", 10.1, 7], ["2020-04", 10.6, 7],
  ["2020-07", 10.7, 4], ["2020-10", 10.9, 3], ["2021-01", 10.5, 7], ["2021-04", 10.0, 7],
  ["2021-07", 8.8, 10], ["2021-10", 8.1, 9], ["2022-01", 7.3, 9], ["2022-04", 6.3, 9],
  ["2022-07", 6.0, 12], ["2022-10", 5.3, 11], ["2023-01", 5.5, 8], ["2023-04", 5.8, 7],
  ["2023-07", 6.9, 6], ["2023-10", 6.6, 9], ["2024-01", 6.6, 10], ["2024-04", 6.5, 7],
  ["2024-07", 6.0, 9], ["2024-10", 5.6, 6], ["2025-01", 6.1, 4], ["2025-04", 6.1, 8],
  ["2025-07", 6.4, 8], ["2025-10", 6.4, 9], ["2026-01", 6.5, 7], ["2026-04", 6.9, 9],
  ["2026-07", 7.0, 9],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "harris-county",
  kicker: "Sun Belt · Harris County · 13 industrial and 18 office submarkets · 2019 to 2026",
  headline: "Two Houston industrial corridors absorbed 50.7 million square feet since 2019 as Galleria office vacancy reached 34.1%",
  dek: "Cushman & Wakefield's Northwest-Far and Southeast-Far industrial submarkets absorbed a net 50.7 million square feet from the fourth quarter of 2019 to the third quarter of 2026, 63.4% of the total for the 13 Harris County industrial submarkets in this story. Southeast-Far inventory grew 83.3%. Office vacancy across 18 Colliers submarkets was 29.2% in the third quarter of 2026, compared with 28.0% in early 2024. West Loop/Galleria reached 34.1%, and Greenway Plaza rose 4.7 points in a year. Data are quarterly Cushman & Wakefield industrial figures since 2019, Colliers office figures since 2024, and their 2026 Houston reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "50.7M sf", label: "Northwest-Far and Southeast-Far", detail: "Net industrial absorption in the two submarkets from 4Q 2019 to 3Q 2026, 63.4% of the 79.9 million square feet absorbed by the 13 Harris County industrial submarkets" },
    { value: "83.3%", label: "Southeast-Far inventory growth", detail: "Southeast-Far industrial inventory grew from 49.1 million square feet in 1Q 2019 to 90.0 million in 3Q 2026; its vacancy was 9.7% in 3Q 2026" },
    { value: "34.1%", label: "West Loop/Galleria office", detail: "Office vacancy in West Loop/Galleria, the county's second-largest office submarket at 22.6 million square feet, in 3Q 2026, up from 29.7% in 1Q 2024" },
    { value: "+4.7 pts", label: "Greenway Plaza office", detail: "Greenway Plaza office vacancy rose from 25.1% in 3Q 2025 to 29.8% in 3Q 2026, the largest one-year increase among the 18 office submarkets" },
  ],
  sections: [
    {
      heading: "Harris County industrial inventory and vacancy, 2019 to 2026",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield tracks 13 industrial submarkets that lie mostly in Harris County, from the 610 Loop and the Houston Ship Channel to Cypress, Katy, Humble and Bayport. Their combined inventory was 371.2 million square feet in the first quarter of 2019 and 487.6 million in the third quarter of 2026. Cushman & Wakefield revised several submarket inventories in the first quarters of 2020 and 2022. Over the 28 quarters from the fourth quarter of 2019 to the third quarter of 2026, the 13 submarkets absorbed a net 79.9 million square feet." },
        { kind: "p", text: "Weighted by inventory, their vacancy rose from 7.3% in early 2019 to 10.9% at the end of 2020, then fell to 5.3% in the fourth quarter of 2022. Space under construction peaked at 23.9 million square feet in the first quarter of 2023. Vacancy was 7.0% in the third quarter of 2026, with 14.2 million square feet under construction, and nine of the 13 submarkets had positive net absorption in the quarter." },
        { kind: "chart" },
        { kind: "quote", text: "Tesla's 1.2 msf lease at Cedar Port Industrial Park, Enchanted Rock's 648,720 sf at Generation Park and Spike Electric & Controls' 642,994 sf at Bayport South Business Park headlined the quarter, reflecting a wave of manufacturing, energy and electronics users committing to large footprints.", source: "Cushman & Wakefield, Houston Industrial MarketBeat, Q3 2026" },
      ],
    },
    {
      heading: "Northwest-Far, North-Far and Southeast-Far",
      blocks: [
        { kind: "p", text: "Northwest-Far, the largest industrial submarket, grew from 92.7 million square feet in early 2019 to 127.4 million in the third quarter of 2026, a 37.4% increase. It absorbed a net 23.4 million square feet from late 2019 to the third quarter of 2026. Its vacancy fell from 12.2% at the end of 2020 to a series low of 4.2% in the third quarter of 2025 and was 5.2% a year later. It holds 6.23 million of the 14.19 million square feet under construction in the 13 submarkets, 43.9%." },
        { kind: "quote", text: "Notable completions included Prologis Legacy Point Building 1 (1.0 msf) and Innerbelt Northwest Logistics Building 5 (955,460 square feet (sf)), both located in the Northwest-Far submarket.", source: "Cushman & Wakefield, Houston Industrial MarketBeat, Q2 2026" },
        { kind: "p", text: "North-Far grew 46.0% to 64.7 million square feet and absorbed 18.8 million square feet. Its vacancy peaked at 18.8% in the second quarter of 2020 and was 8.5% in the third quarter of 2026, with 4.04 million square feet under construction. North-Far extends north into Montgomery County." },
        { kind: "p", text: "Southeast-Far, which covers Bayport, La Porte and Baytown, grew from 49.1 million to 90.0 million square feet and absorbed a net 27.2 million square feet, the most of the 13 submarkets. It absorbed 2.92 million square feet in the third quarter of 2026, the most of any submarket that quarter. Its vacancy was 13.6% in the second quarter of 2021, 4.4% at the end of 2022 and 9.7% in the third quarter of 2026. Its warehouse asking rent rose from $6.10 to $7.75 a square foot a year, net. The submarket reaches into Chambers and Galveston counties." },
        { kind: "quote", text: "Development remained concentrated in the Northwest (6.3 msf) and North (4.7 msf) markets, which together accounted for 56.2% of space underway.", source: "Cushman & Wakefield, Houston Industrial MarketBeat, Q3 2026 (all of Houston)" },
      ],
    },
    {
      heading: "Industrial submarkets with rising vacancy",
      blocks: [
        { kind: "p", text: "Vacancy rose over the past year in several submarkets close to the urban core. South-Near went from 1.8% at the end of 2024 to 6.4% in the third quarter of 2026. Northwest-Near rose from 2.7% at the end of 2023 to 6.4%. Northeast-Far had the highest vacancy of the 13 submarkets at 15.0%." },
        {
          kind: "ranks",
          title: "Change in industrial vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Southwest-Near", value: -2.2 },
            { place: "Southeast-Mid", value: -2.1 },
            { place: "Northeast-Near", value: -0.5 },
          ],
          laggards: [
            { place: "South-Near", value: 2.9 },
            { place: "Northwest-Near", value: 1.3 },
            { place: "Northwest-Far", value: 1.0 },
            { place: "Southeast-Far", value: 0.9 },
          ],
          note: "Percentage-point change in overall industrial vacancy, Cushman & Wakefield submarkets. Southwest-Near is the smallest of the 13, at 4.4 million square feet.",
        },
        { kind: "quote", text: "Overall vacancy held at 6.3% in Q3 2026, unchanged QOQ and up 20 basis points (bps) YOY.", source: "Cushman & Wakefield, Houston Industrial MarketBeat, Q3 2026 (all of Houston)" },
      ],
    },
    {
      heading: "Harris County office vacancy",
      blocks: [
        { kind: "p", text: "Across 18 Colliers office submarkets in Harris County, with 175.1 million square feet, vacancy weighted by inventory was 28.0% in the first quarter of 2024 and 29.2% in the third quarter of 2026. Together they absorbed a net 155,748 square feet over the 11 quarters. North Belt/Greenspoint, at 44.4%, and FM 1960, at 44.2%, had the highest vacancy. Katy Freeway East had the lowest, 13.4%." },
        { kind: "p", text: "The CBD, the largest submarket at 38.0 million square feet, was 30.8% vacant in early 2024, 34.2% in the first quarter of 2025 and 32.8% in the third quarter of 2026. Its direct asking rent rose 15.5% over the period, to $45.37 a square foot a year, full service. West Loop/Galleria, at 22.6 million square feet, went from 29.7% to 34.1%. Katy Freeway West/Energy Corridor, at 21.1 million square feet, was 23.5% vacant." },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "North Belt/Greenspoint", value: -2.4 },
            { place: "NASA/Clear Lake", value: -2.3 },
            { place: "Westchase", value: -1.8 },
            { place: "Bellaire", value: -1.2 },
          ],
          laggards: [
            { place: "Greenway Plaza", value: 4.7 },
            { place: "Katy Freeway East", value: 4.0 },
            { place: "Katy Freeway West/Energy Corridor", value: 1.6 },
            { place: "Gulf Freeway/Pasadena", value: 1.1 },
          ],
          note: "Percentage-point change in total office vacancy, Colliers submarkets. South Main/Medical Center is left out because its inventory was revised during the year.",
        },
        { kind: "p", text: "Katy Freeway East absorbed a net 506,178 square feet in the first three quarters of 2026, and its vacancy rose from 9.4% to 13.4% in a year. Colliers' Q3 2026 report lists 324,450 square feet delivered there in 2026 and a direct asking rent of $50.04, the highest of the 18 submarkets. Greenway Plaza vacancy reached 29.8%, the highest since the Colliers series began in 2024, with 104,434 square feet under construction." },
        { kind: "quote", text: "Meanwhile, premier Class A assets continued to outperform the broader market, posting a vacancy rate of 12.5% and an availability rate of 16.8%.", source: "Colliers, Houston Office Report, Q3 2026 (all of Houston)" },
        { kind: "quote", text: "One of the quarter's most notable transactions was Williams Companies' acquisition of Williams Tower for more than $300 million, marking one of the largest office sales in Houston since 2019.", source: "Colliers, Houston Office Report, Q3 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Overall industrial vacancy across 13 Harris County submarkets, weighted by inventory (line), and the number of those submarkets with positive net absorption in the quarter (bars). Cushman & Wakefield quarterly reports, 1Q 2019 to 3Q 2026, excluding 2Q and 3Q 2019. North-Far extends into Montgomery County, West-Far into Fort Bend and Waller counties, and Southeast-Far into Chambers and Galveston counties.",
  lineLabel: "Industrial vacancy, inventory-weighted",
  barLabel: "Submarkets absorbing space",
  unit: "%",
  sources: [
    { label: "Cushman & Wakefield, Houston Industrial MarketBeat reports", detail: "30 quarterly reports, 1Q 2019 to 3Q 2026, excluding 3Q 2019, which was not available. Fields: overall vacancy, warehouse/distribution net asking rent per square foot per year, quarterly net absorption, space under construction and inventory for North-Near, North-Mid, North-Far, Northeast-Near, Northeast-Far, Northwest-Near, Northwest-Far, South-Near, Southeast-Near, Southeast-Mid, Southeast-Far, Southwest-Near and West-Far. The 2Q 2019 report gives only year-to-date absorption, so that quarter has none. South-Far, Southwest-Far, North-Montgomery County and Waller County lie mostly outside Harris County and are left out" },
    { label: "Colliers, Houston Office Reports", detail: "11 quarterly reports, 1Q 2024 to 3Q 2026: total vacancy rate, average direct full-service asking rent per square foot per year, quarterly net absorption, space under construction and inventory for CBD, Allen Parkway/Midtown, Bellaire, FM 1960, Greenway Plaza, Gulf Freeway/Pasadena, Katy Freeway East, Katy Freeway West/Energy Corridor, NASA/Clear Lake, North Belt/Greenspoint, Northwest, Richmond/Fountainview, San Felipe/Voss, South Main/Medical Center, Southwest, West Belt, West Loop/Galleria and Westchase. The Woodlands, Conroe/Montgomery County, East Fort Bend County/Sugar Land, Katy/Grand Parkway West and Southwest Far lie mostly outside Harris County, and six submarkets under 1 million square feet are left out. Earlier Colliers reports are not used because Colliers changed its tracked building set in 1Q 2024" },
    { label: "Cushman & Wakefield, Houston Industrial MarketBeats, Q2 and Q3 2026; Colliers, Houston Office Report, Q3 2026", detail: "Quoted for market commentary and transactions. Their market-wide figures cover the Houston metropolitan area" },
    { label: "Calculations", detail: "County-level rates are averages of the submarket rates weighted by inventory. Year-over-year comparisons skip quarters in which a publisher revised a submarket's inventory by more than 8% down or 15% up. Cushman & Wakefield's Houston office MarketBeats are not used because their submarket tables report availability rather than vacancy before Q3 2026." },
  ],
};
