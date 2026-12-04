import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from the harmonized queue table in
// public/samples/interconnection-queue (the public MISO, SPP, CAISO, NYISO and
// ERCOT queues as published in early December 2026) or is quoted from
// Berkeley Lab's Queued Up: 2026 Edition in the same folder.

export const sample: Sample = {
  id: "interconnection-queue",
  title: "The Interconnection Queue",
  tagline: "Five grid operator queues + Berkeley Lab Queued Up",
  blurb: "Every generation and storage request in the public interconnection queues of MISO, SPP, CAISO, NYISO and ERCOT: all active requests, plus those withdrawn or completed since 2019, placed by county. Read with Berkeley Lab's Queued Up 2026 report. Select any window and Telligis shows what entered the line, where, and how much of it walked away.",
  files: ["iso_interconnection_queue_requests_dec2026.csv", "lbnl_queued_up_2026_edition.pdf"],
  sources: [
    { label: "MISO, SPP, CAISO, NYISO and ERCOT interconnection queues, 7,866 requests, December 2026", kind: "table" },
    { label: "Berkeley Lab, Queued Up: 2026 Edition", kind: "pdf" },
  ],
  questions: [
    "Which counties had the most capacity enter the queue in this window?",
    "How much of the capacity requested in this window has since withdrawn?",
    "Where are the new natural gas requests, and when did they arrive?",
    "Which regions have the longest waits for active requests?",
  ],
  accent: "#ff8a00",
  theme: "arctic",
  topic: "Energy",
  cover: "/samples/interconnection-queue/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2019-03", 4.0, 13], ["2019-06", 99.8, 347], ["2019-09", 0.2, 6], ["2019-12", 5.3, 45],
  ["2020-03", 1.7, 13], ["2020-06", 109.2, 392], ["2020-09", 13.2, 42], ["2020-12", 2.4, 17],
  ["2021-03", 3.6, 22], ["2021-06", 136.7, 354], ["2021-09", 46.1, 248], ["2021-12", 18.6, 87],
  ["2022-03", 30.1, 76], ["2022-06", 34.1, 90], ["2022-09", 152.8, 718], ["2022-12", 17.6, 63],
  ["2023-03", 44.2, 167], ["2023-06", 8.9, 31], ["2023-09", 14.7, 44], ["2023-12", 61.9, 229],
  ["2024-03", 14.8, 43], ["2024-06", 103.5, 359], ["2024-09", 63.5, 235], ["2024-12", 45.4, 131],
  ["2025-03", 97.3, 239], ["2025-06", 31.0, 28], ["2025-09", 27.6, 30], ["2025-12", 41.9, 42],
  ["2026-03", 4.3, 6], ["2026-06", 2.6, 0], ["2026-09", 17.4, 21],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "interconnection-queue",
  kicker: "Energy · 5 grid operators · 2019 to 2026",
  headline: "Three in four requests walk away, and gas is getting back in line",
  dek: "Five public queues hold 884 GW of generation and storage waiting to connect, half of it in Texas. Of the requests filed from 2019 to 2022 outside Texas's grid, 75% have already withdrawn. Gas, a sliver of new requests until 2023, was a quarter of them in 2025. Every request in the MISO, SPP, CAISO, NYISO and ERCOT queues, read with Berkeley Lab's Queued Up.",
  dataThrough: "November 2026",
  readMinutes: 6,
  highlights: [
    { value: "884 GW", label: "Waiting to connect", detail: "Active capacity in the MISO, SPP, CAISO, NYISO and ERCOT queues, 50.8% of it in ERCOT" },
    { value: "75%", label: "Requests withdrawn", detail: "Share of 3,372 requests filed from 2019 to 2022 in MISO, SPP, CAISO and NYISO that have withdrawn" },
    { value: "26%", label: "Gas share of 2025 requests", detail: "Natural gas share of capacity requested in 2025 across the five queues, up from 2.2% in 2022" },
    { value: "3.2 years", label: "Median wait", detail: "Time in line for the median active request; 6.6 years in CAISO" },
  ],
  sections: [
    {
      heading: "Half the line is in Texas",
      blocks: [
        { kind: "p", text: "As of early December 2026, the public queues of five grid operators, MISO, SPP, CAISO, NYISO and ERCOT, list 3,657 active requests for 884.2 GW of new generation and storage. ERCOT alone holds 449.4 GW, 50.8% of the total, and Texas reaches 468.9 GW once the parts of the state in SPP and MISO are added. Five of the six counties with the most capacity waiting are in Texas, led by Pecos County at 22.3 GW across 52 requests. Kern County, California is second at 11.1 GW." },
        { kind: "p", text: "Solar is 31.0% of the active capacity, storage 29.3%, natural gas 17.0%, wind 12.1%, and solar or wind plants paired with storage 8.8%. Berkeley Lab's national count also covers PJM, ISO-NE and the utilities outside the organized markets." },
        { kind: "quote", text: "Texas has at least 20% of active gas, solar, storage, and wind capacity.", source: "Berkeley Lab, Queued Up: 2026 Edition" },
        { kind: "quote", text: "Active queue capacity is highest in the West (567 GW), followed by ERCOT (408 GW).", source: "Berkeley Lab, Queued Up: 2026 Edition" },
      ],
    },
    {
      heading: "Three in four requests walk away",
      blocks: [
        { kind: "p", text: "Four of the operators, MISO, SPP, CAISO and NYISO, publish the requests that leave. From 2019 through 2022 they received 3,372 requests for 675.4 GW. By December 2026, 75.1% of those requests had withdrawn, taking 74.4% of the capacity with them. Only 1.5% of the capacity is listed as operating; the rest is still in line. The share withdrawn was 63.5% for 2019 capacity, 83.8% for 2022 and 85.8% for 2023." },
        { kind: "chart" },
        { kind: "p", text: "Since 2019, 4,138 requests for 863.8 GW have left these four queues. Where a withdrawal date is published, for 3,175 of them, the median request left 1.7 years after it entered, and 60.4% left within two years. NYISO lost 88.1% of the capacity requested there since 2019, the most of the four; MISO lost 63.4% and SPP 61.9%." },
        {
          kind: "ranks",
          title: "Share of 2019 to 2022 requested capacity still in line or operating",
          leaders: [
            { place: "Nevada", value: 74.7 },
            { place: "Kansas", value: 47.1 },
            { place: "Wisconsin", value: 44.7 },
            { place: "Illinois", value: 44.3 },
            { place: "Michigan", value: 36.3 },
          ],
          laggards: [
            { place: "New York", value: 4.1 },
            { place: "South Dakota", value: 8.8 },
            { place: "North Dakota", value: 10.1 },
            { place: "Kentucky", value: 14.5 },
            { place: "Louisiana", value: 18.3 },
          ],
          note: "MISO, SPP, CAISO and NYISO requests, states with at least 5 GW requested. ERCOT does not publish withdrawn requests.",
        },
        { kind: "quote", text: "About 19% of projects (13% of capacity) requesting interconnection from 2000-2020 reached commercial operations by the end of 2025", source: "Berkeley Lab, Queued Up: 2026 Edition" },
      ],
    },
    {
      heading: "Gas is back in line",
      blocks: [
        { kind: "p", text: "From 2019 through 2023, natural gas was between 1.5% and 3.1% of the capacity requested each year. Then it jumped. Gas requests across the five queues rose from 6.1 GW in 2022 to 33.4 GW in 2024 and 77.8 GW in 2025, 25.9% of everything requested that year. In 2026 through November, gas is 40.7% of new requests, 94.1% of it in ERCOT." },
        { kind: "p", text: "Gas requests also hold on longer. Of the 68 gas requests filed outside ERCOT from 2019 to 2022, 61.3% of the capacity withdrew, against 69.3% for solar, 77.0% for storage and 88.8% for wind. Active gas now totals 150.3 GW: 88.1 GW in ERCOT, 31.9 GW in MISO and 27.4 GW in SPP." },
        { kind: "quote", text: "Active gas (253 GW) capacity in queues increased by 86% year-over-year, whereas solar (773 GW, -19%), storage (749 GW, -16%), and wind (220 GW, -19%) all decreased in 2025", source: "Berkeley Lab, Queued Up: 2026 Edition" },
        { kind: "quote", text: "Gas dominates new resource-adequacy focused fast track interconnection processes in MISO, SPP, and PJM", source: "Berkeley Lab, Queued Up: 2026 Edition" },
      ],
    },
    {
      heading: "The wait",
      blocks: [
        { kind: "p", text: "The median active request has been in line 3.2 years, and 31.8% have waited more than five. CAISO's 251 active requests have a median of 6.6 years, MISO's 4.2, SPP's 3.2 and ERCOT's 2.7. NYISO's is 2.2 years; Berkeley Lab notes it accepted no new requests in 2025 while it completed its first cluster study, from 2024." },
        { kind: "quote", text: "The median project built in 2025 took 61 months from the interconnection request to commercial operations", source: "Berkeley Lab, Queued Up: 2026 Edition" },
        { kind: "p", text: "Berkeley Lab puts the same measure at 36 months in 2015 and 22 months in 2008. The oldest active request in these five queues was filed in November 2003: a 38 MW wind and storage project in Solano County, California, still listed 23.0 years later." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Capacity requested each quarter (line, gigawatts) and the number of those requests that have since withdrawn (bars), MISO, SPP, CAISO and NYISO public queues as of December 2026. ERCOT is excluded because it publishes only active requests; CAISO's public report lists requests through its 2021 request window.",
  lineLabel: "Capacity requested per quarter",
  barLabel: "Requests later withdrawn",
  unit: " GW",
  explore: [
    "Move the window to mid-2022 and see the MISO and NYISO request waves, most of them since withdrawn",
    "Filter to natural gas and watch the requests arrive in 2024 and 2025",
    "Zoom to West Texas and get a briefing on the ERCOT backlog",
    "Ask what Berkeley Lab says about completion rates and wait times by region",
  ],
  sources: [
    { label: "MISO generator interconnection queue", detail: "Active, withdrawn and in-service requests, public queue API, December 3, 2026" },
    { label: "SPP generation interconnection requests", detail: "Active and withdrawn requests with request, withdrawal and commercial operation dates, December 2, 2026" },
    { label: "CAISO public queue report", detail: "Active, completed and withdrawn requests through the 2021 request window, December 3, 2026" },
    { label: "NYISO interconnection queue", detail: "Active, cluster, withdrawn and in-service requests, December 2026" },
    { label: "ERCOT Generator Interconnection Status report", detail: "Active large generation requests, November 2026; dated by screening study start" },
    { label: "Census Bureau Gazetteer, 2025", detail: "County internal points used to place each request; Census places where a queue lists only the nearest town" },
    { label: "Berkeley Lab, Queued Up: 2026 Edition", detail: "National queue volumes, completion rates and durations through 2025" },
  ],
};
