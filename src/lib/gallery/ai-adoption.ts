import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from census_btos_ai_use_by_state.csv and
// census_btos_ai_use_national_and_sector.csv (Census Bureau Business Trends
// and Outlook Survey) or is quoted from the Census documents in the folder.
// "Six-survey average" means the mean of a state's or sector's last six
// biweekly estimates (surveys ending September 20 to November 29, 2026) or
// first six under the current wording (November 30, 2025 to February 8, 2026).

export const sample: Sample = {
  id: "ai-adoption",
  title: "AI Adoption",
  tagline: "Census BTOS AI use by state and sector + Census research",
  blurb: "Every biweekly Census Bureau estimate of the share of businesses using AI, by state since September 2023 and by sector since the question was broadened in November 2025. Read with two Census working papers and the bureau's note on the wording change, it shows where adoption is spreading fastest and which states and industries are falling behind.",
  files: [
    "census_btos_ai_use_by_state.csv",
    "census_btos_ai_use_national_and_sector.csv",
    "census_ces_wp_24_16_tracking_firm_ai_use.pdf",
    "census_ces_wp_26_25r_microstructure_of_ai_diffusion.pdf",
    "census_btos_ai_question_wording_update_2025.pdf",
  ],
  sources: [
    { label: "Census BTOS, share of businesses using AI by state, biweekly 2023 to 2026", kind: "table" },
    { label: "Census BTOS, share of businesses using AI nationally and by sector", kind: "table" },
    { label: "Census working paper CES 24-16, Tracking Firm Use of AI in Real Time", kind: "pdf" },
    { label: "Census working paper CES 26-25R, The Microstructure of AI Diffusion", kind: "pdf" },
    { label: "Census BTOS AI Core Question Updates, December 2025", kind: "pdf" },
  ],
  questions: [
    "Which states gained the most AI users in this window?",
    "Where is AI use lowest, and is the gap closing?",
    "How did the 2025 question change affect the numbers?",
    "Which industries lead in AI use, and which lag?",
  ],
  accent: "#8b3dff",
  theme: "arctic",
  topic: "AI",
  cover: "/samples/ai-adoption/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2025-11-30", 17.3, 1], ["2025-12-14", 17.2, 0], ["2025-12-28", 17.8, 3], ["2026-01-11", 17.7, 0],
  ["2026-01-25", 18.2, 2], ["2026-02-08", 18.9, 0], ["2026-02-22", 17.5, 0], ["2026-03-08", 18.2, 2],
  ["2026-03-22", 18.9, 3], ["2026-04-05", 19.1, 5], ["2026-04-19", 19.8, 6], ["2026-05-03", 19.8, 4],
  ["2026-05-17", 19.5, 3], ["2026-05-31", 20.6, 2], ["2026-06-14", 20.6, 7], ["2026-06-28", 20.6, 4],
  ["2026-07-12", 21.7, 7], ["2026-07-26", 21.5, 11], ["2026-08-09", 21.8, 9], ["2026-08-23", 22.4, 12],
  ["2026-09-06", 23.2, 14], ["2026-09-20", 23.8, 17], ["2026-10-04", 23.8, 16], ["2026-10-18", 24.6, 18],
  ["2026-11-01", 24.2, 18], ["2026-11-15", 25.0, 22], ["2026-11-29", 24.6, 18],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "ai-adoption",
  kicker: "AI · 50 states and D.C. · 2023 to 2026",
  headline: "One in four businesses now uses AI, and the Mountain West leads",
  dek: "The Census Bureau's biweekly survey put AI use at 3.7% of businesses in September 2023. Under a broader question it reached 24.6% by late November 2026. Colorado, Utah and Arizona lead; Mississippi trails at half their rate. Three years of estimates by state and sector, read with two Census working papers.",
  dataThrough: "November 2026",
  readMinutes: 6,
  highlights: [
    { value: "24.6%", label: "Businesses using AI", detail: "U.S. businesses that used AI in any business function in the prior two weeks, survey ending November 29, 2026, up from 17.3% a year earlier" },
    { value: "3.7% to 10.0%", label: "Original question", detail: "AI use in producing goods or services, September 2023 to October 2025, before Census broadened the wording" },
    { value: "29.7%", label: "Colorado leads", detail: "Highest state six-survey average, September to November 2026; Mississippi is lowest at 14.8%" },
    { value: "45.9% vs 11.1%", label: "Information vs transport", detail: "AI use in the information sector and in transportation and warehousing, November 29, 2026" },
  ],
  sections: [
    {
      heading: "Adoption nearly tripled, then the question changed",
      blocks: [
        { kind: "p", text: "When the Business Trends and Outlook Survey first asked about AI, 3.7% of U.S. businesses said they had used it to produce goods or services in the prior two weeks. A year later the share was 5.9%; in September 2025 it was 9.9%, and the last reading under that wording, in the survey ending October 5, 2025, was 10.0%." },
        { kind: "p", text: "The survey then went quiet, with no estimates between early October and late November 2025, and came back with a broader question: AI use in any business function, not just in production. The first reading under the new wording was 17.3%." },
        { kind: "quote", text: "Due to a level shift observed in conjunction with the new question wording, the decision was made to create a new time series for the AI questions, beginning with data released on December 4, 2025.", source: "Census BTOS AI Core Question Updates, December 2025" },
        { kind: "p", text: "The new series climbed almost without pause. It passed 20% in the survey ending May 31, 2026, peaked at 25.0% in mid-November and stood at 24.6% in the survey ending November 29, a gain of 7.3 points in a year. Businesses expecting to use AI in the next six months reached 28.3%." },
        { kind: "chart" },
      ],
    },
    {
      heading: "The Mountain West and Florida lead",
      blocks: [
        { kind: "p", text: "Single biweekly state estimates are noisy, so the comparisons here use each state's average over its last six surveys, for the 42 states with an estimate in every one of them. Colorado leads at 29.7%, followed by Utah at 29.2%, Arizona at 28.6%, Florida at 28.5% and Nevada at 28.0%. Mississippi is lowest at 14.8%, with Idaho at 18.1% and New York at 18.5%." },
        { kind: "p", text: "The leaders have not changed much since the survey began. Among the 23 states with complete data at both ends of the original series, Colorado averaged 5.8% in the first six surveys and 12.6% in the last six, the highest at both points. Census researchers named the same states in 2024 and again in 2026." },
        { kind: "quote", text: "The highest current AI usage rates are in Colorado, the District of Columbia, Florida, Utah, Nevada, and Delaware.", source: "Census working paper CES 24-16, March 2024" },
        { kind: "quote", text: "Among individual states, Colorado, Arizona, Nevada and Florida register the highest current rates, clustering between 20% and 24%.", source: "Census working paper CES 26-25R, October 2026" },
        {
          kind: "ranks",
          title: "Share of businesses using AI, six-survey average, September to November 2026",
          leaders: [
            { place: "Colorado", value: 29.7 },
            { place: "Utah", value: 29.2 },
            { place: "Arizona", value: 28.6 },
            { place: "Florida", value: 28.5 },
            { place: "Nevada", value: 28.0 },
          ],
          laggards: [
            { place: "Mississippi", value: 14.8 },
            { place: "Idaho", value: 18.1 },
            { place: "New York", value: 18.5 },
            { place: "Arkansas", value: 19.5 },
            { place: "Louisiana", value: 19.6 },
          ],
          note: "Census Bureau BTOS, current question wording. Mean of the six biweekly estimates ending September 20 to November 29, 2026; 42 states with an estimate in all six.",
        },
        { kind: "p", text: "By region, the median Western state averaged 25.9% over the last six surveys, the South 24.6%, the Midwest 22.5% and the Northeast 21.8%. The order was the same in the first six surveys under the new wording, a year earlier." },
      ],
    },
    {
      heading: "The fastest climbers are in the South",
      blocks: [
        { kind: "p", text: "Comparing each state's first six surveys under the new wording with its last six, Utah gained the most, 10.6 points, from 18.6% to 29.2%. Georgia added 9.3 points, Florida and Kentucky 8.5 each, and Tennessee 8.2. Four of the five fastest climbers are in the South." },
        { kind: "p", text: "At the other end, Idaho was flat, 18.3% at the start and 18.1% at the end. Mississippi gained 1.7 points and Indiana 3.9. New York added 4.1 points but remains in the bottom three. The gap between the leading and trailing states is about two to one, the same ratio Census researchers described in 2024." },
      ],
    },
    {
      heading: "Knowledge work first, manufacturing catching up",
      blocks: [
        { kind: "p", text: "In the latest survey, the information sector led at 45.9%, followed by educational services at 44.4%, professional, scientific and technical services at 41.4%, and finance and insurance at 37.5%. Transportation and warehousing was lowest at 11.1%, with other services at 13.4% and accommodation and food services at 13.7%." },
        { kind: "quote", text: "Notably, the Information sector (NAICS 51) is leading in use rate at 18.1% currently and 21.5% in the next six months.", source: "Census working paper CES 24-16, March 2024" },
        { kind: "p", text: "The fastest growth over the past year came from outside the knowledge sectors. Manufacturing's six-survey average rose from 12.4% to 22.5%, an 81% increase, and construction's from 9.2% to 16.3%. Information gained the same 10.0 points as manufacturing, but from a base three times higher." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Share of U.S. businesses that used AI in any business function in the prior two weeks (line) and the number of states where at least 25% of businesses did (bars). Census Bureau Business Trends and Outlook Survey, biweekly surveys ending November 30, 2025 to November 29, 2026, current question wording; states with suppressed estimates are not counted.",
  lineLabel: "U.S. businesses using AI",
  barLabel: "25%-plus states",
  unit: "%",
  explore: [
    "Move the timeline window across late 2025 and watch the level shift from the new question",
    "Ask which states gained the most AI use in any window",
    "Zoom to the Mountain West and get a briefing for just those states",
    "Compare the sectors that lead with the states where those sectors are concentrated",
  ],
  sources: [
    { label: "Census Bureau Business Trends and Outlook Survey", detail: "Share of businesses using AI in the prior two weeks, by state, biweekly, September 2023 to November 2026" },
    { label: "Census Bureau Business Trends and Outlook Survey", detail: "National and NAICS sector estimates; sectors under the current wording from November 2025" },
    { label: "Census working paper CES 24-16", detail: "Tracking Firm Use of AI in Real Time, March 2024" },
    { label: "Census working paper CES 26-25R", detail: "The Microstructure of AI Diffusion, October 2026" },
    { label: "Census BTOS AI Core Question Updates", detail: "The November 2025 wording change and the new time series" },
  ],
};
