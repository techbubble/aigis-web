import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from los_angeles_county_commercial_submarkets.csv
// (total vacancy, asking rent, direct net absorption and inventory for nine
// Los Angeles County office regions, 1Q 2020 to 3Q 2026, and four industrial
// regions, 3Q 2019 to 3Q 2026, transcribed from Kidder Mathews' quarterly Los
// Angeles office and industrial reports), or is quoted from Kidder Mathews'
// 1Q 2020 and 3Q 2026 Los Angeles office tables (Burbank, Hollywood and
// Studio/Universal Cities), Kidder Mathews' 3Q 2026 office and industrial
// reports, or Cushman & Wakefield's Q3 2026 Los Angeles office and industrial
// MarketBeats. County-level rates are inventory-weighted averages of the
// regional rates, computed for this story. The Mid-Cities industrial figures
// leave out Kidder Mathews' Buena Park/La Palma submarket (Orange County);
// they were recomputed from the published rates and inventories.

export const sample: Sample = {
  id: "los-angeles-county",
  title: "Los Angeles County Commercial Real Estate",
  tagline: "Kidder Mathews submarket vacancy + Kidder Mathews and Cushman & Wakefield reports",
  blurb: "Office and industrial vacancy, rents and absorption for thirteen Los Angeles County regions, every quarter from 2019 and 2020 to the third quarter of 2026, read with the latest Kidder Mathews and Cushman & Wakefield reports. It shows Downtown's office vacancy still climbing, the Westside and the Valley starting to ease, the studio towns emptying, and industrial rents near the ports falling back from their 2023 peak.",
  files: [
    "los_angeles_county_commercial_submarkets.csv",
    "kidder_mathews_los_angeles_office_3q_2026.pdf",
    "kidder_mathews_los_angeles_industrial_3q_2026.pdf",
    "cushman_wakefield_los_angeles_office_q3_2026.pdf",
    "cushman_wakefield_los_angeles_industrial_q3_2026.pdf",
  ],
  sources: [
    { label: "Office and industrial vacancy by region, Kidder Mathews, 2019 to 2026", kind: "table" },
    { label: "Kidder Mathews Los Angeles Office, 3Q 2026", kind: "pdf" },
    { label: "Kidder Mathews Los Angeles Industrial, 3Q 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Los Angeles Office MarketBeat, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Los Angeles Industrial MarketBeat, Q3 2026", kind: "pdf" },
  ],
  questions: [
    "Which office regions have vacancy falling, and which are still rising?",
    "How far has Downtown Los Angeles office vacancy climbed since 2020?",
    "Where did industrial vacancy rise the most after 2022?",
    "How much have industrial asking rents fallen since their 2023 peak?",
  ],
  accent: "#db2777",
  theme: "inkwash",
  topic: "West",
  cover: "/samples/los-angeles-county/cover.jpg",
};

// Office vacancy across the nine regions, weighted by inventory, and the
// number of regions above their year-earlier rate.
const SERIES: Story["series"] = [
  ["2020-01", 10.6, 0], ["2020-04", 10.7, 0], ["2020-07", 11.9, 0], ["2020-10", 12.6, 0],
  ["2021-01", 13.7, 8], ["2021-04", 14.2, 9], ["2021-07", 14.4, 6], ["2021-10", 14.3, 6],
  ["2022-01", 14.8, 6], ["2022-04", 14.8, 5], ["2022-07", 15.1, 6], ["2022-10", 15.7, 8],
  ["2023-01", 16.1, 6], ["2023-04", 16.2, 8], ["2023-07", 16.2, 7], ["2023-10", 16.8, 8],
  ["2024-01", 17.2, 7], ["2024-04", 17.4, 6], ["2024-07", 17.4, 5], ["2024-10", 17.7, 3],
  ["2025-01", 17.4, 3], ["2025-04", 17.6, 2], ["2025-07", 17.6, 4], ["2025-10", 17.5, 2],
  ["2026-01", 17.4, 5], ["2026-04", 17.8, 5], ["2026-07", 17.7, 6],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "los-angeles-county",
  kicker: "West · Los Angeles County · 13 submarkets · 2019 to 2026",
  headline: "Downtown LA office vacancy reached 24.4%, and Central LA warehouse rents fell 27% from their 2023 peak",
  dek: "Office vacancy across the county's nine office regions rose from 10.6% in early 2020 to 17.7% in the third quarter of 2026 and has not come down. Downtown is the emptiest region, the Westside and the San Fernando Valley have started to ease, and Burbank and Hollywood, the studio office markets, are near a quarter vacant. Industrial vacancy has climbed from 1.2% to 6.6% and asking rents have fallen back. Quarterly Kidder Mathews data with the latest Kidder Mathews and Cushman & Wakefield reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "17.7%", label: "Office vacancy", detail: "Total office vacancy across the nine office regions in 3Q 2026, weighted by inventory, up from 10.6% in 1Q 2020 and 0.1 point below the series high of 17.8% the quarter before" },
    { value: "24.4%", label: "Downtown LA office", detail: "The highest office vacancy of the nine regions in 3Q 2026, up from 14.3% in 1Q 2020; it reached 24.8% in 2Q 2026" },
    { value: "-27.3%", label: "Central LA industrial rent", detail: "Central LA's average industrial asking rent fell from $1.83 a square foot a month NNN in the first half of 2023 to $1.33 in 3Q 2026; the South Bay's fell 26.5%, from $2.00 to $1.47" },
    { value: "7.2%", label: "South Bay industrial", detail: "Industrial vacancy in the South Bay, home to the ports of Los Angeles and Long Beach, in 3Q 2026, up from 1.2% in 1Q 2022" },
  ],
  sections: [
    {
      heading: "Nine regions, no recovery yet",
      blocks: [
        { kind: "p", text: "Kidder Mathews divides the Los Angeles County office market into nine regions, from the San Fernando Valley to the South Bay. Weighted by inventory, their combined total vacancy was 10.6% in the first quarter of 2020. By the second quarter of 2021 every one of the nine was above its year-earlier rate, and the combined rate kept climbing for three more years, to 17.2% in early 2024." },
        { kind: "p", text: "Since then it has stalled rather than turned. The combined rate has stayed between 17.4% and 17.8% for ten quarters, and in the third quarter of 2026 it was 17.7%, with six of the nine regions above their year-earlier rates, up from two at the end of 2025. Cushman & Wakefield, which measures a different inventory, put overall Los Angeles office vacancy at 23.2% in the same quarter." },
        { kind: "chart" },
        { kind: "quote", text: "Businesses relocating out of California, the persistent effects of ongoing work-from-home dynamics, and an oversupply of Class B properties are all major contributors to the market’s challenges.", source: "Kidder Mathews, Los Angeles Office, 3Q 2026" },
      ],
    },
    {
      heading: "Downtown keeps emptying while the Westside eases",
      blocks: [
        { kind: "p", text: "Downtown Los Angeles, the second-largest region at 68.1 million square feet, has had the highest vacancy of the nine in every quarter since the second quarter of 2025. It rose from 14.3% in early 2020 to 24.8% in the second quarter of 2026 and was 24.4% in the third. Its average asking rent fell from $3.16 a square foot a month full service to $3.01 over the same period, while rents rose in seven of the nine regions. Mid-Wilshire, which includes Hollywood, Miracle Mile and West Hollywood, reached 19.8%." },
        { kind: "p", text: "West Los Angeles, the largest region at 74.4 million square feet and home to Century City and Santa Monica, went from 8.6% vacant in early 2020 to 21.9% in the third quarter of 2025, then eased to 20.5%. The South Bay was down to 15.1% from 17.8% in mid-2023, and the San Fernando Valley to 14.3% from 15.6% at the start of 2026." },
        {
          kind: "ranks",
          title: "Change in office vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "West Los Angeles", value: -1.4 },
            { place: "South Bay", value: -1.2 },
            { place: "San Fernando Valley", value: -0.8 },
          ],
          laggards: [
            { place: "Mid-Wilshire", value: 1.9 },
            { place: "Downtown Los Angeles", value: 1.6 },
            { place: "Tri-Cities", value: 1.1 },
          ],
          note: "Percentage-point change in total office vacancy, Kidder Mathews regions. Mid-Cities also rose 1.1 points, San Gabriel Valley 0.6 and Southeast Los Angeles 0.5.",
        },
        { kind: "quote", text: "Century City led all submarkets with 295,976 sf of leasing, highlighted by PwC’s new 138,217-sf lease at 2121 Avenue of the Stars, relocating from Downtown LA.", source: "Cushman & Wakefield, Los Angeles Office MarketBeat, Q3 2026" },
        { kind: "quote", text: "L.A. Care Health Plan acquired 1200 West 7th Street from Shinhan Bank for $125.0 million (M), or $174 per square foot (psf), while Sky Castle LP purchased 350 South Figueroa Street from Jamison Properties for $53.2M, or $152 psf.", source: "Cushman & Wakefield, Los Angeles Office MarketBeat, Q3 2026" },
      ],
    },
    {
      heading: "The studio towns",
      blocks: [
        { kind: "p", text: "The entertainment slowdown shows up in the Tri-Cities region of Burbank, Glendale and Pasadena, where vacancy rose from 9.0% in early 2020 to 18.6% in the third quarter of 2026. Within it, Kidder Mathews' Burbank submarket, home to Disney and Warner Bros., went from 5.1% total vacancy in the first quarter of 2020 to 23.4%. Hollywood went from 13.0% to 24.5% and Studio/Universal Cities from 5.4% to 11.3%." },
        { kind: "p", text: "Asking rents in the Tri-Cities rose anyway: the average went from $3.27 a square foot a month to $3.81, a 16.5% increase, the largest among the three most expensive regions." },
        { kind: "quote", text: "By contrast, several office-relevant industries contracted YOY, including information (-11,100 jobs), driven largely by motion picture and sound recording (-8,200 jobs), professional and business services (-5,700 jobs) and financial activities (-4,400 jobs), signaling continued caution among many core office users.", source: "Cushman & Wakefield, Los Angeles Office MarketBeat, Q3 2026" },
        { kind: "quote", text: "Return-to-office mandates at major studios, including Paramount's five-day requirement in LA and NBCUniversal's four-day policy, could increase utilization of existing office space but may not translate into meaningful expansion demand as companies consolidate their footprints.", source: "Cushman & Wakefield, Los Angeles Office MarketBeat, Q3 2026" },
      ],
    },
    {
      heading: "Industrial gave back its boom",
      blocks: [
        { kind: "p", text: "Across Kidder Mathews' four Los Angeles County industrial regions, weighted by inventory, vacancy fell from 2.3% in mid-2019 to 1.2% at the end of 2021, then rose every year to 6.6% in the third quarter of 2026. The South Bay, which includes the ports of Los Angeles and Long Beach, went from 1.2% in early 2022 to a high of 7.8% in the second quarter of 2026 and was 7.2% in the third. Mid-Cities, without Buena Park and La Palma, reached a series high of 7.1%." },
        { kind: "p", text: "Rents followed with a lag. Average NNN asking rents in all three regions with a reported rent peaked in the first half of 2023 and have since fallen 27.3% in Central LA, to $1.33 a square foot a month, 26.5% in the South Bay, to $1.47, and 15.0% in the San Gabriel Valley, to $1.42. Cushman & Wakefield, measuring a different inventory, put overall vacancy at 4.3% and reported its first quarterly rent increase since the second quarter of 2023." },
        { kind: "quote", text: "In August, the Port of LA processed 955,907 twenty-foot equivalent units (TEUs), down 0.3% YOY, while the Port of Long Beach handled 919,992 TEUs, up 2.0% YOY, reflecting continued cargo movement amid trade-policy uncertainty.", source: "Cushman & Wakefield, Los Angeles Industrial MarketBeat, Q3 2026" },
        { kind: "quote", text: "Following strong performance in Q2, South Bay continues to see solid demand for Class A buildings from defense technology, advanced manufacturing, space/satellite, and, to a lesser degree, logistics users.", source: "Kidder Mathews, Los Angeles Industrial, 3Q 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Total office vacancy across nine Los Angeles County office regions, weighted by inventory (line), and the number of those regions above their year-earlier rate (bars). Kidder Mathews quarterly reports, 1Q 2020 to 3Q 2026; the bars start in 2021.",
  lineLabel: "Office vacancy, inventory-weighted",
  barLabel: "Regions rising",
  unit: "%",
  explore: [
    "Move the timeline to 2025 and 2026 and compare Downtown Los Angeles office vacancy with West Los Angeles",
    "Ask which office regions had vacancy fall over the past year",
    "Look at South Bay industrial vacancy from 2022 to 2026, next to the ports",
    "Compare industrial asking rents in Central LA, the South Bay and the San Gabriel Valley since 2023",
  ],
  sources: [
    { label: "Kidder Mathews, Los Angeles Office market reports", detail: "27 quarterly reports, 1Q 2020 to 3Q 2026: total vacancy, direct full-service asking rent per square foot per month, direct net absorption and inventory for nine regions (Downtown Los Angeles, West Los Angeles, Mid-Wilshire, Tri-Cities, San Fernando Valley, South Bay, San Gabriel Valley, Mid-Cities and Southeast Los Angeles). The 2019 reports drew the Tri-Cities, San Fernando Valley and West Los Angeles boundaries differently and are left out. The 1Q 2024 to 1Q 2025 tables report total rather than direct net absorption, so absorption is blank for those quarters. The 1Q 2020 and 3Q 2026 reports are quoted for Burbank, Hollywood and Studio/Universal Cities." },
    { label: "Kidder Mathews, Los Angeles Industrial market reports", detail: "27 quarterly reports, 3Q 2019 to 3Q 2026 (2Q and 4Q 2024 not available): total vacancy, NNN asking rent, direct net absorption and inventory for Central, Mid-Cities, San Gabriel Valley and South Bay. The South Bay was redrawn in 3Q 2019, so the series starts there. Mid-Cities leaves out Buena Park/La Palma, in Orange County; its vacancy, inventory and absorption were recomputed without it and its asking rent is not reported." },
    { label: "Cushman & Wakefield, Los Angeles Office MarketBeat, Q3 2026", detail: "Measures a different inventory and submarket set from Kidder Mathews, so its rates differ" },
    { label: "Cushman & Wakefield, Los Angeles Industrial MarketBeat, Q3 2026", detail: "Port of Los Angeles and Port of Long Beach volumes; overall industrial vacancy on a different inventory from Kidder Mathews" },
    { label: "Calculations", detail: "County-level rates are averages of the regional rates weighted by inventory, computed for this story. Rent changes compare the first and last quarters named. No countywide totals are in the table." },
  ],
};
