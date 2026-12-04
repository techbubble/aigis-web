import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from bts_border_freight_ports_quarterly.csv
// (BTS Border Crossing Entry Data, aggregated to quarters) or is quoted from
// the TxDOT, UTEP Hunt Institute and Transport Canada reports in the folder.

export const sample: Sample = {
  id: "border-freight",
  title: "Border Freight",
  tagline: "BTS port counts + Texas, UTEP and Transport Canada reports",
  blurb: "Inbound trucks and trains at 101 U.S. land ports on the Mexico and Canada borders, quarterly since 2019, from the Bureau of Transportation Statistics. Read with TxDOT's border facts, the UTEP Hunt Institute's port-of-entry study and Transport Canada's 2025 annual report, it shows freight shifting south and the northern border weakening through the tariff year.",
  files: [
    "bts_border_freight_ports_quarterly.csv",
    "txdot_texas_mexico_border_facts_2025.pdf",
    "utep_hunt_us_mexico_ports_of_entry_2025.pdf",
    "transport_canada_transportation_in_canada_2025.pdf",
  ],
  sources: [
    { label: "BTS Border Crossing Entry Data, inbound trucks and trains at 101 ports, quarterly 2019 to 2026", kind: "table" },
    { label: "TxDOT Texas-Mexico Border Facts, March 2025", kind: "pdf" },
    { label: "UTEP Hunt Institute, U.S.-Mexico ports of entry, December 2025", kind: "pdf" },
    { label: "Transport Canada, Transportation in Canada 2025", kind: "pdf" },
  ],
  questions: [
    "Which ports lost the most trucks in this window, and on which border?",
    "When did Canada border truck traffic start falling in 2025?",
    "How much of the Mexico border's truck traffic goes through Laredo?",
    "What do the reports say about tariffs and cross-border trucking?",
  ],
  accent: "#10c45c",
  theme: "arctic",
  topic: "Trade",
  cover: "/samples/border-freight/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2019-Q1", 53.9, 21], ["2019-Q2", 52.6, 25], ["2019-Q3", 52.8, 17], ["2019-Q4", 53.3, 15],
  ["2020-Q1", 54.4, 14], ["2020-Q2", 55.0, 36], ["2020-Q3", 54.7, 22], ["2020-Q4", 55.7, 14],
  ["2021-Q1", 55.5, 13], ["2021-Q2", 55.9, 2], ["2021-Q3", 55.8, 10], ["2021-Q4", 54.9, 14],
  ["2022-Q1", 57.6, 22], ["2022-Q2", 56.2, 18], ["2022-Q3", 56.7, 21], ["2022-Q4", 57.3, 27],
  ["2023-Q1", 57.5, 20], ["2023-Q2", 57.1, 24], ["2023-Q3", 56.8, 27], ["2023-Q4", 57.0, 18],
  ["2024-Q1", 57.6, 25], ["2024-Q2", 57.9, 15], ["2024-Q3", 57.7, 9], ["2024-Q4", 58.1, 15],
  ["2025-Q1", 57.6, 11], ["2025-Q2", 59.7, 31], ["2025-Q3", 59.1, 28], ["2025-Q4", 59.8, 25],
  ["2026-Q1", 60.7, 28], ["2026-Q2", 58.9, 17], ["2026-Q3", 58.4, 19],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "border-freight",
  kicker: "Trade · 101 land ports · 2019 to 2026",
  headline: "Truck freight shifted to the Mexican border",
  dek: "Inbound trucks from Mexico rose 17.8% between 2019 and 2025 while trucks from Canada fell 7.3%. Laredo alone now handles more than half as many trucks as the entire northern border. Seven years of BTS port counts, read with reports from TxDOT, the UTEP Hunt Institute and Transport Canada.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "59.0%", label: "Mexico border share", detail: "Share of all inbound U.S. truck crossings entering from Mexico in 2025, up from 53.1% in 2019" },
    { value: "2.95M", label: "Trucks at Laredo", detail: "Inbound trucks at Laredo, Texas in 2025, 38.8% of the Mexico border total" },
    { value: "+17.8% vs -7.3%", label: "Mexico vs Canada", detail: "Change in inbound trucks from 2019 to 2025 on each border" },
    { value: "-10.5%", label: "Canada, Q1 2026", detail: "Canada border trucks against a year earlier, the steepest drop outside the 2020 lockdown quarter" },
  ],
  sections: [
    {
      heading: "The southern border pulled ahead",
      blocks: [
        { kind: "p", text: "In 2019, 6.44 million trucks entered the United States from Mexico and 5.68 million from Canada, a gap of 759,097. By 2025 the gap had tripled to 2.32 million: 7.59 million trucks crossed from Mexico and 5.27 million from Canada. The Mexico border's share of inbound trucks rose from 53.1% to 59.0% over those six years." },
        { kind: "p", text: "The two borders moved differently after the pandemic. Mexico border traffic set a new high every year from 2021 to 2024, reaching 7.62 million. The Canada border never regained its 2019 level; its best year since was 2021, at 5.57 million." },
        { kind: "chart" },
      ],
    },
    {
      heading: "Laredo and the Texas gateways",
      blocks: [
        { kind: "p", text: "Laredo is the center of the shift. Inbound trucks there rose 28.0% from 2019 to 2024, to 3.03 million, before easing 2.7% in 2025 to 2.95 million. That was 38.8% of all trucks from Mexico, up from 36.7% in 2019, and 55.9% of the total for the entire Canada border." },
        { kind: "quote", text: "More than six out of every ten commercial trucks crossing the Texas-Mexico border in 2024 passed through the Laredo Region.", source: "TxDOT Texas-Mexico Border Facts, March 2025" },
        { kind: "quote", text: "Laredo led by a wide margin, processing $339.0 billion, or 46.0% of all land trade through the U.S.-Mexico border.", source: "UTEP Hunt Institute, U.S.-Mexico ports of entry, December 2025" },
        { kind: "p", text: "The fastest growth came upriver. Eagle Pass more than doubled, from 179,832 trucks in 2019 to 368,985 in 2025, with year-over-year gains above 49% in each of the first three quarters of 2025. The Hunt Institute ties the port's rise to rail mergers that expanded cross-border capacity. The surge did not last; through the first three quarters of 2026, Eagle Pass trucks were down 22.8% on the year." },
        { kind: "quote", text: "Between 2023 and 2024, Eagle Pass was the second-fastest growing port of entry among the top six on the U.S.–Mexico border, outpacing Laredo, El Paso, Otay Mesa, and Hidalgo.", source: "UTEP Hunt Institute, U.S.-Mexico ports of entry, December 2025" },
      ],
    },
    {
      heading: "2025: the northern lanes thinned",
      blocks: [
        { kind: "p", text: "Through the first quarter of 2025 both borders were close to flat. From the second quarter on, they split. Canada border trucks fell 8.9% on the year in the second quarter, 5.4% in the third, 7.4% in the fourth and 10.5% in the first quarter of 2026. Over the same four quarters the Mexico border moved between -2.2% and +1.5%. For 2025 as a whole, Canada border trucks fell 5.1% to 5.27 million." },
        { kind: "quote", text: "The largest drops were in goods affected by tariffs. Iron and steel exports fell 28%, aluminum fell 14%, and motor vehicles and parts declined 8%.", source: "Transport Canada, Transportation in Canada 2025" },
        { kind: "quote", text: "Cross-border truck volumes declined as trade in automotive products, machinery, forest products, and metals decreased.", source: "Transport Canada, Transportation in Canada 2025" },
        { kind: "p", text: "Michigan shows the decline and a reshuffle at once. Detroit, the busiest northern port, lost 19.0% of its trucks in 2025 while Port Huron gained 15.8%; together the two crossings fell 5.2%. In 2026 the flow reversed, with Detroit up 33.5% and Port Huron down 29.0% in the third quarter." },
        {
          kind: "ranks",
          title: "Change in inbound trucks, 2019 to 2025",
          leaders: [
            { place: "Eagle Pass, TX", value: 105.2 },
            { place: "Port Huron, MI", value: 31.2 },
            { place: "Santa Teresa, NM", value: 28.4 },
            { place: "Laredo, TX", value: 24.6 },
            { place: "Nogales, AZ", value: 16.9 },
          ],
          laggards: [
            { place: "Detroit, MI", value: -26.5 },
            { place: "Sumas, WA", value: -14.3 },
            { place: "Blaine, WA", value: -10.6 },
            { place: "Alexandria Bay, NY", value: -9.7 },
            { place: "Champlain Rouses Point, NY", value: -9.6 },
          ],
          note: "BTS Border Crossing Entry Data, ports with at least 100,000 inbound trucks in 2019. El Paso includes Ysleta, which BTS has counted separately since March 2020.",
        },
      ],
    },
    {
      heading: "Where it stands",
      blocks: [
        { kind: "p", text: "In the first quarter of 2026 the Mexico border carried 60.7% of inbound trucks, the highest share in the series. Canada border traffic then edged up on a weak base, by 3.1% in the second quarter and 1.2% in the third, but through September it was still 2.2% below the same months of 2025 and 8.7% below 2019. The Mexico border held level with 2025 and stood 17.6% above 2019." },
        { kind: "p", text: "Laredo posted 773,501 trucks in the third quarter of 2026, up 4.0% on the year and its second-busiest quarter in the series, behind the second quarter of 2024. In 2025 the busiest truck crossing into the United States handled 22.9% of all inbound trucks from both borders." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Mexico border share of all inbound truck crossings into the U.S. (line) and the number of ports handling at least 5,000 trucks in the quarter that had fewer trucks than a year earlier (bars). BTS Border Crossing Entry Data, quarterly sums of monthly counts.",
  lineLabel: "Mexico border share of inbound trucks",
  barLabel: "Ports declining",
  unit: "%",
  explore: [
    "Move the timeline window to the second quarter of 2025 and compare the two borders",
    "Ask which ports gained the most trucks in any window, and why",
    "Zoom to Michigan and watch trucks shift between Detroit and Port Huron",
    "Switch on tariff announcements or peso exchange rates as outside context",
  ],
  sources: [
    { label: "BTS Border Crossing Entry Data", detail: "Inbound trucks and trains at 101 land ports, monthly counts summed to quarters, January 2019 to September 2026" },
    { label: "TxDOT Texas-Mexico Border Facts", detail: "2024 crossings and trade by Texas border region, March 2025" },
    { label: "UTEP Hunt Institute, U.S.-Mexico ports of entry", detail: "2024 trade by port for the top six land ports, December 2025" },
    { label: "Transport Canada, Transportation in Canada 2025", detail: "Canadian trade, trucking and rail in the tariff year" },
  ],
};
