import type { Sample } from "../samples";
import type { Story } from "../stories";

// Federal AI-related awards. Every figure was computed from the two
// USAspending-derived CSVs in public/samples/federal-ai-money/ or is quoted
// from its National AI Research Institutes report.

export const sample: Sample = {
  id: "federal-ai-money",
  title: "Federal AI Money",
  tagline: "USAspending awards + National AI Research Institutes report",
  blurb: "Twelve fiscal years of federal obligations on awards that mention artificial intelligence or machine learning, by recipient county and agency, plus each year's 80 largest recipients. Read alongside the federal report on the National AI Research Institutes. Select any window and Telligis shows where the money landed, which agencies sent it and who received it.",
  files: [
    "usaspending_ai_obligations_by_county_fy2015_2026.csv",
    "usaspending_ai_top_recipients_fy2015_2026.csv",
    "nitrd_national_ai_research_institutes_fy2025.pdf",
  ],
  sources: [
    { label: "USAspending.gov, AI and machine learning award obligations by county and agency, FY2015 to FY2026", kind: "table" },
    { label: "USAspending.gov, top 80 recipients of AI-related awards each fiscal year", kind: "table" },
    { label: "National Artificial Intelligence Research Institutes, FY2025 report", kind: "pdf" },
  ],
  questions: [
    "Which counties received the most AI-related federal money in this window?",
    "Which agencies drove the growth, and when?",
    "Where are the National AI Research Institutes, and do those places stand out?",
    "Show the recipients that are companies rather than universities",
  ],
  accent: "#8b3dff",
  theme: "arctic",
  topic: "AI",
  cover: "/samples/federal-ai-money/cover.jpg",
};

const SERIES: Story["series"] = [
  ["FY2015", 0.03, 61], ["FY2016", 0.03, 74], ["FY2017", 0.09, 100], ["FY2018", 0.2, 136],
  ["FY2019", 0.35, 182], ["FY2020", 0.61, 221], ["FY2021", 1.63, 274], ["FY2022", 2.85, 329],
  ["FY2023", 3.6, 348], ["FY2024", 4.38, 382], ["FY2025", 5.11, 384], ["FY2026", 6.7, 431],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "federal-ai-money",
  kicker: "AI · 623 counties · FY2015 to FY2026",
  headline: "Federal AI awards grew 200-fold, and health research took the biggest share",
  dek: "Federal obligations on awards that mention artificial intelligence or machine learning rose from $33 million in fiscal 2015 to $6.7 billion in fiscal 2026. HHS and NSF account for more than three-quarters, universities top the recipient list, and California still receives the most. USAspending data by county and recipient, read with the federal report on the National AI Research Institutes.",
  dataThrough: "September 2026 (fiscal 2026)",
  readMinutes: 6,
  highlights: [
    { value: "$6.70B", label: "Fiscal 2026", detail: "Obligations on federal awards mentioning AI or machine learning, up from $33.2 million in fiscal 2015" },
    { value: "45%", label: "HHS share", detail: "HHS share of these obligations, fiscal 2015 to 2026; NSF 32.6%, Defense 9.6%" },
    { value: "$3.68B", label: "California", detail: "Obligations to recipients in California, fiscal 2015 to 2026, 14.4% of the national total" },
    { value: "431", label: "Counties", detail: "Counties with at least one recipient in fiscal 2026, up from 61 in fiscal 2015" },
  ],
  sections: [
    {
      heading: "From $33 million to $6.7 billion",
      blocks: [
        { kind: "p", text: "In fiscal 2015 and 2016, federal awards whose descriptions mention artificial intelligence or machine learning carried about $33 million a year in obligations, spread across 61 and 74 counties. The figure passed $350 million in fiscal 2019, $1.6 billion in 2021 and $3.6 billion in 2023. In fiscal 2026 it reached $6.70 billion, sent to recipients in 431 counties." },
        { kind: "p", text: "This is a keyword count, not a budget line. It captures any grant or contract that names the technology, including research that uses machine learning as a tool, so it measures how far AI has spread through federal awards rather than a dedicated AI budget." },
        { kind: "chart" },
      ],
    },
    {
      heading: "Health and science agencies overtook the Pentagon",
      blocks: [
        { kind: "p", text: "Defense led through fiscal 2020, when it sent $235.8 million of the $613.0 million total, 38.5%. Then HHS jumped from $84.8 million to $1.04 billion in a single year, fiscal 2021, and NSF followed, rising from $150.3 million in 2021 to $1.08 billion in 2022. Defense obligations kept growing, to $507.0 million in fiscal 2025, but by fiscal 2026 they were 6.6% of the total." },
        { kind: "p", text: "Across the twelve years, HHS accounts for 45.2% of the money and NSF for 32.6%. In fiscal 2026 HHS alone passed half, 50.7%. Part of that came from a new kind of recipient: five state health agencies, in Kansas, Georgia, Idaho, Washington and Maryland, entered the top ten with $976.2 million in fiscal 2026 on awards whose descriptions mention AI." },
        { kind: "quote", text: "The lead agencies, NSF and U.S. Department of Agriculture National Institute of Food and Agriculture (USDA-NIFA), together with other partners, have funded 25 AI institutes.", source: "National AI Research Institutes, FY2025 report" },
        { kind: "quote", text: "In 2023 and 2024, federal agencies invested an estimated $118.5 million and $69 million, respectively, into AI institutions under the AI Institutes program.", source: "National AI Research Institutes, FY2025 report" },
      ],
    },
    {
      heading: "California first, but the map is widening",
      blocks: [
        { kind: "p", text: "In fiscal 2015 to 2019, five states took 53.2% of the money: California, Virginia, Massachusetts, Pennsylvania and Texas. Virginia, where Fairfax County drew most of its money from Defense, was a close second to California. By fiscal 2026 the top five held 36.6%, and Maryland had moved from seventh to third." },
        {
          kind: "ranks",
          title: "AI-related federal obligations by state, fiscal 2026 ($ millions)",
          leaders: [
            { place: "California", value: 741.1 },
            { place: "Texas", value: 483.0 },
            { place: "Maryland", value: 441.0 },
            { place: "New York", value: 416.8 },
            { place: "Massachusetts", value: 373.9 },
          ],
          laggards: [
            { place: "Wyoming", value: 2.5 },
            { place: "Arkansas", value: 10.2 },
            { place: "Montana", value: 11.3 },
            { place: "South Dakota", value: 19.0 },
            { place: "New Mexico", value: 19.6 },
          ],
          note: "Obligations on awards mentioning artificial intelligence or machine learning, by recipient location. USAspending.gov.",
        },
        { kind: "p", text: "At the county level the long-run leaders are the big research centers: New York County ($1.04 billion over twelve years), Suffolk County, Massachusetts ($1.02 billion), Los Angeles ($770.6 million), Santa Clara ($753.7 million) and San Diego ($719.2 million). In fiscal 2026 the top county was Fulton County, Georgia, at $270.6 million, $226.6 million of it from HHS." },
      ],
    },
    {
      heading: "Universities collect, companies fade",
      blocks: [
        { kind: "p", text: "Summed across each year's top 80 recipients, the University of Texas at Austin leads with $579.4 million, followed by Stanford ($533.9 million), the University of Washington ($497.3 million), UC San Diego ($392.5 million) and the University of Michigan ($354.0 million). Austin's rise is recent: it ranked 67th in fiscal 2018 with $0.7 million and first in fiscal 2025 and 2026, with $156.1 million and $240.7 million." },
        { kind: "p", text: "Companies once held a real share. In fiscal 2017 the top recipient was ECS Federal of Fairfax, Virginia, with $18.4 million, and companies took 34.9% of the money going to that year's top 80. In fiscal 2026 their share of the top 80 was 3.8%, while universities held 66.5% and state governments 23.7%." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Federal obligations on awards whose descriptions mention artificial intelligence or machine learning, in billions of dollars (line), and the number of counties with at least one recipient (bars), by fiscal year. USAspending.gov, recipient location; rows with net negative obligations are excluded.",
  lineLabel: "Obligations, $ billions",
  barLabel: "Recipient counties",
  unit: "B",
  explore: [
    "Move the timeline to fiscal 2021 and watch HHS money spread across the map",
    "Ask which counties gained the most between fiscal 2022 and 2026",
    "Filter to Defense and compare it with NSF in the same window",
    "Zoom to one AI Institute's home county and ask what else it receives",
  ],
  sources: [
    { label: "USAspending.gov API", detail: "Keyword search for artificial intelligence or machine learning; obligations by recipient county, awarding agency and fiscal year, FY2015 to FY2026" },
    { label: "USAspending.gov API, recipients", detail: "Top 80 recipients per fiscal year with recipient location" },
    { label: "National Artificial Intelligence Research Institutes, FY2025", detail: "Institutes, lead universities and funding, November 2024" },
    { label: "U.S. Census Bureau Gazetteer", detail: "County, ZIP code tabulation area and place coordinates, 2024" },
  ],
};
