import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from bis_entity_list_additions_by_city.csv
// (current Entity List entries first listed since January 2018, from the
// Consolidated Screening List and the Federal Register) or is quoted from the
// CRS report and the BIS annual report in public/samples/chip-export-controls.

export const sample: Sample = {
  id: "chip-export-controls",
  title: "Chip Export Controls",
  tagline: "BIS Entity List + Federal Register + CRS and BIS reports",
  blurb: "Every entity on the Commerce Department's Entity List that was first listed from January 2018 to November 2026, grouped by city and listing date, with the Federal Register rule that added it. Read together with the Congressional Research Service report on advanced semiconductor controls and the Bureau of Industry and Security's FY2025 annual report.",
  files: [
    "bis_entity_list_additions_by_city.csv",
    "crs_export_controls_china_advanced_semiconductors_2026.pdf",
    "bis_annual_report_fy2025.pdf",
  ],
  sources: [
    { label: "BIS Entity List additions by city, January 2018 to November 2026", kind: "table" },
    { label: "CRS, U.S. Export Controls and China: Advanced Semiconductors (December 2026)", kind: "pdf" },
    { label: "BIS Annual Report to Congress, FY2025", kind: "pdf" },
  ],
  questions: [
    "Which cities had the most entities added in this window?",
    "When did the list turn from China to Russia, and back?",
    "Which additions came in rules aimed at chips and advanced computing?",
    "What do the reports say about chips reaching China through third countries?",
  ],
  accent: "#8b3dff",
  theme: "arctic",
  topic: "AI",
  cover: "/samples/chip-export-controls/cover.jpg",
};

export const story: Story = {
  id: "chip-export-controls",
  kicker: "AI · 335 cities in 77 countries · 2018 to 2026",
  headline: "The Entity List swung to Russia in 2022, then back to China's chipmakers",
  dek: "Since 2018 the Commerce Department has added 2,462 entities that are still on its Entity List. China dominated the first four years, Russia the next two, and from 2024 the rules returned to Chinese chip, equipment and AI firms before a 410-day pause ended with additions in Malaysia, Singapore and Thailand. Every listing by city and date, read with CRS and BIS reports.",
  dataThrough: "November 2026",
  readMinutes: 6,
  highlights: [
    { value: "2,462", label: "Entities added since 2018", detail: "Current Entity List entries first listed from January 2018 to November 2026, in 335 cities and 77 countries" },
    { value: "44.1%", label: "Russia's share since 2022", detail: "Share of entities added from 2022 through 2026, up from 8.5% in 2018 to 2021" },
    { value: "1,091", label: "Chip-linked listings", detail: "Entities added by rules whose stated reasons cite semiconductors, integrated circuits, advanced computing, supercomputers or AI, 44.3% of the total" },
    { value: "410 days", label: "The pause", detail: "Gap between additions effective October 9, 2025 and the next ones, effective November 23, 2026" },
  ],
  sections: [
    {
      heading: "China first, one rule at a time",
      blocks: [
        { kind: "p", text: "From 2018 through 2021, 799 entities still on the list were added, and 377 of them, 47.2%, were in mainland China. The rules came in bursts tied to single targets. The 98 entities listed effective May 21, 2019, Huawei and its affiliates among them, include 18 in Shenzhen alone. A rule effective December 18, 2020 added 74, led by Beijing (11) and Tianjin (8)." },
        { kind: "quote", text: "The first Trump Administration expanded export controls on some semiconductor technologies to China, mostly through an actor-based approach that added some PRC firms (e.g., Huawei) to the Commerce Department’s Bureau of Industry and Security’s (BIS’s) Entity List (EL).", source: "CRS, U.S. Export Controls and China: Advanced Semiconductors" },
        { kind: "chart" },
      ],
    },
    {
      heading: "2022: Moscow overtakes Beijing",
      blocks: [
        { kind: "p", text: "The invasion of Ukraine reset the list. In 2022, 518 entities were added, the most of any year, and 377 of them were in Russia and 27 in Belarus. The single largest Russia day was April 7, 2022, with 92 entities, after 81 on March 9. Russia stayed the largest destination through 2023 (206 entities) and 2024 (151), then dropped to none in 2025." },
        { kind: "p", text: "Over the full span, Moscow is the most-listed city, with 324 entities, ahead of Beijing (186), Hong Kong (153), Shenzhen (137), Saint Petersburg (112) and Shanghai (106)." },
        {
          kind: "ranks",
          title: "Change in share of Entity List additions, 2018-2021 vs 2022-2026",
          leaders: [
            { place: "Russia", value: 35.6 },
            { place: "Hong Kong", value: 3.1 },
            { place: "Turkey", value: 2.0 },
            { place: "Belarus", value: 1.4 },
            { place: "Cyprus", value: 0.3 },
          ],
          laggards: [
            { place: "China", value: -16.9 },
            { place: "United Arab Emirates", value: -4.1 },
            { place: "Pakistan", value: -3.7 },
            { place: "Iran", value: -2.0 },
            { place: "South Sudan", value: -1.9 },
          ],
          note: "Percentage points. Share of entities added in 2022 to 2026 (1,663) minus share in 2018 to 2021 (799). Hong Kong counted separately from mainland China.",
        },
      ],
    },
    {
      heading: "Back to chips",
      blocks: [
        { kind: "p", text: "From 2023 the China additions grew again, and they were increasingly about chips. Mainland China and Hong Kong accounted for 156 entities in 2023, 265 in 2024 and 134 in 2025. The October 2023 rule listed 13 entities, including Biren and Moore Threads offices in Beijing, Shanghai, Guangzhou and Chengdu. The rule effective December 2, 2024 was the largest of the period, 140 entities, with Shanghai (45), Beijing (25) and Shenzhen (14) at its center." },
        { kind: "quote", text: "BIS added 140 PRC and PRC-tied entities to the EL and removed three PRC firms from the validated end-user (VEU) program.", source: "CRS, U.S. Export Controls and China: Advanced Semiconductors" },
        { kind: "p", text: "Across the whole period, 1,091 entities came in rules whose stated reasons cite semiconductors, integrated circuits, advanced computing, supercomputers or AI. Mainland China and Hong Kong account for 58.3% of them; Beijing leads with 132, followed by Moscow (105), Shanghai (89) and Hong Kong (64). The January and March 2025 rules carried the AI theme further, listing Zhipu companies, the Beijing Academy of Artificial Intelligence and Inspur units in Beijing." },
        { kind: "quote", text: "The Biden Administration granted over 2100 licenses for companies on the Entity List. The majority of these were for SMIC and Huawei.", source: "BIS Annual Report to Congress, FY2025" },
      ],
    },
    {
      heading: "A pause, then Southeast Asia",
      blocks: [
        { kind: "p", text: "After additions effective October 8 and 9, 2025, no entity on the current list was added for 410 days. The next rule, effective November 23, 2026, added seven: three in Johor Bahru, Malaysia, three in Singapore and one in Bangkok. They include Megaspeed International in Singapore and Megaspeed (Thailand), and the rule's stated reasons cite advanced computing." },
        { kind: "quote", text: "Megaspeed is an Nvidia AI cloud partner company that reportedly provided $7.5 billion worth of Blackwell chips to data centers in Southeast Asia accessed by PRC firms, including Alibaba, ByteDance, and Tencent.", source: "CRS, U.S. Export Controls and China: Advanced Semiconductors" },
        { kind: "p", text: "The geography of the latest listings follows the chips rather than their buyers: the firms named are in third countries where, the CRS report says, PRC companies reached restricted hardware through data centers." },
      ],
    },
  ],
  series: [
    ["2018-12", 145, 1], ["2019-03", 85, 0], ["2019-06", 206, 121], ["2019-09", 158, 36], ["2019-12", 211, 54],
    ["2020-03", 239, 28], ["2020-06", 147, 29], ["2020-09", 266, 155], ["2020-12", 288, 76],
    ["2021-03", 279, 19], ["2021-06", 270, 20], ["2021-09", 160, 45], ["2021-12", 155, 71],
    ["2022-03", 288, 152], ["2022-06", 499, 231], ["2022-09", 516, 62], ["2022-12", 518, 73],
    ["2023-03", 514, 148], ["2023-06", 430, 147], ["2023-09", 399, 31], ["2023-12", 447, 121],
    ["2024-03", 395, 96], ["2024-06", 312, 64], ["2024-09", 412, 131], ["2024-12", 510, 219],
    ["2025-03", 538, 124], ["2025-06", 474, 0], ["2025-09", 372, 29], ["2025-12", 181, 28],
    ["2026-03", 57, 0], ["2026-06", 57, 0], ["2026-09", 28, 0], ["2026-12", 7, 7],
  ].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number })),
  seriesNote: "Entities added to the Entity List in the trailing four quarters (line) and in each quarter (bars), by effective date. Counts cover entries still on the list; entities added and later removed are not included. BIS Entity List via the Consolidated Screening List and the Federal Register.",
  lineLabel: "Entities added, trailing 12 months",
  barLabel: "Quarterly entities added",
  unit: "",
  explore: [
    "Move the timeline to early 2022 and watch Moscow and Saint Petersburg fill in",
    "Filter to chip-linked rules and compare Beijing, Shanghai and Shenzhen",
    "Ask which countries outside China and Russia were added in any window",
    "Zoom to Southeast Asia and read what the CRS report says about data centers there",
  ],
  sources: [
    { label: "BIS Entity List, via the Consolidated Screening List (trade.gov)", detail: "Entries first listed January 2018 to October 2025, with addresses and Federal Register citations, geocoded to city" },
    { label: "Federal Register API", detail: "BIS rule titles, dates and preamble text for each listing; the November 2026 additions (91 FR 76148)" },
    { label: "CRS Report R48642, U.S. Export Controls and China: Advanced Semiconductors", detail: "Updated December 2, 2026" },
    { label: "BIS Annual Report to Congress, FY2025", detail: "Entity List additions, licensing and enforcement" },
  ],
};
