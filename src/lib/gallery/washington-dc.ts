import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from washington_dc_office_submarkets.csv
// (overall vacancy, full-service asking rent for all classes, quarterly net
// absorption, space under construction and inventory for Cushman &
// Wakefield's seven District of Columbia office submarkets, transcribed from
// the market statistics tables of its quarterly Washington, DC Office
// MarketBeat reports, 1Q 2019 to 3Q 2026; the 2Q 2020 report was not
// available), or is quoted from Cushman & Wakefield's Q3 2026, Q3 2025 and
// Q1 2025 Washington, DC Office MarketBeats or Savills' Washington, D.C.
// Office Market in Minutes for Q3 2026. District-level rates and vacant space
// are inventory-weighted from the submarket rates, computed for this story;
// the rates match Cushman & Wakefield's published totals to within 0.1 point.

export const sample: Sample = {
  id: "washington-dc",
  title: "Washington, DC Commercial Real Estate",
  tagline: "Cushman & Wakefield submarket vacancy with Cushman & Wakefield and Savills reports",
  blurb: "Quarterly office vacancy, asking rents, net absorption and construction for the District of Columbia's seven office submarkets, including the CBD, East End, Capitol Hill/NoMa, Capitol Riverfront, Southwest, West End/Georgetown and Uptown, from 2019 to the third quarter of 2026. Includes Cushman & Wakefield and Savills reports on federal leasing and office-to-residential conversions.",
  files: [
    "washington_dc_office_submarkets.csv",
    "cushman_wakefield_washington_dc_office_q3_2026.pdf",
    "savills_washington_dc_office_q3_2026.pdf",
    "cushman_wakefield_washington_dc_office_q3_2025.pdf",
    "cushman_wakefield_washington_dc_office_q1_2025.pdf",
  ],
  sources: [
    { label: "Office vacancy and rents by submarket, Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Cushman & Wakefield Washington, DC Office MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Savills Washington, D.C. Office Market in Minutes, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Washington, DC Office MarketBeat, Q3 2025", kind: "pdf" },
    { label: "Cushman & Wakefield Washington, DC Office MarketBeat, Q1 2025", kind: "pdf" },
  ],
  accent: "#1769ff",
  theme: "parchment",
  topic: "East",
  cover: "/samples/washington-dc/cover.jpg",
};

// Office vacancy across the seven submarkets, weighted by inventory, and the
// number of submarkets above their year-earlier rate. 2Q 2020 is missing, so
// 2Q 2021 has no year-earlier comparison (bar of 0); the bars start in 2020.
const SERIES: Story["series"] = [
  ["2019-01", 13.3, 0], ["2019-04", 13.9, 0], ["2019-07", 14.2, 0], ["2019-10", 14.8, 0],
  ["2020-01", 15.8, 4], ["2020-07", 16.7, 4], ["2020-10", 17.0, 4], ["2021-01", 17.8, 6],
  ["2021-04", 18.2, 0], ["2021-07", 18.4, 6], ["2021-10", 18.7, 7], ["2022-01", 18.4, 5],
  ["2022-04", 18.3, 4], ["2022-07", 18.8, 5], ["2022-10", 19.5, 7], ["2023-01", 19.7, 6],
  ["2023-04", 20.0, 6], ["2023-07", 20.3, 6], ["2023-10", 20.7, 6], ["2024-01", 21.2, 6],
  ["2024-04", 21.7, 7], ["2024-07", 21.9, 7], ["2024-10", 21.8, 5], ["2025-01", 21.5, 2],
  ["2025-04", 21.8, 3], ["2025-07", 22.1, 2], ["2025-10", 22.8, 5], ["2026-01", 23.1, 6],
  ["2026-04", 23.3, 6], ["2026-07", 23.5, 6],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "washington-dc",
  kicker: "East · District of Columbia · 7 office submarkets · 2019 to 2026",
  headline: "Washington, DC office vacancy rose from 14.8% to 23.5% as West End/Georgetown reached 30.0%",
  dek: "Office vacancy across the District's seven submarkets was 14.8% at the end of 2019 and 23.5% in the third quarter of 2026, the highest in the series, with six of the seven above their year-earlier rates. West End/Georgetown reached 30.0% and the CBD 26.1%. Inventory fell by 1.7 million square feet from mid-2024; Cushman & Wakefield counted 2.1 million square feet removed for residential and hospitality conversions from mid-2024 to the third quarter of 2025. Data are quarterly Cushman & Wakefield submarket figures since 2019, with its 2025 and 2026 reports and Savills' Q3 2026 report on federal leasing.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "23.5%", label: "DC office vacancy", detail: "Overall vacancy across the seven submarkets in 3Q 2026, weighted by inventory, the highest since 2019, up from 14.8% in 4Q 2019 and 13.3% in 1Q 2019" },
    { value: "30.0%", label: "West End/Georgetown", detail: "The highest vacancy of the seven submarkets in 3Q 2026, up 5.1 points in a year and from 15.3% in 4Q 2019" },
    { value: "26.1%", label: "CBD vacancy", detail: "Vacancy in the 35.5 million square foot CBD in 3Q 2026, its highest since 2019 and up in each of the past seven quarters, from 14.6% in 4Q 2019" },
    { value: "-1.07M sf", label: "2025 net absorption", detail: "Sum of the four quarterly net absorption figures across the seven submarkets in 2025; the quarterly figures summed to a negative total in every year from 2020 to 2025" },
  ],
  sections: [
    {
      heading: "Office vacancy, 2019 to 2026",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield divides the District's 111.5 million square feet of tracked office space into seven submarkets: the CBD, the East End, Capitol Hill/NoMa, West End/Georgetown, Uptown, Southwest and Capitol Riverfront. Weighted by inventory, their combined vacancy was 13.3% in the first quarter of 2019 and 14.8% at the end of that year. It passed 20% in the second quarter of 2023 and was 23.5% in the third quarter of 2026, the highest in the series." },
        { kind: "p", text: "Vacant space, computed from each submarket's rate and inventory, rose from 16.7 million square feet at the end of 2019 to 26.2 million in the third quarter of 2026. All seven submarkets were above their year-earlier rates at the end of 2021, at the end of 2022 and in the second and third quarters of 2024. In the first and third quarters of 2025, two of the seven were. In the third quarter of 2026, six were." },
        { kind: "chart" },
        { kind: "p", text: "Net absorption across the seven submarkets, summed from the quarterly figures, was a positive 849,512 square feet in 2019 and negative in every year from 2020 to 2025. The 2025 total was negative 1.07 million square feet. From the first quarter of 2020 to the third quarter of 2026, the quarterly figures sum to negative 4.86 million square feet." },
        { kind: "quote", text: "Vacancy rose to 23.5% in Q3 2026, up 20 basis points (bps) quarter-over-quarter and 140 bps YOY.", source: "Cushman & Wakefield, Washington, DC Office MarketBeat, Q3 2026" },
        { kind: "p", text: "Cushman & Wakefield's Q3 2026 report puts Class A vacancy at 19.4%, up 0.8 point in a year, Class B at 28.4%, up 1.7 points, and trophy office, a subset of Class A, at 12.4%." },
      ],
    },
    {
      heading: "Vacancy by submarket",
      blocks: [
        { kind: "p", text: "West End/Georgetown had the highest vacancy of the seven in the third quarter of 2026, at 30.0%, up from 15.3% at the end of 2019 and from 24.9% a year earlier. In the third quarter it recorded 74,758 square feet of negative net absorption. The CBD, at 35.5 million square feet, was 26.1% vacant, up from 14.6% at the end of 2019 and up in each of the past seven quarters." },
        { kind: "p", text: "The East End, the largest submarket, was 24.9% vacant, against 18.1% at the end of 2019; its inventory fell from 39.3 million to 37.9 million square feet over that period. Its 320,223 square feet under construction is the only office construction in the seven submarkets. Uptown went from 12.9% to 22.8%. Capitol Hill/NoMa, at 16.9%, and Southwest, at 17.0%, had the lowest rates. In the 30 quarters reported since 2019, Capitol Hill/NoMa's quarterly net absorption sums to a positive 1.23 million square feet, the largest of the seven; the CBD's sums to negative 1.96 million and the East End's to negative 1.89 million." },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Capitol Riverfront", value: -0.7 },
            { place: "Capitol Hill/NoMa", value: 0.6 },
            { place: "East End", value: 1.1 },
          ],
          laggards: [
            { place: "West End/Georgetown", value: 5.1 },
            { place: "Uptown", value: 3.2 },
            { place: "Southwest", value: 1.7 },
            { place: "CBD", value: 1.5 },
          ],
          note: "Percentage-point change in overall office vacancy, Cushman & Wakefield submarkets. Capitol Riverfront was the only one of the seven below its year-earlier rate.",
        },
        { kind: "p", text: "Capitol Riverfront was 7.3% vacant at the end of 2020. In the first quarter of 2021 Cushman & Wakefield's inventory for the submarket went from 3.9 million to 2.8 million square feet and its vacancy rate from 7.3% to 20.5%. The rate peaked at 25.8% in the third quarter of 2024 and was 24.3% in the third quarter of 2026." },
        { kind: "quote", text: "The quarter's largest new deal came from Google, which signed for 209,000 sf at 500 N Capitol St NE. The space will be vacated by McDermott Will & Schulte, which is relocating to BXP's new development at 725 12th St NW.", source: "Cushman & Wakefield, Washington, DC Office MarketBeat, Q3 2026" },
      ],
    },
    {
      heading: "Federal leasing",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield's Q1 2025 report states that a 350,000-square-foot lease at 1875 Pennsylvania Avenue NW, signed in 2024, was voided when the U.S. Agency for Global Media's Voice of America was dissolved." },
        { kind: "quote", text: "Of the 676 lease terminations across the U.S. federal leased footprint (75% of which are under 10,000 sf), only 24 leases totaling 1.7 msf have been targeted in the DC Metro. These make up 4.0% of the region’s 43.3 msf GSA leased portfolio and 0.56% of the overall DC Metro office inventory.", source: "Cushman & Wakefield, Washington, DC Office MarketBeat, Q1 2025" },
        { kind: "quote", text: "Government leasing activity picked up in Q3 following a slow start to the year, totaling 495,000 sf across four transactions.", source: "Cushman & Wakefield, Washington, DC Office MarketBeat, Q3 2026" },
        { kind: "quote", text: "A significant government move-out highlighted Q3, with the Department of Veterans Affairs vacating 77,000 sf at 425 Eye St NW.", source: "Cushman & Wakefield, Washington, DC Office MarketBeat, Q3 2026" },
        { kind: "quote", text: "In fact, GSA leasing volume is on pace to decline from 2025, with fewer deals over 100,000 sf signed through three quarters.", source: "Savills, Washington, D.C. Office Market in Minutes, Q3 2026" },
        { kind: "p", text: "The largest government lease in Savills' Q3 2026 table is the D.C. government's renewal of 164,110 square feet at 1050 1st Street NE in NoMa." },
      ],
    },
    {
      heading: "Conversions and inventory",
      blocks: [
        { kind: "p", text: "Inventory across the seven submarkets peaked at 113.6 million square feet in the first quarter of 2022. It was 113.2 million in the second quarter of 2024 and 111.5 million in the third quarter of 2026, 1.7 million square feet less. The East End's inventory fell by 1.5 million square feet in the first quarter of 2025 and Southwest 433,467 square feet in the second." },
        { kind: "quote", text: "Despite negative absorption, overall vacancy growth was partially offset by 2.1 msf of inventory removed since Q2 2024 for residential and hospitality conversions.", source: "Cushman & Wakefield, Washington, DC Office MarketBeat, Q3 2025" },
        { kind: "quote", text: "In Q3, three additional buildings were removed from office stock: 1990 K St, NW and 1200 18th St, NW, both converting to residential, and 1337 Connecticut Ave, NW, which is being converted into a hotel.", source: "Cushman & Wakefield, Washington, DC Office MarketBeat, Q3 2025" },
        { kind: "quote", text: "Despite ongoing occupancy losses, vacancy growth has been partially offset by continued inventory reduction, as buildings are removed from the competitive stock for residential conversion or repositioning.", source: "Cushman & Wakefield, Washington, DC Office MarketBeat, Q3 2026" },
        { kind: "p", text: "Savills, which measures the market differently, put District office inventory at 122.8 million square feet in the third quarter of 2025 and 118.1 million a year later, a decline of 4.7 million square feet, with an availability rate of 24.0%." },
      ],
    },
    {
      heading: "Asking rents",
      blocks: [
        { kind: "p", text: "Average full-service asking rents changed little in the largest submarkets. The CBD's was $56.61 a square foot a year in the third quarter of 2026, against $56.74 at the end of 2019, and the East End's was $56.93, against $57.38. Capitol Hill/NoMa's fell 3.2% to $51.97. Capitol Riverfront had the highest all-class asking rent of the seven, at $57.82, up 13.2% from $51.08 at the end of 2019. Uptown's $43.43 was the lowest." },
        { kind: "p", text: "Cushman & Wakefield's Q3 2026 table puts Class A asking rents at $66.92 in the CBD and $65.50 in the East End. Its report states that tenant improvement allowances averaged about $156 a square foot, against nearly $100 in 2019." },
        { kind: "quote", text: "Average full-service asking rents in Washington, D.C. stood at $55.15 per square foot (psf) in Q3, down $0.20 YOY. Class A rents rose $1.08 psf YOY to $61.56, while Class B rents declined $0.04 YOY to $53.09 psf, and Class C rents fell $0.73 YOY to $44.54 psf.", source: "Cushman & Wakefield, Washington, DC Office MarketBeat, Q3 2026" },
        { kind: "p", text: "Savills reports that Sheppard is relocating to 107,227 square feet at 2033 K Street NW and that the building is set to add three floors and a penthouse in a redevelopment." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Overall office vacancy across the seven District of Columbia submarkets, weighted by inventory (line), and the number of the seven above their year-earlier rate (bars). Cushman & Wakefield quarterly MarketBeats, 1Q 2019 to 3Q 2026; 2Q 2020 is missing and the bars start in 2020.",
  lineLabel: "DC office vacancy",
  barLabel: "Submarkets rising",
  unit: "%",
  sources: [
    { label: "Cushman & Wakefield, Washington, DC Office MarketBeats", detail: "30 quarterly reports, 1Q 2019 to 3Q 2026, excluding 2Q 2020, which was not available: overall vacancy, full-service asking rent for all classes per square foot per year, quarterly net absorption, space under construction and inventory for the CBD, East End, Capitol Hill/NoMa, West End/Georgetown, Uptown, Southwest and Capitol Riverfront. Inventory is restated from time to time; Capitol Riverfront's fell from 3.9 million to 2.8 million square feet in 1Q 2021. The Q3 2026, Q3 2025 and Q1 2025 reports are quoted" },
    { label: "Savills, Washington, D.C. Office Market in Minutes, Q3 2026", detail: "Inventory, availability, asking rents and notable leases for the District. Savills measures availability rather than vacancy and uses a different inventory; its figures are quoted and are not used in the series" },
    { label: "Calculations", detail: "District-level rates are averages of the submarket rates weighted by inventory and match Cushman & Wakefield's published totals to within 0.1 point. Vacant space is each submarket's rate times its inventory. Annual net absorption is the sum of the quarterly figures as first published; Cushman & Wakefield's year-to-date figures include later revisions." },
  ],
};
