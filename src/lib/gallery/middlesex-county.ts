import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from middlesex_county_commercial_submarkets.csv
// or is quoted from a PDF in public/samples/middlesex-county/. The CSV holds two
// series. Life science (lab): direct vacancy, Class A NNN asking rent and
// inventory for 11 Middlesex County lab submarkets, transcribed from Cresa
// Boston's Market Insight Reports (data as of 4Q 2018, 4Q 2021, 4Q 2023, 4Q 2024
// and 4Q 2025) and quarterly reports (3Q 2024, 1Q and 2Q 2025, 1Q to 3Q 2026).
// Cresa's "vacant" column is direct vacancy; sublease and availability rates are
// carried in each row's headline. Office: overall vacancy, full-service asking
// rent, net absorption, space under construction and inventory for six
// submarkets, transcribed from Cushman & Wakefield's quarterly Boston office
// MarketBeats, 1Q 2019 to 3Q 2026. Quotes are from Lincoln Property Company's Q3
// 2026 lab report and Cushman & Wakefield's Q3 2026 office and Q2 2026 life
// sciences MarketBeats. Combined rates are inventory-weighted averages of the
// submarket rates and vacant square footage is rate times inventory, both
// computed for this story. Boston submarkets (Suffolk County) are left out of
// the CSV. Four Cresa 2026 rows whose availability exceeded vacant plus sublease
// space by more than 10 points (2Q Watertown, Lexington/Waltham and Billerica,
// 3Q West Cambridge/Alewife) are left out.

export const sample: Sample = {
  id: "middlesex-county",
  title: "Middlesex County Commercial Real Estate",
  tagline: "Cresa lab and Cushman & Wakefield office vacancy by submarket + Lincoln and Cushman & Wakefield reports",
  blurb: "Lab vacancy, rents and inventory for 11 Middlesex County life science submarkets from Kendall Square to Route 128, and office vacancy for six Cambridge, Watertown and Route 128 submarkets every quarter from 2019 to the third quarter of 2026, read with the latest Lincoln Property Company and Cushman & Wakefield reports. It follows the lab construction wave into Somerville, Watertown and the suburbs, and the vacancy that came with it.",
  files: [
    "middlesex_county_commercial_submarkets.csv",
    "lincoln_property_boston_lab_market_report_q3_2026.pdf",
    "cushman_wakefield_boston_life_sciences_q2_2026.pdf",
    "cushman_wakefield_boston_office_q3_2026.pdf",
  ],
  sources: [
    { label: "Lab vacancy by submarket, Cresa, 2018 to 2026, and office vacancy by submarket, Cushman & Wakefield, 2019 to 2026", kind: "table" },
    { label: "Lincoln Property Company Lab Market Report, Boston, Cambridge, Suburbs, Q3 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Boston Life Sciences MarketBeat, Q2 2026", kind: "pdf" },
    { label: "Cushman & Wakefield Boston Office MarketBeat, Q3 2026", kind: "pdf" },
  ],
  questions: [
    "How much lab space was added in Somerville and Watertown, and how much of it is empty?",
    "Which lab submarkets have come down from their vacancy peaks?",
    "How does East Cambridge's office vacancy compare with its lab vacancy?",
    "Where along Route 128 is office space still being given back?",
  ],
  accent: "#1769ff",
  theme: "arctic",
  topic: "East",
  cover: "/samples/middlesex-county/cover.jpg",
};

// Office vacancy across the six Cushman & Wakefield submarkets, weighted by
// inventory (Watertown from 4Q 2020), and the number of submarkets above their
// year-earlier rate.
const SERIES: Story["series"] = [
  ["2019-01", 9.0, 0], ["2019-04", 8.0, 0], ["2019-07", 7.5, 0], ["2019-10", 8.1, 0],
  ["2020-01", 8.2, 2], ["2020-04", 8.5, 3], ["2020-07", 9.5, 4], ["2020-10", 11.6, 4],
  ["2021-01", 12.8, 5], ["2021-04", 12.8, 4], ["2021-07", 13.2, 4], ["2021-10", 12.4, 5],
  ["2022-01", 10.3, 1], ["2022-04", 10.2, 2], ["2022-07", 10.4, 2], ["2022-10", 10.9, 2],
  ["2023-01", 12.6, 5], ["2023-04", 13.9, 5], ["2023-07", 16.5, 6], ["2023-10", 17.1, 6],
  ["2024-01", 17.0, 6], ["2024-04", 17.4, 5], ["2024-07", 18.2, 4], ["2024-10", 18.5, 4],
  ["2025-01", 19.8, 6], ["2025-04", 20.0, 5], ["2025-07", 21.1, 5], ["2025-10", 20.4, 5],
  ["2026-01", 20.4, 4], ["2026-04", 20.5, 4], ["2026-07", 20.2, 2],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "middlesex-county",
  kicker: "East · Middlesex County · 11 lab and 6 office submarkets · 2018 to 2026",
  headline: "Directly vacant lab space in Middlesex County rose tenfold in four years, to 11 million square feet",
  dek: "At the end of 2021 the county's 11 lab submarkets held 24.0 million square feet, 4.6% of it vacant. Four years later they held 38.1 million, and 29.5% was vacant, as new buildings opened in Somerville, Watertown and along Route 128 faster than tenants took space. Vacancy has started to ease in the newest clusters, but not in Cambridge. Office vacancy in Cambridge, Watertown and the Route 128 suburbs has held between 19.8% and 21.1% since the start of 2025. Cresa lab data since 2018 and Cushman & Wakefield office data since 2019, with the latest Lincoln Property and Cushman & Wakefield reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "11.2M sf", label: "Vacant lab space", detail: "Directly vacant lab space across 11 Middlesex County submarkets in 4Q 2025, 29.5% of inventory, up from 1.1 million square feet (4.6%) in 4Q 2021" },
    { value: "+14.1M sf", label: "Lab inventory", detail: "Lab inventory in the same 11 submarkets grew from 24.0 million square feet in 4Q 2021 to 38.1 million in 4Q 2025; Somerville went from none to 2.5 million" },
    { value: "17.3%", label: "East Cambridge lab", detail: "Direct lab vacancy in East Cambridge in 3Q 2026, up from 0.2% in 4Q 2021; the Class A asking rent fell from $125 to $105 a square foot a year, NNN" },
    { value: "20.2%", label: "Office vacancy", detail: "Office vacancy across six Cambridge, Watertown and Route 128 submarkets in 3Q 2026, weighted by inventory, down from a 21.1% peak in 3Q 2025 and up from 7.5% in 3Q 2019" },
  ],
  sections: [
    {
      heading: "From full to more than a quarter empty",
      blocks: [
        { kind: "p", text: "Cresa tracks Middlesex County's lab market in 11 submarkets, from East Cambridge's Kendall Square to Billerica. At the end of 2018 its three Cambridge submarkets were 1.2% vacant, and East Cambridge, the largest, was 0.1% vacant. Three years later little had changed in Cambridge: East Cambridge was at 0.2% and Mid Cambridge at 0.1%. Across all 11 submarkets, 1.1 million of 24.0 million square feet, or 4.6%, was directly vacant at the end of 2021." },
        { kind: "p", text: "By the end of 2023 the same submarkets held 36.1 million square feet, and 24.1% of it was vacant. At the end of 2025 inventory had reached 38.1 million square feet and 11.2 million were vacant, a rate of 29.5%. In the first quarter of 2026, the latest with readings for all 11 submarkets, the rate was 27.6%. The figures are direct vacancy; Cresa counts sublease space separately, and East Cambridge's total availability was 22.2% in the third quarter of 2026." },
        { kind: "p", text: "Asking rents fell with occupancy. Cresa's Class A asking rent for East Cambridge lab space went from $125 a square foot a year, NNN, at the end of 2021 to $105 in 2026, a 16% drop. Mid Cambridge's fell 21.7% to $90, Watertown's 14.3% to $90 and Medford/Malden's 29.5% to $55." },
        { kind: "quote", text: "East Cambridge continues to outperform the broader market with vacancy of 18.9%, while Mid Cambridge vacancy reached 25.7% and West Cambridge rose to 39.2%.", source: "Lincoln Property Company, Lab Market Report, Q3 2026 (a different inventory from Cresa's)" },
      ],
    },
    {
      heading: "The construction wave landed outside Kendall",
      blocks: [
        { kind: "p", text: "Most of the new lab space went up outside East Cambridge. Somerville had no lab inventory in Cresa's 2021 count and 2.5 million square feet two years later, 76.5% of it vacant at the end of 2023. Watertown grew from 1.2 million square feet, fully occupied, to 3.4 million, and its vacancy peaked at 53.5% in the second quarter of 2025. Lexington and Waltham grew from 5.4 million to 8.2 million square feet, and Bedford and Burlington from 1.3 million to 3.2 million." },
        {
          kind: "ranks",
          title: "Change in direct lab vacancy, 4Q 2021 to 1Q 2026",
          leaders: [
            { place: "Medford/Malden", value: 0.5 },
            { place: "Billerica", value: 2.0 },
            { place: "Woburn", value: 7.2 },
          ],
          laggards: [
            { place: "Watertown", value: 40.1 },
            { place: "West Cambridge/Alewife", value: 34.0 },
            { place: "Wilmington", value: 25.1 },
          ],
          note: "Percentage-point change in Cresa's direct vacancy rate. Every submarket rose. Medford/Malden was already 50.6% vacant in 2021; Wilmington has 128,370 square feet. Somerville had no inventory in 2021.",
        },
        { kind: "p", text: "The newest clusters are where vacancy has started to fall. Somerville's rate dropped to 46.9% in the first quarter of 2026 and was 50.1% in the third. Watertown's was 40.6% in the third quarter, 12.9 points below its peak. Cambridge has not followed: Mid Cambridge's direct vacancy rose from 16.8% at the start of 2025 to 22.9% in the third quarter of 2026, with another 28.0% of its space offered for sublease." },
        { kind: "quote", text: "Inner Suburbs North recorded more than 103,000 square feet of positive absorption, which can be attributed to Mass General’s 100,000 square-foot lease at 74 Middlesex Avenue.", source: "Lincoln Property Company, Lab Market Report, Q3 2026, on Somerville" },
        { kind: "quote", text: "The quarter’s only delivery was 290 Binney Street in East Cambridge, a 573,000 square-foot purpose-built laboratory facility fully occupied by AstraZeneca.", source: "Lincoln Property Company, Lab Market Report, Q3 2026" },
        { kind: "quote", text: "The pipeline remained unchanged with no new deliveries occurring in the second quarter and has contracted to its lowest level in the current market cycle as just four properties totaling 2.2 msf remain under construction.", source: "Cushman & Wakefield, Boston Life Sciences MarketBeat, Q2 2026 (Greater Boston)" },
      ],
    },
    {
      heading: "Office vacancy reached 20% and stayed",
      blocks: [
        { kind: "p", text: "Cushman & Wakefield's office numbers tell a slower version of the same story. Across its three Cambridge submarkets, Watertown and the Route 128 Central and Route 128 North submarkets, weighted by inventory, office vacancy was 7.5% in the third quarter of 2019. It reached 13.2% in mid-2021, eased to about 10% in 2022, then climbed every year to a peak of 21.1% in the third quarter of 2025. In the third quarter of 2026 it was 20.2%." },
        { kind: "chart" },
        { kind: "p", text: "East Cambridge went from 1.0% vacant in the second quarter of 2019 to 21.9% in the third quarter of 2025 and 20.2% a year later. Mid Cambridge reached 19.5%, its highest since 2019. Watertown, whose office inventory Cushman & Wakefield cut from 1.9 million square feet at the end of 2020 to about 1.0 million in 2025, was 49.8% vacant at the end of 2025 and 40.0% in the third quarter of 2026. Route 128 Central, centered on Waltham, was at 21.5% and Route 128 North at 14.9%." },
        { kind: "p", text: "The six submarkets gave back a net 1.87 million square feet of office space in 2023 and about 1.1 million in each of 2024 and 2025. In the first three quarters of 2026 they gave back 582,554 square feet, most of it along Route 128: 359,469 in Route 128 Central and 226,576 in Route 128 North. The Cambridge submarkets were close to flat, and Cushman & Wakefield points to a new kind of tenant." },
        { kind: "quote", text: "Blitzy, Walden Robotics, and Anthropic all transacted during the third quarter, reinforcing Cambridge’s appeal to AI occupiers.", source: "Cushman & Wakefield, Boston Office MarketBeat, Q3 2026" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Overall office vacancy across six Middlesex County submarkets (East Cambridge, Mid Cambridge, Alewife, Watertown from 4Q 2020, Route 128 Central and Route 128 North), weighted by inventory (line), and the number of those submarkets above their year-earlier rate (bars). Cushman & Wakefield quarterly Boston office MarketBeats, 1Q 2019 to 3Q 2026; the bars start in 2020.",
  lineLabel: "Office vacancy, inventory-weighted",
  barLabel: "Submarkets rising",
  unit: "%",
  explore: [
    "Move the timeline from 2021 to 2026 and watch lab vacancy spread from Watertown and Somerville to Cambridge",
    "Ask which lab submarkets have come down from their vacancy peaks",
    "Compare East Cambridge's lab and office vacancy in 2026",
    "Look at office net absorption along Route 128 in 2026",
  ],
  sources: [
    { label: "Cresa Boston, Market Insight Reports and quarterly market reports", detail: "Lab tables for 4Q 2018 (Cambridge only), 4Q 2021, 4Q 2023, 3Q 2024, 4Q 2024, 1Q 2025, 2Q 2025, 4Q 2025 and 1Q to 3Q 2026: market size, vacant, sublease and available rates, and Class A NNN asking rent for East, Mid and West Cambridge/Alewife, Somerville, Watertown, Medford/Malden, Bedford/Burlington, Lexington/Waltham, Woburn, Wilmington and Billerica. Older reports retrieved from web.archive.org. Boston, Charlestown, Allston/Brighton, Newton/Needham and Andover are left out." },
    { label: "Cushman & Wakefield, Boston office MarketBeats", detail: "31 quarterly reports, 1Q 2019 to 3Q 2026: overall vacancy, full-service asking rent, net absorption, space under construction and inventory for East Cambridge, Mid Cambridge (Mass Ave Corridor before 4Q 2020), Alewife (Alewife/West Cambridge before 4Q 2020), Watertown (from 4Q 2020), Route 128 Central and Route 128 North. Route 128 Central also takes in Needham and Wellesley in Norfolk County. Net absorption for 2Q to 4Q 2019 is left out because those tables do not give a quarterly figure." },
    { label: "Lincoln Property Company, Lab Market Report, Q3 2026", detail: "Quoted for Cambridge submarket vacancy, the Mass General lease in Somerville and the 290 Binney Street delivery; Lincoln measures a different lab inventory from Cresa" },
    { label: "Cushman & Wakefield, Boston Life Sciences MarketBeat, Q2 2026, and Boston Office MarketBeat, Q3 2026", detail: "Quoted for the Greater Boston lab construction pipeline and Cambridge office leasing; the life sciences report gives clusters, not submarkets" },
    { label: "Calculations", detail: "Combined rates are inventory-weighted averages of the submarket rates and vacant space is rate times inventory, computed for this story. Lab rates are direct vacancy; office rates are overall vacancy, so the two are not directly comparable." },
  ],
};
