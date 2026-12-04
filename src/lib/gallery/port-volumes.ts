import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from bts_port_container_teu_monthly.csv
// (BTS compilation of monthly TEU counts published by nine U.S. ports) or is
// quoted from the BTS Port Performance report and the CRS tariff tracker.

export const sample: Sample = {
  id: "port-volumes",
  title: "U.S. Container Ports",
  tagline: "BTS port container counts + BTS and CRS reports",
  blurb: "Monthly loaded imports, loaded exports and empty exports in TEUs at nine major U.S. container ports, January 2019 to September 2026, compiled by the Bureau of Transportation Statistics from the ports' own figures. Read together with the BTS Port Performance 2026 Annual Report and the CRS tracker of 2025 tariff actions, it shows how each port rode the tariff swings and which coast came out ahead.",
  files: ["bts_port_container_teu_monthly.csv", "bts_port_performance_2026_annual_report.pdf", "crs_presidential_2025_tariff_actions.pdf"],
  sources: [
    { label: "BTS container TEUs at nine U.S. ports, monthly 2019 to 2026", kind: "table" },
    { label: "BTS Port Performance Freight Statistics: 2026 Annual Report", kind: "pdf" },
    { label: "CRS, Presidential 2025 Tariff Actions: Timeline and Status", kind: "pdf" },
  ],
  questions: [
    "Which ports fell hardest after the April 2025 tariffs?",
    "Did the East Coast gain share from the West Coast in this window?",
    "When did imports at Los Angeles and Long Beach recover?",
    "Show the ports where empty exports outran loaded exports",
  ],
  accent: "#10c45c",
  theme: "arctic",
  topic: "Trade",
  cover: "/samples/port-volumes/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2024-01", 9.1, 2], ["2024-02", 26.5, 1], ["2024-03", 19.9, 0], ["2024-04", 15.3, 0],
  ["2024-05", 5.5, 3], ["2024-06", 19.9, 1], ["2024-07", 21.6, 1], ["2024-08", 19.5, 1],
  ["2024-09", 12.2, 0], ["2024-10", 9.7, 4], ["2024-11", 14.0, 1], ["2024-12", 14.2, 2],
  ["2025-01", 13.7, 3], ["2025-02", 4.2, 2], ["2025-03", 11.1, 0], ["2025-04", 9.6, 2],
  ["2025-05", -4.3, 5], ["2025-06", -10.4, 8], ["2025-07", 3.2, 5], ["2025-08", 0.2, 4],
  ["2025-09", -7.1, 8], ["2025-10", -8.0, 7], ["2025-11", -5.7, 7], ["2025-12", -6.0, 9],
  ["2026-01", -5.3, 5], ["2026-02", -6.3, 7], ["2026-03", 1.0, 6], ["2026-04", -7.7, 8],
  ["2026-05", 15.9, 1], ["2026-06", 13.7, 2], ["2026-07", -3.9, 7], ["2026-08", -0.9, 5],
  ["2026-09", 13.0, 3],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "port-volumes",
  kicker: "Trade · 9 container ports · 2019 to 2026",
  headline: "The tariff swings ended with Southern California on top",
  dek: "Container imports surged ahead of the 2025 tariffs, dropped when they hit, and swung back. By September 2026 Los Angeles and Long Beach were each handling more loaded imports than in any month since 2019, while Seattle-Tacoma and Charleston lost ground. BTS monthly container counts for nine major ports, read with the BTS Port Performance report and the CRS tariff tracker.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "+9.6%", label: "Front-loading", detail: "Loaded imports at the nine ports, January to April 2025 versus the same months of 2024" },
    { value: "-10.4%", label: "June 2025", detail: "Loaded imports at the nine ports versus June 2024, after the April tariffs. Eight of the nine were down" },
    { value: "545,696", label: "Los Angeles, September 2026", detail: "Loaded import TEUs, the port's busiest month since 2019. Long Beach set its own high the same month at 509,390" },
    { value: "-17.2%", label: "Seattle-Tacoma", detail: "Loaded imports, January to September 2026 versus 2024, the steepest decline of the nine ports" },
  ],
  sections: [
    {
      heading: "Importers moved first",
      blocks: [
        { kind: "p", text: "Loaded imports at the nine ports in the set totaled 8,179,507 TEUs from January to April 2025, 9.6% more than in the same months of 2024. January alone was up 13.7% on the year. The BTS annual report saw the same rush in ship capacity:" },
        { kind: "quote", text: "Containership capacity remained elevated throughout the spring of 2025 as companies imported inventory to manage risks associated with changing economic policy.", source: "BTS Port Performance Freight Statistics: 2026 Annual Report" },
        { kind: "p", text: "Then the April tariffs landed." },
        { kind: "quote", text: "Apr. 8-9: President increases the rate on goods from China from 34% to 84% and then from 84% to 125%, effective April 10.", source: "CRS, Presidential 2025 Tariff Actions: Timeline and Status" },
        { kind: "p", text: "Loaded imports fell 4.3% year over year in May 2025 and 10.4% in June, with eight of the nine ports down. In June, Seattle-Tacoma was down 27.3%, Long Beach 16.9%, New York and New Jersey 16.1% and Savannah 15.5%. Los Angeles was the exception, up 9.7%." },
        { kind: "chart" },
      ],
    },
    {
      heading: "A summer rebound, then a long slide",
      blocks: [
        { kind: "quote", text: "May 12-14: Following an agreement with China, President reduces rate on China from 125% to 10% for a 90-day period.", source: "CRS, Presidential 2025 Tariff Actions: Timeline and Status" },
        { kind: "p", text: "The rebound came in July. Loaded imports at the nine ports jumped 22.0% from June to 2,283,488 TEUs in July 2025, the second-busiest month since 2019 after May 2022. It did not last. From September to December 2025 loaded imports ran 6.7% below the same months of 2024, and in December all nine ports were below their year-earlier level." },
        { kind: "p", text: "For the full year the swings nearly cancelled out. The nine ports handled 24,220,784 loaded import TEUs in 2025, 0.3% fewer than in 2024. Loaded exports fell 0.4%, and empty containers shipped back out rose 2.4%." },
      ],
    },
    {
      heading: "East against West",
      blocks: [
        { kind: "p", text: "In 2022 the East Coast came close to overtaking the West. The four West Coast ports in the set took 47.7% of loaded imports that year and the four East Coast ports 44.4%; from August to December 2022 the East handled more. By 2024 the West was back to 50.8%." },
        { kind: "p", text: "The tariff shock tipped the balance once more. In May 2025 the East Coast ports handled 46.8% of loaded imports and the West Coast 44.2%, the only month since July 2023 with the East ahead. The East Coast was also where ships queued that year." },
        { kind: "quote", text: "In 2025, East Coast ports had the greatest number of containerships waiting to enter", source: "BTS Port Performance Freight Statistics: 2026 Annual Report" },
        { kind: "p", text: "It did not hold. In September 2026 the West Coast took 54.4% of loaded imports, its highest share since February 2021, and the East Coast 37.9%, its lowest in the series. Port Houston, the only Gulf port in the set, posted its own busiest month in May 2026 at 188,276 TEUs." },
      ],
    },
    {
      heading: "Winners and losers",
      blocks: [
        { kind: "p", text: "Comparing January to September 2026 with the same months of 2024, before the tariffs, Long Beach gained the most. Los Angeles and Long Beach together handled 42.7% of the nine ports' loaded imports, up from 40.8% in 2024 and 38.5% in 2022. In September 2026 Long Beach was up 31.3% on the year and Los Angeles 18.6%." },
        {
          kind: "ranks",
          title: "Loaded imports, January to September 2026 versus the same months of 2024",
          leaders: [
            { place: "Port of Long Beach", value: 11.3 },
            { place: "Port Houston", value: 8.9 },
            { place: "Port of Savannah", value: 7.1 },
            { place: "Port of Los Angeles", value: 6.2 },
            { place: "Port of New York and New Jersey", value: 1.8 },
          ],
          laggards: [
            { place: "Seattle-Tacoma", value: -17.2 },
            { place: "Port of Charleston", value: -6.9 },
            { place: "Port of Virginia", value: -4.3 },
            { place: "Port of Oakland", value: -1.6 },
          ],
          note: "BTS compilation of port-published TEU counts, nine ports, loaded imports only.",
        },
        { kind: "p", text: "Seattle-Tacoma had the hardest run: loaded imports fell 10.3% in 2025, then another 12.2% in January to September 2026 against the same months of 2025. Charleston fell 8.2% over the same nine months after a flat 2025. Southern California's lead is long-standing; the BTS report, using 2023 data, already ranked it first." },
        { kind: "quote", text: "The Port of Los Angeles handled the most loaded imports, the Port of Houston the most loaded exports, and the Port of Honolulu the most domestic TEUs.", source: "BTS Port Performance Freight Statistics: 2026 Annual Report" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Year-over-year change in loaded import TEUs across nine ports (line) and the number of those ports handling fewer loaded imports than a year earlier (bars). BTS compilation of monthly TEU counts published by the ports of Los Angeles, Long Beach, Oakland, Seattle-Tacoma, New York and New Jersey, Savannah, Virginia, Charleston and Houston.",
  lineLabel: "Loaded imports, change on a year earlier",
  barLabel: "Ports falling",
  unit: "%",
  explore: [
    "Move the timeline window to April through June 2025 and watch the West Coast drop",
    "Ask which ports gained share in any window, and from which coast",
    "Ask where empty containers shipped out outnumbered loaded exports, and when",
    "Zoom to the East Coast and get a briefing for just those ports",
  ],
  sources: [
    { label: "BTS container TEUs at select U.S. ports", detail: "Loaded imports, loaded exports and empty exports, nine ports, monthly, January 2019 to September 2026" },
    { label: "BTS Port Performance Freight Statistics: 2026 Annual Report", detail: "Chapters 1 to 4: ship capacity, anchorage queues and container throughput by port" },
    { label: "CRS, Presidential 2025 Tariff Actions: Timeline and Status", detail: "Report R48549, updated January 12, 2026: tariff actions and the U.S.-China truces" },
  ],
};
