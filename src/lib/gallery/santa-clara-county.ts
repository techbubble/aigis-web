import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from santa_clara_county_commercial_submarkets.csv
// (total vacancy, asking rent, net absorption, space under construction and
// inventory for eight Santa Clara County submarkets, transcribed from Kidder
// Mathews' quarterly Silicon Valley office, R&D and industrial reports, 1Q 2019
// to 3Q 2026), or is quoted from Kidder Mathews' 3Q 2026 office and R&D
// reports, its 1Q 2026 R&D report, or Cushman & Wakefield's Q3 2026 Silicon
// Valley office MarketBeat. County-level rates are inventory-weighted averages
// of the submarket rates, computed for this story.

export const sample: Sample = {
  id: "santa-clara-county",
  title: "Santa Clara County Commercial Real Estate",
  tagline: "Kidder Mathews submarket vacancy + Kidder Mathews and Cushman & Wakefield reports",
  blurb: "Office, R&D and industrial vacancy, rents and absorption for eight Santa Clara County submarkets, every quarter from 2019 to the third quarter of 2026, read with the latest Kidder Mathews and Cushman & Wakefield reports. It shows where the office market has started to recover, where it has not, and why R&D space is still emptying.",
  files: [
    "santa_clara_county_commercial_submarkets.csv",
    "kidder_mathews_silicon_valley_office_3q_2026.pdf",
    "kidder_mathews_silicon_valley_rd_3q_2026.pdf",
    "cushman_wakefield_silicon_valley_office_q3_2026.pdf",
  ],
  sources: [
    { label: "Office, R&D and industrial vacancy by submarket, Kidder Mathews, 2019 to 2026", kind: "table" },
    { label: "Kidder Mathews Silicon Valley Office, 3Q 2026", kind: "pdf" },
    { label: "Kidder Mathews Silicon Valley R&D, 3Q 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Silicon Valley Office MarketBeat, Q3 2026", kind: "pdf" },
  ],
  questions: [
    "Which submarkets have office vacancy falling, and which are still rising?",
    "How did Sunnyvale's office vacancy change after Google's and Amazon's 2026 commitments?",
    "Where is R&D vacancy highest, and how fast did it rise in Palo Alto?",
    "How does Downtown San Jose compare with North San Jose?",
  ],
  accent: "#1769ff",
  theme: "terracotta",
  topic: "Bay Area",
  cover: "/samples/santa-clara-county/cover.jpg",
};

// Office vacancy across the eight submarkets, weighted by inventory, and the
// number of submarkets above their year-earlier rate.
const SERIES: Story["series"] = [
  ["2019-01", 9.9, 0], ["2019-04", 9.4, 0], ["2019-07", 8.4, 0], ["2019-10", 9.4, 0],
  ["2020-01", 9.3, 3], ["2020-04", 9.3, 4], ["2020-07", 9.6, 6], ["2020-10", 10.9, 5],
  ["2021-01", 11.4, 8], ["2021-04", 12.8, 8], ["2021-07", 13.6, 7], ["2021-10", 12.9, 5],
  ["2022-01", 12.6, 4], ["2022-04", 13.2, 5], ["2022-07", 12.6, 3], ["2022-10", 12.6, 2],
  ["2023-01", 12.9, 4], ["2023-04", 14.2, 4], ["2023-07", 14.8, 6], ["2023-10", 16.2, 6],
  ["2024-01", 16.7, 5], ["2024-04", 16.3, 4], ["2024-07", 16.7, 6], ["2024-10", 16.2, 5],
  ["2025-01", 16.3, 4], ["2025-04", 17.3, 5], ["2025-07", 17.2, 4], ["2025-10", 16.4, 4],
  ["2026-01", 16.2, 4], ["2026-04", 16.2, 4], ["2026-07", 15.6, 2],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "santa-clara-county",
  kicker: "Bay Area · Santa Clara County · 8 submarkets · 2019 to 2026",
  headline: "Office vacancy is falling in Sunnyvale and Mountain View and still near highs in Campbell and Milpitas",
  dek: "Office vacancy across the county's eight submarkets peaked at 17.3% in mid-2025 and has eased to 15.6%, led by Sunnyvale, where Google and Amazon committed to large blocks of space. Campbell and Milpitas are still near their highs, and R&D and industrial vacancy are at series highs. Quarterly Kidder Mathews data since 2019 for office, R&D and industrial space, with the latest Kidder Mathews and Cushman & Wakefield reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "15.6%", label: "Office vacancy", detail: "Total office vacancy across the eight submarkets in 3Q 2026, weighted by inventory, down from 17.3% in 2Q 2025 and up from 9.4% in 4Q 2019" },
    { value: "-7.3 pts", label: "Sunnyvale office", detail: "Sunnyvale's office vacancy fell from 20.7% in 2Q 2025 to 13.4% in 3Q 2026, the largest drop of the eight submarkets" },
    { value: "32.9%", label: "Campbell office", detail: "The highest office vacancy of the eight submarkets in 3Q 2026, just below Campbell's 33.1% of the quarter before; Milpitas is next at 21.6%" },
    { value: "11.8%", label: "R&D vacancy", detail: "R&D vacancy across the eight submarkets in 3Q 2026, weighted by inventory, the highest since the series began in 2019 and up from 7.7% in 4Q 2019" },
  ],
  sections: [
    {
      heading: "Eight submarkets, one climb",
      blocks: [
        { kind: "p", text: "Kidder Mathews divides the Santa Clara County office market into eight submarkets, from Palo Alto to Milpitas. Weighted by inventory, their combined total vacancy was 9.4% at the end of 2019. In the first half of 2021 every one of the eight was above its year-earlier rate, and the combined rate reached 13.6% that summer. After holding near 13% through 2022, it climbed again in 2023 and peaked at 17.3% in the second quarter of 2025." },
        { kind: "p", text: "The climb was steepest where space had been tightest. Mountain View went from 2.6% vacant at the end of 2019 to 21.5% in the third quarter of 2024. Sunnyvale went from 5.7% to 20.7% in the second quarter of 2025. San Jose, the largest submarket at 43.9 million square feet, rose from 11.9% to 19.9% in the second quarter of 2024. Cupertino never went above 5.3%." },
        { kind: "chart" },
      ],
    },
    {
      heading: "The turn came in the big submarkets",
      blocks: [
        { kind: "p", text: "Since mid-2025 the largest submarkets have moved back. In the third quarter of 2026 Sunnyvale's vacancy was 13.4%, Mountain View's 17.7% and San Jose's 17.8%. Santa Clara, at 20.1% in early 2022, was down to 13.3%, close to its 12.8% at the end of 2019. Only two of the eight submarkets were above their year-earlier rates, the fewest since the end of 2022." },
        { kind: "p", text: "Together the eight absorbed a net 1.33 million square feet of office space in the first three quarters of 2026, led by San Jose at 661,627 square feet and Santa Clara at 433,256. Almost nothing new is coming: Palo Alto's 60,188 square feet was the only office space under construction in the county's submarkets in the third quarter. Kidder Mathews ties the recovery to a handful of very large tenants." },
        { kind: "quote", text: "Google recommitted to approximately 2.1M SF across Moffett Place and Moffett Gateway in Sunnyvale, while Amazon leased roughly 318.3K SF at 1000 Enterprise Way in Moffett Towers.", source: "Kidder Mathews, Silicon Valley Office, 3Q 2026" },
        { kind: "quote", text: "Sunnyvale experienced the steepest decline in vacancy in the third quarter, decreasing to 10.3% from 13.7% in the second quarter, largely due to the removal of subleases spaces on Enterprise Way.", source: "Cushman & Wakefield, Silicon Valley Office MarketBeat, Q3 2026 (a different inventory from Kidder Mathews)" },
      ],
    },
    {
      heading: "Where vacancy is still rising",
      blocks: [
        { kind: "p", text: "The smaller submarkets have not turned. Campbell's office vacancy reached 33.1% in the second quarter of 2026, the highest reading for any of the eight since 2019, and was 32.9% in the third. Milpitas rose 5.8 points in a year to 21.6%. Palo Alto, the most expensive office market in the county, was at 15.1%, up from 9.9% at the end of 2019." },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Sunnyvale", value: -5.3 },
            { place: "Mountain View", value: -2.7 },
            { place: "San Jose", value: -1.3 },
          ],
          laggards: [
            { place: "Milpitas", value: 5.8 },
            { place: "Campbell", value: 1.5 },
          ],
          note: "Percentage-point change in total office vacancy, Kidder Mathews submarkets. Only Milpitas and Campbell rose.",
        },
        { kind: "p", text: "Kidder Mathews counts San Jose as one submarket. Cushman & Wakefield, which splits the city into six and measures a smaller inventory, put Downtown San Jose at 30.8% vacant in the third quarter of 2026 and North San Jose at 20.7%." },
        { kind: "quote", text: "Google is nearing a 156.5K SF lease near its Mountain View headquarters, while OpenAI is exploring an additional 300K to 400K SF in Mountain View, although neither prospective transaction had been finalized as of mid-September.", source: "Kidder Mathews, Silicon Valley Office, 3Q 2026" },
      ],
    },
    {
      heading: "R&D space is still emptying, and power sets the price",
      blocks: [
        { kind: "p", text: "At the top of the market, asking rents went the other way from vacancy. From the end of 2019 to the third quarter of 2026, full-service office asking rents fell 14.6% in Palo Alto, to $7.50 a square foot a month, 14.7% in Sunnyvale and 10.4% in Mountain View. They rose 11.3% in Santa Clara and 10.0% in Milpitas. Kidder Mathews' 2024 reports show lower office rents in several submarkets than the quarters on either side, so these comparisons use only the end points." },
        { kind: "p", text: "R&D space has not turned at all. Across the eight submarkets its vacancy was 11.8% in the third quarter of 2026, the highest since 2019 and up from 7.7% at the end of that year. Palo Alto's R&D vacancy jumped from 8.8% to 19.0% in that quarter alone, with 564,591 square feet of negative net absorption. Industrial vacancy, still the lowest of the three, also reached a series high of 5.1%, up from 1.7% at the end of 2019." },
        { kind: "p", text: "Neither publisher tracks data center space by submarket, but Kidder Mathews' R&D reports show electrical capacity setting what tenants will pay." },
        { kind: "quote", text: "The facility has approximately 19 megawatts of electrical capacity, and reported negotiations exceed $6 PSF per month, more than double the average asking rent for North San Jose R&D space.", source: "Kidder Mathews, Silicon Valley R&D, 3Q 2026, on OpenAI's pursuit of 2950 Zanker Road" },
        { kind: "quote", text: "CoreSite's $100.0 M purchase of Walsh Bowers Technology Center in Santa Clara, coupled with the site's data center redevelopment potential, highlights how investors are increasingly targeting R&D assets with strong utility, power, or conversion optionality.", source: "Kidder Mathews, Silicon Valley R&D, 1Q 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Total office vacancy across eight Santa Clara County submarkets, weighted by inventory (line), and the number of those submarkets above their year-earlier rate (bars). Kidder Mathews quarterly reports, 1Q 2019 to 3Q 2026; the bars start in 2020.",
  lineLabel: "Office vacancy, inventory-weighted",
  barLabel: "Submarkets rising",
  unit: "%",
  explore: [
    "Move the timeline to 2025 and 2026 and compare Sunnyvale's office vacancy with Campbell's",
    "Ask which submarkets had office vacancy fall over the past year",
    "Look at R&D vacancy in the third quarter of 2026 and find where it jumped",
    "Compare Kidder Mathews' San Jose with Cushman & Wakefield's Downtown and North San Jose figures",
  ],
  sources: [
    { label: "Kidder Mathews, Silicon Valley Office market reports", detail: "31 quarterly reports, 1Q 2019 to 3Q 2026: total vacancy, full-service asking rent per square foot per month, net absorption, space under construction and inventory for Campbell, Cupertino, Milpitas, Mountain View, Palo Alto, San Jose, Santa Clara and Sunnyvale (Fremont and Newark, in Alameda County, left out)" },
    { label: "Kidder Mathews, Silicon Valley R&D market reports", detail: "29 quarterly reports, 1Q 2019 to 3Q 2026 (2Q and 3Q 2020 not available), same eight submarkets, NNN asking rent; the 1Q 2026 report is quoted for the CoreSite purchase" },
    { label: "Kidder Mathews, Silicon Valley Industrial market reports", detail: "27 quarterly reports with submarket tables, 1Q 2019 to 3Q 2026 (2Q 2019, 1Q 2020 and 4Q 2023 not available); industrial table only, warehouse space left out" },
    { label: "Cushman & Wakefield, Silicon Valley Office MarketBeat, Q3 2026", detail: "Splits San Jose into six submarkets and uses a smaller inventory than Kidder Mathews, so its rates differ" },
    { label: "Calculations", detail: "County-level rates are averages of the submarket rates weighted by inventory, computed for this story. Kidder Mathews' own Silicon Valley totals include Fremont and Newark. Data center space is not reported by submarket by either publisher." },
  ],
};
