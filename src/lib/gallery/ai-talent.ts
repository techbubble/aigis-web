import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from the two CSVs in public/samples/ai-talent
// (IPEDS completions by institution and year; OpenAlex AI papers by U.S.
// institution and year) or is quoted from the two NSB Indicators reports.

export const sample: Sample = {
  id: "ai-talent",
  title: "The AI Talent Pipeline",
  tagline: "NCES IPEDS completions + OpenAlex + NSB Indicators 2026",
  blurb: "Every U.S. college that awarded an artificial intelligence or data science credential from 2012 to 2024, plus the largest computer science programs, from the federal IPEDS completions survey, with the top 100 U.S. producers of AI research each year from OpenAlex. Read together with two 2026 Science and Engineering Indicators reports from the National Science Board.",
  files: [
    "ipeds_ai_data_science_cs_completions.csv",
    "openalex_ai_research_us_institutions.csv",
    "nsb_indicators_2026_stem_talent.pdf",
    "nsb_indicators_2026_translation_to_impact.pdf",
  ],
  sources: [
    { label: "NCES IPEDS completions, AI, data science and computer science, by institution, 2012 to 2024", kind: "table" },
    { label: "OpenAlex AI papers, top 100 U.S. institutions per year, 2014 to 2025", kind: "table" },
    { label: "NSB Science and Engineering Indicators 2026: STEM Talent", kind: "pdf" },
    { label: "NSB Science and Engineering Indicators 2026: Translation to Impact", kind: "pdf" },
  ],
  questions: [
    "Which colleges started awarding AI degrees in this window?",
    "Which states produce the most AI and data science graduates?",
    "Do the places that write the most AI research also graduate the most AI students?",
    "Where did companies rank among AI research producers in this period?",
  ],
  accent: "#8b3dff",
  theme: "arctic",
  topic: "AI",
  cover: "/samples/ai-talent/cover.jpg",
};

export const story: Story = {
  id: "ai-talent",
  kicker: "AI · 534 colleges · 2012 to 2025",
  headline: "AI degrees spread from 8 colleges to 86, and most graduates now come from new programs",
  dek: "A decade ago, artificial intelligence was a graduate specialty at a handful of research universities. By 2024, 86 colleges in 34 states awarded AI credentials, and nearly three in four of those graduates came from colleges that reported no AI graduates before 2020. Thirteen years of federal completions data, read with OpenAlex research counts and two National Science Board reports.",
  dataThrough: "June 2024 (degrees), 2025 (papers)",
  readMinutes: 6,
  highlights: [
    { value: "86", label: "Colleges awarding AI credentials", detail: "Institutions reporting completions in CIP 11.0102, Artificial Intelligence, in 2023-24, up from 8 in 2011-12" },
    { value: "1,616", label: "AI completions", detail: "Degrees and certificates in AI in 2023-24, 16.5 times the 98 awarded in 2011-12" },
    { value: "71.6%", label: "From new programs", detail: "Share of 2023-24 AI completions at colleges whose first AI graduates came in 2020 or later" },
    { value: "7,169", label: "Data science completions", detail: "At 232 colleges in 2023-24; IPEDS first records the field in 2019-20, at 29 colleges" },
  ],
  sections: [
    {
      heading: "From a graduate niche to a field",
      blocks: [
        { kind: "p", text: "In the 2011-12 academic year, eight U.S. colleges reported completions under the federal program code for artificial intelligence, 98 in all: 72 master's degrees, 24 doctorates and no bachelor's degrees. Carnegie Mellon awarded 53 of them, the University of Pennsylvania 19 and the University of Southern California 10." },
        { kind: "p", text: "The count grew slowly for most of the decade, to 15 colleges and 325 completions in 2018-19. Then new programs arrived in waves: 11 colleges reported their first AI graduates in 2019-20, 11 in 2020-21, 18 in each of the next two years and 21 in 2023-24. By then 86 colleges in 34 states awarded 1,616 AI credentials. The fastest year was 2022-23, when completions rose 77.5%." },
        { kind: "chart" },
        { kind: "p", text: "The new field is still mostly a master's degree. Of the 1,616 completions in 2023-24, 1,122 were master's degrees, 115 bachelor's degrees and 53 doctorates; the rest were certificates and associate degrees. Data science followed the same path at larger scale: 29 colleges reported data science completions in 2019-20, the first year the program code appears in the data, and 232 colleges reported 7,169 in 2023-24, 4,286 of them master's degrees." },
      ],
    },
    {
      heading: "Pennsylvania still leads, but the map widened",
      blocks: [
        { kind: "p", text: "Carnegie Mellon remains the largest producer by a wide margin, with 227 AI completions in 2023-24, followed by Penn (87), Illinois Institute of Technology (74), San Jose State and the University of North Texas (69 each) and Johns Hopkins (62). Over the full 2012 to 2024 span, Carnegie Mellon accounts for 1,603 of the 5,962 AI completions in the data, 26.9%, and Pennsylvania colleges for 43.4%." },
        { kind: "p", text: "The newcomers changed the geography. Of the 1,616 AI completions in 2023-24, 1,157 came from colleges whose first AI graduates appeared in 2019-20 or later. The 2023-24 class of first-time programs alone includes National University, Miami Dade College, Indiana University-Indianapolis, Iowa State and Colby College. Add data science and the 2023-24 leaders are Pennsylvania (1,332 completions), Texas (1,001), New York (729), Wisconsin (630) and California (625); the largest single data science program was Eastern University in Pennsylvania, with 668." },
        { kind: "quote", text: "The number of computer and information sciences bachelor’s degrees more than doubled over the decade, from 52,000 to 114,000.", source: "NSB Science and Engineering Indicators 2026: STEM Talent" },
      ],
    },
    {
      heading: "Computer science is still the main pipe",
      blocks: [
        { kind: "p", text: "AI programs remain small next to computer science. Among colleges with at least 50 completions under the computer science code in a year, the count rose from 102 colleges and 12,035 completions in 2011-12 to 257 colleges and 67,391 in 2023-24. That year, AI completions equaled 2.4% of that computer science total. The largest programs were Arizona State (1,561), the University of Illinois Urbana-Champaign (1,555) and USC (1,533); California colleges in this group awarded 13,497." },
        { kind: "p", text: "A large share of the advanced degrees go to international students, which ties the pipeline to visa policy as much as to campus capacity." },
        { kind: "quote", text: "In 2023, temporary visa holders earned 10% of the doctoral degrees in psychology and 24% of those in the health sciences but received more than half of the doctoral degrees in computer and information sciences (62%), engineering (55%), and mathematics and statistics (53%), fields that are particularly important in critical and emerging technologies.", source: "NSB Science and Engineering Indicators 2026: STEM Talent" },
      ],
    },
    {
      heading: "Where the research is written",
      blocks: [
        { kind: "p", text: "The research map is more concentrated than the degree map. Carnegie Mellon was the top U.S. producer of AI papers in OpenAlex in every year from 2014 to 2025 except 2019 to 2021, when Google led with 765, 994 and 1,011 papers. Google fell to 12th in 2024 and 22nd in 2025, with 550 papers; universities held 88 of the top 100 places in 2025 and companies 8." },
        { kind: "p", text: "Output across the top 100 institutions grew about fivefold, from 7,025 papers in 2014 to 35,369 in 2025, with a paper counted once for each institution on it. California institutions in the 2025 top 100 accounted for 6,663, Massachusetts for 3,486, New York for 3,290 and Pennsylvania for 3,049." },
        {
          kind: "ranks",
          title: "Growth in AI papers, 2014 to 2025",
          leaders: [
            { place: "New York University", value: 1166.2 },
            { place: "Northeastern University", value: 921.3 },
            { place: "Harvard University", value: 850.0 },
            { place: "UC San Diego", value: 767.2 },
            { place: "University of Wisconsin-Madison", value: 751.9 },
          ],
          laggards: [
            { place: "University of Connecticut", value: 109.2 },
            { place: "Rensselaer Polytechnic Institute", value: 113.5 },
            { place: "Indiana University Bloomington", value: 114.5 },
            { place: "Worcester Polytechnic Institute", value: 117.3 },
            { place: "IBM", value: 118.8 },
          ],
          note: "OpenAlex works whose primary topic is in the Artificial Intelligence subfield, with at least one U.S. author. The 49 institutions with 50 or more papers in 2014 and a place in the U.S. top 100 in both years.",
        },
        { kind: "quote", text: "Business R&D investment devoted specifically to AI applications totaled $37 billion in 2022, or 5% of U.S. business R&D that year", source: "NSB Science and Engineering Indicators 2026: Translation to Impact" },
      ],
    },
  ],
  series: [
    ["2013", 6.1, 104], ["2014", 45.2, 151], ["2015", 10.6, 167], ["2016", -3.0, 162],
    ["2017", 30.2, 211], ["2018", 16.6, 246], ["2019", 32.1, 325], ["2020", 19.7, 389],
    ["2021", 32.9, 517], ["2022", 37.7, 712], ["2023", 77.5, 1264], ["2024", 27.8, 1616],
  ].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number })),
  seriesNote: "AI completions per academic year, first majors at all award levels under CIP 11.0102 (bars), and their percentage change from the prior year (line). Years end in June. NCES IPEDS completions survey.",
  lineLabel: "Change from prior year",
  barLabel: "AI completions",
  unit: "%",
  explore: [
    "Move the timeline to 2020 through 2024 and watch first-time AI programs appear",
    "Filter to data science and compare its map with AI",
    "Ask which states gained the most AI and data science graduates in any window",
    "Zoom to Pittsburgh or Boston and compare research output with graduates",
  ],
  sources: [
    { label: "NCES IPEDS Completions (C2012 to C2024) and Institutional Characteristics", detail: "AI (CIP 11.0102) and data science (30.7001) at every reporting college; computer science (11.0701) where a college had 50 or more completions; campus coordinates from the IPEDS directory" },
    { label: "OpenAlex", detail: "AI-subfield papers by U.S. institution, top 100 per year, 2014 to 2025, with institution locations" },
    { label: "NSB Science and Engineering Indicators 2026: STEM Talent", detail: "Degree trends by field, level and visa status" },
    { label: "NSB Science and Engineering Indicators 2026: Translation to Impact", detail: "AI adoption, business R&D and patents" },
  ],
};
