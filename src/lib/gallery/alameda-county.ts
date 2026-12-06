import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from alameda_county_commercial_submarkets.csv
// (total vacancy, asking rent, net absorption, space under construction and
// inventory for Alameda County submarkets: office and industrial from Kidder
// Mathews' quarterly East Bay office and East Bay industrial reports, 1Q 2019
// to 3Q 2026; lab space from Newmark's Bay Area life science reports for
// 2Q 2022, 4Q 2022, 1Q 2023 and 2Q 2024, the editions archived by the
// Internet Archive), or is quoted from Cushman & Wakefield's Q1 2026 East Bay
// Oakland office MarketBeat, Cushman & Wakefield's Q1 2026 SF Bay Area life
// sciences MarketBeat, Newmark's 2Q 2024 Bay Area life science report or
// Kidder Mathews' 3Q 2026 East Bay industrial report. County-level rates are
// inventory-weighted averages of the submarket rates, computed for this story.

export const sample: Sample = {
  id: "alameda-county",
  title: "Alameda County Commercial Real Estate",
  tagline: "Kidder Mathews and Newmark submarket vacancy + Cushman & Wakefield, Newmark and Kidder Mathews reports",
  blurb: "Office and industrial vacancy, rents and absorption for Alameda County's submarkets every quarter from 2019 to the third quarter of 2026, with lab vacancy in Emeryville, Berkeley and the I-880 corridor from Newmark's life science reports, read with the latest Cushman & Wakefield, Newmark and Kidder Mathews reports. It shows how Emeryville and Berkeley lab space emptied after a wave of new buildings, and how Oakland's offices and the county's warehouses kept losing tenants.",
  files: [
    "alameda_county_commercial_submarkets.csv",
    "newmark_bay_area_life_science_2q_2024.pdf",
    "cushman_wakefield_sf_bay_area_life_sciences_q1_2026.pdf",
    "cushman_wakefield_east_bay_oakland_office_q1_2026.pdf",
    "kidder_mathews_east_bay_industrial_3q_2026.pdf",
  ],
  sources: [
    { label: "Office, industrial and life science vacancy by submarket, Kidder Mathews and Newmark, 2019 to 2026", kind: "table" },
    { label: "Newmark Bay Area Life Science Market Report, 2Q 2024", kind: "pdf" },
    { label: "Cushman & Wakefield SF Bay Area Life Sciences MarketBeat, Q1 2026", kind: "pdf" },
    { label: "Cushman & Wakefield East Bay Oakland Office MarketBeat, Q1 2026", kind: "pdf" },
    { label: "Kidder Mathews East Bay Industrial, 3Q 2026", kind: "pdf" },
  ],
  questions: [
    "How fast did Emeryville and Berkeley lab vacancy rise after 2022?",
    "Which office submarkets are more than 20% vacant?",
    "Where is industrial vacancy highest, and where did it fall over the past year?",
    "How far have downtown Oakland office rents fallen since 2019?",
  ],
  accent: "#fb7185",
  theme: "blueprint",
  topic: "Bay Area",
  cover: "/samples/alameda-county/cover.jpg",
};

// Office vacancy across the county's 10 office submarkets, weighted by
// inventory, and the number of submarkets above their year-earlier rate.
const SERIES: Story["series"] = [
  ["2019-01", 8.4, 0], ["2019-04", 7.9, 0], ["2019-07", 8.2, 0], ["2019-10", 8.7, 0],
  ["2020-01", 9.0, 4], ["2020-04", 9.4, 6], ["2020-07", 10.3, 8], ["2020-10", 11.7, 6],
  ["2021-01", 12.2, 7], ["2021-04", 13.2, 8], ["2021-07", 13.8, 5], ["2021-10", 13.9, 5],
  ["2022-01", 13.3, 5], ["2022-04", 13.4, 6], ["2022-07", 14.1, 6], ["2022-10", 13.8, 7],
  ["2023-01", 14.8, 5], ["2023-04", 13.2, 6], ["2023-07", 13.8, 5], ["2023-10", 13.4, 4],
  ["2024-01", 14.1, 6], ["2024-04", 14.1, 5], ["2024-07", 14.6, 6], ["2024-10", 15.2, 8],
  ["2025-01", 15.6, 7], ["2025-04", 15.5, 6], ["2025-07", 16.1, 5], ["2025-10", 16.6, 7],
  ["2026-01", 16.3, 6], ["2026-04", 17.2, 7], ["2026-07", 17.6, 8],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "alameda-county",
  kicker: "Bay Area · Alameda County · 10 office, 8 industrial and 9 lab submarkets · 2019 to 2026",
  headline: "Emeryville and Berkeley lab space went from nearly full to more than 40% vacant in two years",
  dek: "In mid-2022, 0.3% of Emeryville's lab space and 6.4% of Berkeley's was vacant. Two years later, after Berkeley's lab inventory doubled, the rates were 42.3% and 43.2%, by Newmark's count. The rest of the county has not recovered either: office vacancy across 10 submarkets reached 17.6% in the third quarter of 2026, the highest since at least 2019, and industrial vacancy has more than doubled since 2019. Quarterly Kidder Mathews data since 2019, Newmark's lab figures and the latest Cushman & Wakefield reports.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "42.3%", label: "Emeryville labs", detail: "Total lab vacancy in Emeryville in 2Q 2024, up from 0.3% in 2Q 2022, as its lab inventory grew from 2.11 million to 2.86 million square feet (Newmark)" },
    { value: "43.2%", label: "Berkeley labs", detail: "Total lab vacancy in Berkeley in 2Q 2024, up from 6.4% two years earlier, after its lab inventory more than doubled to 2.20 million square feet (Newmark)" },
    { value: "17.6%", label: "Office vacancy", detail: "Office vacancy across 10 Kidder Mathews submarkets in 3Q 2026, weighted by inventory, up from 8.7% in 4Q 2019 and the highest in the series" },
    { value: "11.2%", label: "Industrial vacancy", detail: "Industrial vacancy across seven submarkets tracked since 2019, weighted by inventory, in 3Q 2026, up from 4.6% in 4Q 2019" },
  ],
  sections: [
    {
      heading: "The lab boom that filled too much space",
      blocks: [
        { kind: "p", text: "Emeryville and Berkeley, next to UC Berkeley and the Bay Bridge, are the East Bay's lab districts. In Newmark's second-quarter 2022 report, Emeryville's 2.11 million square feet of lab space was 0.3% vacant and Berkeley's 1.06 million square feet was 6.4% vacant. By the first quarter of 2023 Emeryville was 12.9% vacant, after losing a net 217,836 square feet in a single quarter." },
        { kind: "p", text: "By the second quarter of 2024 Berkeley's lab inventory had more than doubled, to 2,195,937 square feet, and 43.2% of it was vacant. Emeryville's had grown to 2,856,798 square feet, 42.3% vacant. Asking rents in both were still the highest in the county, $6.62 and $6.58 a square foot a month, triple net, against $4.38 in Hayward. Across the nine Alameda County lab submarkets, weighted by inventory, vacancy rose from 8.2% to 26.1% in those two years." },
        { kind: "quote", text: "Life science availability hit another record high in the second quarter of 2024, closing at 27.8%, up from 22.4% in the previous quarter and 11.8% one year ago.", source: "Newmark, Bay Area Life Science Market Report, 2Q 2024" },
        { kind: "p", text: "Newmark's later reports could not be downloaded, so the submarket series stops in mid-2024. Cushman & Wakefield's regional figures show no recovery since: its East Bay Oakland life sciences market, 11,619,538 square feet, was 34.9% vacant in the first quarter of 2026, the highest of the Bay Area's four markets, with an average asking rent of $5.02." },
        { kind: "quote", text: "The East Bay vacancy rate increased the most year-over-year, up 330 bps or 386,221 sf from the same quarter last year; largely due to the delivery of new construction projects that completed throughout 2025.", source: "Cushman & Wakefield, SF Bay Area Life Sciences MarketBeat, Q1 2026" },
      ],
    },
    {
      heading: "Offices are still emptying",
      blocks: [
        { kind: "p", text: "Office vacancy across the county's 10 Kidder Mathews office submarkets, weighted by inventory, doubled from 8.7% at the end of 2019 to 17.6% in the third quarter of 2026, the highest in the series. Eight of the 10 were above their year-earlier rate in the latest quarter. The submarkets lost a net 943,207 square feet in 2024, 411,613 in 2025 and 289,774 in the first three quarters of 2026." },
        { kind: "chart" },
        { kind: "p", text: "Downtown Oakland, with 20.7 million square feet the largest submarket, went from 10.3% vacant at the end of 2019 to 21.9%, and its direct asking rent fell from $5.04 to $3.70 a square foot a month, full service. Jack London Square rose from 7.1% to 19.1%, Berkeley from 2.6% to 15.0%, and Emeryville, the highest at 22.4%, from 11.6%." },
        {
          kind: "ranks",
          title: "Change in office vacancy, 4Q 2019 to 3Q 2026",
          leaders: [
            { place: "San Leandro", value: -4.0 },
            { place: "Albany", value: -1.2 },
            { place: "Hayward", value: 0.3 },
          ],
          laggards: [
            { place: "Berkeley", value: 12.4 },
            { place: "Jack London Square", value: 12.0 },
            { place: "Oakland Downtown", value: 11.6 },
          ],
          note: "Percentage-point change in total office vacancy, Kidder Mathews submarkets. San Leandro's figures through 1Q 2020 include San Lorenzo, about 28,500 square feet, which Kidder Mathews later reported separately. Emeryville (+10.8) is left out because 1.2 million square feet moved into its office inventory in 3Q 2026.",
        },
        { kind: "quote", text: "The AI industry, technology’s greatest green shoot, has generated significant demand for office space in San Francisco and Silicon Valley but has not yet translated to meaningful demand in the East Bay.", source: "Cushman & Wakefield, East Bay Oakland Office MarketBeat, Q1 2026" },
        { kind: "p", text: "Distressed towers are trading at low prices. Cushman & Wakefield reported that Kennedy Wilson, one of the lenders on a $265 million loan, took control of 601 City Center, a 600,000-square-foot Class A tower in downtown Oakland, and that the 139,785-square-foot Leamington Building sold for $14.4 million, or $103 a square foot." },
      ],
    },
    {
      heading: "Warehouses along I-880",
      blocks: [
        { kind: "p", text: "Industrial vacancy across the seven submarkets Kidder Mathews has tracked since 2019, weighted by inventory, rose from 4.6% at the end of 2019 to 11.5% in the second quarter of 2026 and was 11.2% in the third. Berkeley/Albany was the highest at 17.9%, up from 2.9%. Oakland, at 11.4%, and Hayward, at 11.7%, have each more than doubled." },
        { kind: "p", text: "Fremont/Newark, the largest submarket with 58.6 million square feet, has been in the reports since the fourth quarter of 2021. It was 6.8% vacant in the third quarter of 2026, down from 9.0% a year earlier, and Quanta Services leased 200,000 square feet at 8311 Central Avenue in Newark. Two data center projects totaling 199,395 square feet were under construction in Hayward." },
        {
          kind: "ranks",
          title: "Change in industrial vacancy, 3Q 2025 to 3Q 2026",
          leaders: [
            { place: "Alameda", value: -2.6 },
            { place: "Fremont/Newark", value: -2.2 },
            { place: "Union City", value: 0.3 },
          ],
          laggards: [
            { place: "Berkeley/Albany", value: 3.6 },
            { place: "Oakland", value: 2.7 },
            { place: "San Leandro/San Lorenzo", value: 1.2 },
          ],
          note: "Percentage-point change in total industrial vacancy, Kidder Mathews submarkets. Emeryville is left out because its industrial inventory fell from 5.4 million to 4.2 million square feet in 3Q 2026.",
        },
        { kind: "p", text: "Emeryville's industrial vacancy went from 3.4% at the end of 2019 to 26.8% at the end of 2024, before Kidder Mathews moved about 1.2 million square feet out of the category in the third quarter of 2026." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Total office vacancy across Alameda County's 10 Kidder Mathews office submarkets, weighted by inventory (line), and the number of submarkets above their year-earlier rate (bars). Kidder Mathews quarterly East Bay office reports, 1Q 2019 to 3Q 2026. The bars start in 2020.",
  lineLabel: "Office vacancy, inventory-weighted",
  barLabel: "Submarkets rising",
  unit: "%",
  explore: [
    "Move the timeline from 2022 to 2024 and watch Emeryville and Berkeley lab vacancy jump",
    "Ask which office submarkets were above 20% vacant in the third quarter of 2026",
    "Compare downtown Oakland's office vacancy with Berkeley's since 2019",
    "Look at industrial vacancy along I-880 from Oakland to Fremont since 2023",
  ],
  sources: [
    { label: "Kidder Mathews, East Bay Office market reports", detail: "31 quarterly reports, 1Q 2019 to 3Q 2026: total vacancy, direct asking rent per square foot per month (full service), total net absorption and inventory for the 10 Alameda County submarkets. Downtown Oakland and Jack London Square are Kidder Mathews' Oakland CBD submarkets; its citywide Oakland row, which includes them, and the Contra Costa County submarkets (Richmond, El Cerrito, San Pablo) are left out, as are Dublin and Pleasanton, reported only in 1Q 2019" },
    { label: "Kidder Mathews, East Bay Industrial market reports", detail: "31 quarterly reports: total vacancy, asking rent per square foot per month (NNN), space under construction and inventory for eight Alameda County submarkets; the reports give direct or unlabeled net absorption, which is not used. Fremont/Newark is reported from 4Q 2021, and its 2Q 2024 row, which lists total vacancy below direct vacancy, is left out. Hayward/Castro Valley (three quarters) is counted as Hayward" },
    { label: "Newmark, Bay Area Life Science Market Reports", detail: "Total lab vacancy, quarterly net absorption, NNN asking rent and inventory for nine Alameda County submarkets in 2Q 2022, 4Q 2022, 1Q 2023 and 2Q 2024, the editions available from the Internet Archive; Newmark's own site refused downloads" },
    { label: "Cushman & Wakefield, SF Bay Area Life Sciences and East Bay Oakland Office MarketBeats, Q1 2026", detail: "Regional life sciences vacancy, office vacancy, leases and sales. Their figures are quoted, not mixed into the table" },
    { label: "Calculations", detail: "County-level rates are averages of the submarket rates weighted by inventory, computed for this story" },
  ],
};
