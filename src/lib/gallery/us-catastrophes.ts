import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from us_insured_catastrophe_losses.csv or is
// quoted from the story's PDFs. The CSV has one row per U.S. natural
// catastrophe event from January 2017 to October 2026 (808 events):
// - dates, regions affected, deaths, claims or structures counts and economic
//   loss from Aon's United States event tables: the December 2017 Global
//   Catastrophe Recap (updated 2017 data), the Appendix A tables of Aon's
//   annual reports on 2018 to 2024, the Q3 2025 Global Catastrophe Recap and
//   the H1 2026 Global Catastrophe Recap; Gallagher Re's appendix tables for
//   October to December 2025 (2025 annual report) and July to September 2026
//   (Q3 2026 report);
// - insured loss for 90 events, one publisher per event: Aon (top event
//   tables of the annual reports, monthly 2017, 2019 and 2020 recaps, Q3 2025,
//   Q1 2026 and H1 2026 recaps), Gallagher Re (2025 annual and Q3 2026 reports) and
//   Verisk (Hurricane Isaias news release, October 13, 2026, lower end of its
//   USD 1 billion to 2 billion range).
// Drought and heatwave entries are left out. Each event is mapped at a
// hurricane's landfall point, a wildfire's community or the center of the
// regions or states the publisher lists. Insured losses cover private insurers
// and public programs such as the NFIP; the publishers do not split commercial
// from residential losses. Sums by year and peril are of the events' published
// figures and were computed for this story; they are not industry totals.

export const sample: Sample = {
  id: "us-catastrophes",
  title: "U.S. Insured Catastrophe Losses",
  tagline: "808 U.S. catastrophe events with Aon, Gallagher Re, Swiss Re and Verisk loss figures",
  blurb: "Every U.S. hurricane, severe convective storm outbreak, wildfire, winter storm and flood in Aon's and Gallagher Re's event tables from 2017 to October 2026, with dates, regions, deaths, claims, economic losses and, for 90 events, the published insured loss. Includes Gallagher Re's 2025 and Q3 2026 Natural Catastrophe and Climate Reports, Aon's H1 2026 Global Catastrophe Recap and Swiss Re's sigma on 2025 natural catastrophes.",
  files: [
    "us_insured_catastrophe_losses.csv",
    "gallagher_re_natural_catastrophe_climate_report_2025.pdf",
    "gallagher_re_natural_catastrophe_climate_report_q3_2026.pdf",
    "aon_global_catastrophe_recap_h1_2026.pdf",
    "swiss_re_sigma_natural_catastrophes_2025.pdf",
  ],
  sources: [
    { label: "U.S. catastrophe events with economic and insured losses, Aon, Gallagher Re and Verisk, 2017 to 2026", kind: "table" },
    { label: "Gallagher Re Natural Catastrophe and Climate Report 2025", kind: "pdf" },
    { label: "Gallagher Re Natural Catastrophe and Climate Report: Q3 2026", kind: "pdf" },
    { label: "Aon Global Catastrophe Recap: First Half of 2026", kind: "pdf" },
    { label: "Swiss Re Institute sigma 1/2026, Natural catastrophes in 2025", kind: "pdf" },
  ],
  accent: "#1769ff",
  theme: "noir",
  topic: "Catastrophes",
  cover: "/samples/us-catastrophes/cover.jpg",
};

// Sum of published insured losses of the year's events in the CSV, $ billions
// (line), and the number of severe convective storm events with economic
// losses of $1 billion or more (bars). 2026 runs through October 9.
const SERIES: Story["series"] = [
  ["2017", 71.6, 9], ["2018", 33.6, 8], ["2019", 15.9, 9], ["2020", 38.4, 14], ["2021", 59.6, 12],
  ["2022", 61.8, 12], ["2023", 26.2, 22], ["2024", 62.6, 21], ["2025", 59.2, 21], ["2026", 19.8, 12],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "us-catastrophes",
  kicker: "Catastrophes · United States · 808 events · 2017 to 2026",
  headline: "U.S. severe convective storm outbreaks costing $1 billion or more rose from 9 in 2017 to 21 in 2025",
  dek: "Aon and Gallagher Re list 808 U.S. hurricanes, severe convective storm outbreaks, wildfires, winter storms and floods from January 2017 to October 2026. 210 of them caused economic losses of $1 billion or more, and 140 of those were severe convective storms. Billion-dollar storm outbreaks numbered 9 in 2017, 22 in 2023 and 21 in each of 2024 and 2025. Hurricane Ian's $52.5 billion is the largest published insured loss in the set. Data are the publishers' event tables, insured losses published for 90 events, and Gallagher Re, Aon and Swiss Re reports.",
  dataThrough: "October 2026",
  readMinutes: 6,
  highlights: [
    { value: "210", label: "Billion-dollar events", detail: "U.S. events with economic losses of $1 billion or more from 2017 to October 2026, of 808 listed; 140 were severe convective storms and 26 hurricanes or tropical storms" },
    { value: "$75.3B", label: "Storm losses, 2025", detail: "Economic losses of the 56 U.S. severe convective storm events listed for 2025, up from $26.9 billion for the 40 listed for 2017" },
    { value: "$52.5B", label: "Hurricane Ian", detail: "Aon's insured loss for Ian in September 2022, covering the U.S. and Cuba, the largest in the set; Ida's $36 billion in 2021 is second" },
    { value: "75.2%", label: "Storm losses insured", detail: "Insured losses as a share of economic losses for the 57 severe convective storm events with both figures, against 73.9% for 12 wildfires and 40.8% for 9 hurricanes and tropical storms" },
  ],
  sections: [
    {
      heading: "Billion-dollar events, 2017 to 2026",
      blocks: [
        { kind: "p", text: "Aon's recent reports list U.S. events that meet at least one threshold: $50 million in economic loss, $25 million in insured loss, 10 deaths, 50 injuries, or 2,000 structures damaged or claims filed. With Gallagher Re's tables for the last quarter of 2025 and the third quarter of 2026, they hold 808 U.S. events from January 2017 to September 2026, plus Hurricane Isaias in October 2026. 502 were severe convective storm outbreaks of tornadoes, hail and straight-line wind, 89 were floods, 83 winter storms, 67 wildfires and 58 hurricanes or tropical storms." },
        { kind: "p", text: "210 events caused economic losses of $1 billion or more. Severe convective storms accounted for 140 of them. The yearly count of billion-dollar storm outbreaks was between 8 and 9 from 2017 to 2019, 14 in 2020, 22 in 2023 and 21 in each of 2024 and 2025. Through September 2026 it was 12. The economic losses of the year's listed storm events rose from $26.9 billion in 2017 to $69.5 billion in 2023 and $75.3 billion in 2025." },
        { kind: "chart" },
        { kind: "quote", text: "The US endured at least 14 individual billion-dollar economic loss events during the first nine months of the year, of which 11 also generated insured losses exceeding USD1 billion.", source: "Gallagher Re, Natural Catastrophe and Climate Report: Q3 2026" },
        { kind: "p", text: "Publishers print insured losses for the largest events only. 90 of the 808 events carry a published insured figure, 66 of them $1 billion or more. Their insured losses total $448.7 billion. The figures include payouts by private insurers and by public programs such as the National Flood Insurance Program; none of the publishers separates commercial from residential losses." },
        { kind: "quote", text: "The US registered 16 billion-dollar-plus insured loss events, including 13 SCS outbreaks and the two California wildfires.", source: "Gallagher Re, Natural Catastrophe and Climate Report 2025, on 2025" },
      ],
    },
    {
      heading: "Severe convective storms",
      blocks: [
        { kind: "p", text: "57 severe convective storm events have a published insured loss. Together they total $127.8 billion, 75.2% of their $169.9 billion in economic losses. The largest are the mid-March 2025 outbreak at $8.4 billion (Gallagher Re), the August 2020 Midwest derecho at $8.3 billion (Aon) and the April 23 to 29, 2026 outbreak at $5.3 billion (Aon). Six 2023 outbreaks each cost insurers between $2.9 billion and $5.0 billion, according to Aon." },
        { kind: "quote", text: "For the insurance industry, the US experienced its costliest wildfire season on record (>USD41 billion) and third-costliest severe convective storm season on record (>USD51 billion).", source: "Gallagher Re, Natural Catastrophe and Climate Report 2025" },
        { kind: "quote", text: "This also marked the fourth consecutive calendar year in which US SCS insured losses surpassed the USD40 billion threshold.", source: "Gallagher Re, Natural Catastrophe and Climate Report: Q3 2026" },
        { kind: "p", text: "In 2026 the costliest storm events in the set are the late-April outbreak, which included an EF4 tornado near Enid, Oklahoma, the March 10 to 12 outbreak at $4 billion insured (Aon) and the August 9 to 17 sequence that included a derecho across northern Illinois and Indiana, at least $3 billion (Gallagher Re)." },
        { kind: "quote", text: "Insured losses from U.S. SCS in the first half of 2026 are running at roughly $27 billion, materially below the >$40 billion recorded in the recent 2023-2025 period.", source: "Aon, Global Catastrophe Recap: First Half of 2026" },
      ],
    },
    {
      heading: "Hurricanes",
      blocks: [
        { kind: "p", text: "16 hurricanes and tropical storms carry a published insured loss, totaling $212.5 billion. Hurricane Ian in 2022 is the largest at $52.5 billion, followed by Ida in 2021 at $36 billion and Harvey in 2017 at about $30 billion. Aon's figures for Milton ($20 billion) and Helene ($17.5 billion) in 2024 also cover Mexico, and for Helene, Cuba. For the nine storms with U.S.-only insured figures, insured losses were 40.8% of economic losses; Harvey's insured loss was about $30 billion of about $100 billion." },
        {
          kind: "ranks",
          title: "Published insured losses by peril, 2017 to 2026 ($ billions)",
          leaders: [
            { place: "Hurricanes and tropical storms (16 events)", value: 212.5 },
            { place: "Severe convective storms (57)", value: 127.8 },
            { place: "Wildfires (12)", value: 83.1 },
          ],
          laggards: [
            { place: "Floods (2)", value: 6.5 },
            { place: "Winter storms (3)", value: 18.8 },
          ],
          note: "Sums of the insured losses published for individual events in the CSV, by Aon, Gallagher Re or Verisk. They are not annual industry totals; most events have no published insured figure.",
        },
        { kind: "p", text: "No hurricane made landfall on the U.S. mainland in 2025, according to Gallagher Re. Hurricane Isaias came ashore near Destin, Florida, on October 9, 2026, as a Category 2 storm. Verisk put insured onshore property losses from wind and privately insured storm surge at $1 billion to $2 billion." },
      ],
    },
    {
      heading: "Wildfires and winter storms",
      blocks: [
        { kind: "p", text: "12 wildfires have a published insured loss, totaling $83.1 billion, 73.9% of their economic losses. Gallagher Re puts the January 2025 Palisades Fire at $23 billion and the Eaton Fire at $18 billion. Aon puts the 2018 Camp Fire at $12 billion and the October 2017 Northern California fires at $11 billion. California accounts for 32 of the 67 wildfire events and $116.8 billion of their economic losses." },
        { kind: "quote", text: "Wildfires set a new loss record after the Palisades and Eaton fires in Los Angeles in January created combined insured losses of USD 40 billion, and severe convective storm (SCS) losses stayed elevated.", source: "Swiss Re Institute, sigma 1/2026" },
        { kind: "quote", text: "The Palisades and Eaton fires were by themselves (USD41 billion) more expensive than all historical non-US wildfire insured losses combined dating to 1975 (USD21 billion).", source: "Gallagher Re, Natural Catastrophe and Climate Report 2025" },
        { kind: "p", text: "The February 2021 freeze across the western, central and eastern U.S. cost insurers $15 billion of $23.7 billion in economic losses and killed 215 people, according to Aon. Winter Storm Fern in January 2026 caused $4.7 billion in economic losses, of which Aon put $3.5 billion as insured, and 132 deaths." },
        { kind: "quote", text: "Secondary perils dominated, accounting for an all-time high of 92% of insured losses globally.", source: "Swiss Re Institute, sigma 1/2026, on 2025" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Sum of the insured losses published for the year's U.S. events in the CSV, $ billions (line), and the number of severe convective storm events with economic losses of $1 billion or more (bars). Aon event tables 2017 to September 2025 and January to June 2026; Gallagher Re for October to December 2025 and July to September 2026; Hurricane Isaias (Verisk) in October 2026. The line covers only events with a published insured figure.",
  lineLabel: "Published insured losses, $ billions",
  barLabel: "Billion-dollar storm outbreaks",
  unit: "B",
  sources: [
    { label: "Aon, U.S. event tables", detail: "Dates, regions, deaths, structures or claims and economic losses for U.S. events from the updated 2017 data in the December 2017 Global Catastrophe Recap, Appendix A of the Weather, Climate & Catastrophe Insight annual reports on 2018 to 2022 and the Climate and Catastrophe Insight reports on 2023 and 2024, the Q3 2025 Global Catastrophe Recap and the H1 2026 Global Catastrophe Recap. Figures through 2022 are minimums (for example, 1.4+ billion). One 2018 entry printed as 250,000+ million is left blank. Drought and heatwave entries are left out" },
    { label: "Gallagher Re, Natural Catastrophe and Climate Reports", detail: "Appendix tables for U.S. events from October to December 2025 (2025 report, January 2026) and July to September 2026 (Q3 2026 report). Gallagher Re lists no locations; regions are read from its event names. Insured losses for the Palisades and Eaton fires, the March, April and May 2025 storm outbreaks, Tropical Storm Chantal, and the July and August 2026 storm sequences and Spokane fires" },
    { label: "Insured losses", detail: "One publisher per event: Aon's tables of the year's largest events, Aon's monthly recaps (2017, 2019, 2020) where they state a dollar figure, Aon's Q3 2025, Q1 2026 and H1 2026 recaps, Gallagher Re, and Verisk's October 13, 2026 release on Hurricane Isaias (lower end of its range). Figures include private insurers and public programs; Ian, Milton, Helene, Debby and Beryl include losses outside the U.S." },
    { label: "Swiss Re Institute, sigma 1/2026", detail: "Natural catastrophes in 2025: the persistent rise of wildfire and storm risk. Quoted; not used in the CSV" },
    { label: "Locations", detail: "Hurricanes are mapped at landfall and wildfires at the community named, otherwise at the center of the regions or states the publisher lists. Sums by year and peril are computed for this story from the events' figures and are not industry totals." },
  ],
};
