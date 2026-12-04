import type { Sample } from "../samples";
import type { Story } from "../stories";

// State AI legislation. Every figure was computed from the two NCSL-derived
// CSVs in public/samples/state-ai-laws/ or is quoted from its two PDFs.

export const sample: Sample = {
  id: "state-ai-laws",
  title: "State AI Laws",
  tagline: "NCSL bill tracking + Wyoming LSO and Federal Register",
  blurb: "Every artificial intelligence bill NCSL tracked in the states in 2025 and 2026, 2,695 of them, placed at each state capital and dated by enactment or introduction, with yearly counts back to 2019. Read alongside a Wyoming legislative memo on other states' AI laws and the December 2025 executive order aimed at them. Select any window and Telligis shows which states acted, on what, and how the federal response lines up.",
  files: [
    "ncsl_state_ai_bills_2025_2026.csv",
    "ncsl_state_ai_bills_by_year_2019_2024.csv",
    "wyoming_lso_other_states_ai_governance_2025.pdf",
    "federal_register_eo_14365_state_ai_laws.pdf",
  ],
  sources: [
    { label: "NCSL Artificial Intelligence Legislation Database, 2,695 bills, 2025 and 2026", kind: "table" },
    { label: "NCSL yearly AI legislation lists, bills and enactments by state, 2019 to 2024", kind: "table" },
    { label: "Wyoming Legislative Service Office, Other States' AI Governance Legislation, May 2025", kind: "pdf" },
    { label: "Executive Order 14365, Federal Register, December 16, 2025", kind: "pdf" },
  ],
  questions: [
    "Which states enacted the most AI laws in this window, and on what topics?",
    "Where were deepfake bills passed, and when?",
    "What did states do after the December 2025 executive order?",
    "Show the states that filed many bills but enacted few",
  ],
  accent: "#8b3dff",
  theme: "arctic",
  topic: "AI",
  cover: "/samples/state-ai-laws/cover.jpg",
};

const SERIES: Story["series"] = [
  ["2025-01", 1, 0], ["2025-02", 3, 3], ["2025-03", 10, 20], ["2025-04", 20, 36],
  ["2025-05", 30, 47], ["2025-06", 36, 36], ["2025-07", 39, 10], ["2025-08", 42, 13],
  ["2025-09", 42, 2], ["2025-10", 44, 23], ["2025-11", 44, 0], ["2025-12", 44, 0],
  ["2026-01", 44, 2], ["2026-02", 44, 3], ["2026-03", 47, 38], ["2026-04", 48, 41],
  ["2026-05", 49, 53], ["2026-06", 49, 38], ["2026-07", 50, 23], ["2026-08", 50, 12],
  ["2026-09", 50, 45], ["2026-10", 50, 3], ["2026-11", 50, 1],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "state-ai-laws",
  kicker: "AI · 50 states · 2019 to 2026",
  headline: "Every state passed an AI law, and deepfakes came first",
  dek: "State lawmakers filed 2,695 artificial intelligence bills in 2025 and 2026 and enacted 451 of them, at least one in every state. Most target deepfakes and specific uses rather than AI as a whole, and California wrote a sixth of them. NCSL's bill tracking, read with a Wyoming legislative memo and the federal order aimed at state AI laws.",
  dataThrough: "November 2026",
  readMinutes: 6,
  highlights: [
    { value: "2,695", label: "AI bills filed", detail: "Bills in NCSL's 2025 and 2026 AI legislation database, across 50 states, DC and Puerto Rico" },
    { value: "451", label: "Bills enacted", detail: "Enacted bills in the same database, with at least one in each of the 50 states" },
    { value: "35%", label: "Deepfakes and crime", detail: "Share of enacted bills whose main topic is deepfakes, synthetic media or AI in crime, 157 of 451" },
    { value: "77", label: "California laws", detail: "AI bills enacted in California from 150 filed, 17% of the national total" },
  ],
  sections: [
    {
      heading: "From 75 bills to 2,695",
      blocks: [
        { kind: "p", text: "NCSL's 2019 list of artificial intelligence legislation held 75 bills from 25 states, and 12 were enacted. Volume stayed flat for three years: 61 bills in 2020, 84 in 2021, 67 in 2022. It began to climb in 2023, with 135 bills in 30 states, and in 2024 jumped to 483 bills in 49 states, 63 of them enacted in 29 states." },
        { kind: "quote", text: "In 2024, California, Colorado, and Utah enacted legislation to regulate the development and deployment of AI systems.", source: "Wyoming Legislative Service Office, May 2025" },
        { kind: "p", text: "Then the numbers moved to a different scale. NCSL's database for 2025 and 2026 holds 2,695 bills, and 451 were enacted. Enactments follow the legislative calendar: almost none in winter, a surge as sessions close. May was the busiest month in both years, with 47 enactments in 2025 and 53 in 2026. By July 2026 every state had enacted at least one bill NCSL tracks as AI legislation." },
        { kind: "chart" },
      ],
    },
    {
      heading: "Narrow rules, not frameworks",
      blocks: [
        { kind: "p", text: "Most of what passed is targeted. Of the 451 enacted bills, 157 fall first under deepfakes and crime: sexual deepfakes, AI-generated child sexual abuse material, election deepfakes and synthetic media disclosure. NCSL's deepfake tag alone appears on 135 enacted bills in 44 states. Government use of AI follows with 89, education and workforce with 73, health care with 63. Bills whose main subject is private-sector AI rules account for just 40." },
        { kind: "p", text: "The mix shifted in 2026. Health care enactments rose from 18 in 2025 to 45, covering prior authorization, mental health care and AI use by providers. Chatbots became a category of their own: 13 enacted bills carry chatbot, companion or conversational AI in the title, 12 of them in 2026, across eight states." },
        { kind: "quote", text: "During the 2025 legislative session, at least eight states have introduced comprehensive AI governance legislation, with an emphasis on regulating high-risk systems and preventing algorithmic discrimination.", source: "Wyoming Legislative Service Office, May 2025" },
        { kind: "p", text: "Few of the broad bills became law. The ones that did came from large states: Texas H 149, regulating the use of AI, enacted June 22, 2025; California S 53, on large frontier model developers, September 29, 2025; and New York's RAISE Act, S 8828, March 27, 2026." },
      ],
    },
    {
      heading: "California writes laws, New York writes bills",
      blocks: [
        { kind: "p", text: "Filing and passing are different contests. New York filed the most AI bills, 256, and enacted 13. New Jersey filed 215 and enacted 5. Massachusetts filed 81 and enacted one, a fiscal 2027 appropriations act enacted July 9, 2026, which made it the last state to enact anything on the list." },
        { kind: "p", text: "California enacted 77 of its 150 bills, and Utah 24 of 40. Maryland matched Utah's 24 from 100 filed. Across all 451 enactments, the median bill took 116 days from introduction to enactment." },
        {
          kind: "ranks",
          title: "Share of AI bills enacted, 2025 and 2026",
          leaders: [
            { place: "Utah", value: 60.0 },
            { place: "California", value: 51.3 },
            { place: "Rhode Island", value: 29.8 },
            { place: "Louisiana", value: 27.5 },
            { place: "Maryland", value: 24.0 },
          ],
          laggards: [
            { place: "Massachusetts", value: 1.2 },
            { place: "New Jersey", value: 2.3 },
            { place: "Pennsylvania", value: 5.0 },
            { place: "New York", value: 5.1 },
            { place: "Hawaii", value: 6.0 },
          ],
          note: "Percent of each state's AI bills enacted, states with at least 40 bills. NCSL Artificial Intelligence Legislation Database.",
        },
      ],
    },
    {
      heading: "Colorado, and the federal pushback",
      blocks: [
        { kind: "quote", text: "During the 2024 legislative session, the Colorado Legislature enacted the Consumer Protections for Artificial Intelligence Act to regulate high-risk AI systems.", source: "Wyoming Legislative Service Office, May 2025" },
        { kind: "p", text: "Colorado spent the next two years revisiting it. In an August 2025 special session it enacted S 4, Increase Transparency for Algorithmic Systems, on August 28. On May 14, 2026 it enacted S 189 on automated decision-making technology. Of Colorado's 29 AI bills in the database, 10 were enacted, 15 failed and 4 were vetoed." },
        { kind: "p", text: "On December 11, 2025 the President signed Executive Order 14365, which directs an AI Litigation Task Force to challenge state AI laws and names the Colorado law as an example." },
        { kind: "quote", text: "First, State-by-State regulation by definition creates a patchwork of 50 different regulatory regimes that makes compliance more challenging, particularly for start-ups.", source: "Executive Order 14365, Federal Register, December 16, 2025" },
        { kind: "p", text: "The states did not slow down. From January through November 2026, after the order, they enacted 259 AI bills, against 190 in calendar 2025, and 41 states enacted at least one." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Number of states with at least one AI bill enacted since January 2025, cumulative (line), and AI bills enacted each month (bars), January 2025 to November 2026. NCSL Artificial Intelligence Legislation Database; DC and Puerto Rico are excluded from the line.",
  lineLabel: "States with an AI law since January 2025",
  barLabel: "Bills enacted",
  unit: "",
  explore: [
    "Move the timeline to May 2026 and watch the end-of-session enactments land",
    "Ask which states passed deepfake laws first, and which followed",
    "Compare the weeks before and after the December 2025 executive order",
    "Zoom to the Northeast and ask why so many bills there did not pass",
  ],
  sources: [
    { label: "NCSL Artificial Intelligence Legislation Database", detail: "2,695 bills with status and action dates, 2025 and 2026, updated November 2026" },
    { label: "NCSL Artificial Intelligence Legislation, yearly lists", detail: "Bills and enactments by state, 2019 to 2024" },
    { label: "Wyoming Legislative Service Office", detail: "Other States' Artificial Intelligence Governance Legislation, May 15, 2025" },
    { label: "Executive Order 14365", detail: "Ensuring a National Policy Framework for Artificial Intelligence, Federal Register, December 16, 2025" },
    { label: "U.S. Census Bureau Gazetteer", detail: "State capital coordinates, 2024 places file" },
  ],
};
