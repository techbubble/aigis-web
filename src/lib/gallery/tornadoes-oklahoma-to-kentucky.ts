import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every figure below was computed from tornadoes_ef2_plus_oklahoma_to_kentucky.csv
// (one row per tornado per state for every tornado rated EF2 or higher in
// Oklahoma, Kansas, Missouri, Arkansas, Mississippi, Alabama, Tennessee and
// Kentucky: 1,588 state segments of 1,536 tornadoes from 2000 through 2025 in
// the NOAA Storm Prediction Center's 1950-2025 tornado database, with each
// tornado's start point, rating, path length and width, deaths, injuries and
// property loss in that state; and 25 tornadoes from January to August 2026
// built from NCEI Storm Events county segments), or is quoted from the NWS
// service assessments for the Joplin tornado (2011), the central Oklahoma
// tornadoes of May 2013 and the December 10-11, 2021 outbreak, or from Aon's
// 2026 Climate and Catastrophe Insight. "East of the Mississippi" means
// Mississippi, Alabama, Tennessee and Kentucky; "west" means Oklahoma, Kansas,
// Missouri and Arkansas. Property loss is in nominal dollars where the
// database gives one.

export const sample: Sample = {
  id: "tornadoes-oklahoma-to-kentucky",
  title: "Tornadoes from Oklahoma to Kentucky",
  tagline: "NOAA SPC tornado database and NCEI Storm Events with NWS service assessments and Aon's catastrophe report",
  blurb: "Every tornado rated EF2 or higher in Oklahoma, Kansas, Missouri, Arkansas, Mississippi, Alabama, Tennessee and Kentucky from 2000 to August 2026: start point, rating, path length and width, deaths, injuries and property loss. Includes the NWS service assessments for Joplin 2011, Moore 2013 and the December 2021 Mayfield outbreak, and Aon's 2026 Climate and Catastrophe Insight.",
  files: [
    "tornadoes_ef2_plus_oklahoma_to_kentucky.csv",
    "nws_joplin_tornado_service_assessment_2011.pdf",
    "nws_oklahoma_tornadoes_service_assessment_2013.pdf",
    "nws_mid_south_tornado_outbreak_service_assessment_2021.pdf",
    "aon_climate_catastrophe_insight_2026.pdf",
  ],
  sources: [
    { label: "EF2 and stronger tornadoes by state, NOAA SPC and NCEI Storm Events, 2000 to 2026", kind: "table" },
    { label: "NWS Service Assessment, Joplin, Missouri, Tornado, May 22, 2011", kind: "pdf" },
    { label: "NWS Service Assessment, May 2013 Oklahoma Tornadoes and Flash Flooding", kind: "pdf" },
    { label: "NWS Joint Regional Service Assessment, December 10-11, 2021 Tornado Outbreak", kind: "pdf" },
    { label: "Aon, 2026 Climate and Catastrophe Insight (U.S. and severe convective storm pages)", kind: "pdf" },
  ],
  accent: "#facc15",
  theme: "noir",
  topic: "Tornado",
  cover: "/samples/tornadoes-oklahoma-to-kentucky/cover.jpg",
};

// Share of each year's EF2+ tornado segments east of the Mississippi (line)
// and the number of EF2+ tornadoes in the eight states (bars). 2026 runs
// January to August.
const SERIES: Story["series"] = [
  ["2000", 67.9, 28], ["2001", 47.5, 59], ["2002", 60.0, 38], ["2003", 31.0, 67],
  ["2004", 42.2, 44], ["2005", 50.9, 56], ["2006", 38.1, 62], ["2007", 37.2, 42],
  ["2008", 47.2, 118], ["2009", 43.2, 40], ["2010", 47.8, 65], ["2011", 72.5, 158],
  ["2012", 66.2, 79], ["2013", 46.0, 50], ["2014", 73.7, 36], ["2015", 26.2, 41],
  ["2016", 50.0, 48], ["2017", 47.4, 37], ["2018", 51.7, 28], ["2019", 54.1, 60],
  ["2020", 76.5, 50], ["2021", 69.4, 46], ["2022", 69.1, 55], ["2023", 62.9, 66],
  ["2024", 31.7, 59], ["2025", 47.2, 104], ["2026", 24.0, 25],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "tornadoes-oklahoma-to-kentucky",
  kicker: "Tornado · Oklahoma to Kentucky · 1,561 EF2+ tornadoes · 2000 to 2026",
  headline: "56.5% of EF2-plus tornado tracks from Oklahoma to Kentucky in 2018 to 2025 were east of the Mississippi, up from 45.2% in 2000 to 2008",
  dek: "The NOAA Storm Prediction Center's database records 1,536 tornadoes rated EF2 or higher in Oklahoma, Kansas, Missouri, Arkansas, Mississippi, Alabama, Tennessee and Kentucky from 2000 through 2025, and NCEI Storm Events adds 25 from January to August 2026. Their state segments east of the Mississippi rose from 45.2% of the total in 2000 to 2008 to 56.5% in 2018 to 2025, and Oklahoma and Kansas fell from 25.4% to 19.7%. Property loss where the database gives one totals $21.25 billion, led by Joplin in 2011 at $2.80 billion and Moore in 2013 at $2.0 billion.",
  dataThrough: "August 2026",
  readMinutes: 6,
  highlights: [
    { value: "56.5%", label: "East of the Mississippi", detail: "Share of EF2+ tornado segments in Mississippi, Alabama, Tennessee and Kentucky from 2018 to 2025 (273 of 483), up from 45.2% (240 of 531) in 2000 to 2008" },
    { value: "1,561", label: "EF2+ tornadoes", detail: "Tornadoes rated EF2 or higher in the eight states from 2000 to August 2026, in 1,613 state segments; 2011 had the most, with 158" },
    { value: "$2.80B", label: "Joplin, May 22, 2011", detail: "Property loss for the EF5 Joplin tornado in the SPC database, the largest of any tornado in the set; it killed 158 people and injured 1,150" },
    { value: "72.7%", label: "Winter tornadoes east", detail: "Share of November to February EF2+ segments east of the Mississippi (335 of 461); in May, 80.3% were west (314 of 391)" },
  ],
  sections: [
    {
      heading: "Where EF2-plus tornadoes touched down, 2000 to 2026",
      blocks: [
        { kind: "p", text: "The SPC database splits a tornado that crosses a state line into one segment per state, each with its own start point, rating, length, deaths and property loss. From 2000 through August 2026, the eight states from Oklahoma to Kentucky recorded 1,613 segments rated EF2 or higher, from 1,561 tornadoes. Of those segments, 848 were in Mississippi, Alabama, Tennessee and Kentucky, east of the Mississippi River, and 765 were in Oklahoma, Kansas, Missouri and Arkansas, west of it." },
        { kind: "p", text: "The eastern share was 45.2% in 2000 to 2008, 57.3% in 2009 to 2017 and 56.5% in 2018 to 2025. Oklahoma and Kansas together accounted for 25.4% of segments in 2000 to 2008 and 19.7% in 2018 to 2025. The average start longitude moved from 91.76 degrees west to 90.82 degrees west between the same two periods. Kansas had the most segments of any state in 2000 to 2008, with 89; Mississippi had the most in 2018 to 2025, with 108." },
        { kind: "chart" },
        { kind: "p", text: "From 2000 to 2025 the annual share ranged from 26.2% in 2015 to 76.5% in 2020. It was 72.5% in 2011, the year of the April 27 outbreak. In 2020 an April 12 outbreak produced 13 EF2-plus segments in Mississippi, Alabama and Tennessee. It was 31.7% in 2024 and 47.2% in 2025, when 104 EF2-plus tornadoes were recorded, the most since 2011. Through August 2026, NCEI Storm Events lists 25, six of them east of the river." },
        {
          kind: "ranks",
          title: "Change in EF2+ tornado segments, 2013 to 2025 compared with 2000 to 2012",
          leaders: [
            { place: "Mississippi", value: 19 },
            { place: "Oklahoma", value: -1 },
            { place: "Alabama", value: -26 },
            { place: "Arkansas", value: -30 },
          ],
          laggards: [
            { place: "Tennessee", value: -42 },
            { place: "Kentucky", value: -39 },
            { place: "Kansas", value: -38 },
            { place: "Missouri", value: -33 },
          ],
          note: "Number of state segments rated EF2 or higher in each 13-year period. The eight-state total fell from 889 to 699; Mississippi was the only state with more.",
        },
      ],
    },
    {
      heading: "Spring on the Plains, winter in the mid-South",
      blocks: [
        { kind: "p", text: "May produced 391 EF2-plus segments, and 314 of them, 80.3%, were west of the Mississippi. From November through February the pattern reversed: 335 of 461 segments, 72.7%, were east of the river. April had the most segments of any month, 402, with 250 in the eastern states. November to February tornadoes were 36.3% of all segments in 2000 to 2008, 23.7% in 2009 to 2017 and 26.9% in 2018 to 2025." },
        { kind: "p", text: "Deaths and losses split differently. The eastern states recorded 812 of the 1,290 deaths in the set. The western states recorded $11.90 billion of the $21.25 billion in property loss, $4.80 billion of it from Joplin and Moore. Missouri had the largest loss of any state, $5.75 billion, and Alabama the most deaths, 351. Each side of the river had 45 segments rated EF4 or EF5." },
      ],
    },
    {
      heading: "April and May 2011: the Super Outbreak and Joplin",
      blocks: [
        { kind: "p", text: "2011 had 158 EF2-plus tornadoes in the eight states, 492 deaths and $7.83 billion in property loss, each the highest of any year in the set. On April 27, 59 of them touched down, in 26 segments in Alabama, 19 in Mississippi, 18 in Tennessee and one in Arkansas, killing 298 people. Property loss for the day where given was $4.40 billion." },
        { kind: "p", text: "On May 22 an EF5 tornado began in Newton County, Missouri, and crossed Joplin. The SPC database gives its path as 21.62 miles long and 1,600 yards wide, with 158 deaths, 1,150 injuries and $2.80 billion in property loss, the largest of any tornado here. Aon lists the May 2011 Joplin tornado and its storm system at $7.0 billion in insured losses, nominal, and the April 2011 Super Outbreak at $7.6 billion." },
        { kind: "quote", text: "The path of the entire tornado was 22.1 miles long and was up to 1 mile in width.", source: "NWS Central Region Service Assessment, Joplin, Missouri, Tornado, May 22, 2011" },
        { kind: "quote", text: "Preliminary analysis done by the Joplin Globe newspaper revealed that most fatalities occurred in residences (54%), followed by non-residential buildings (32%), and in vehicles or outdoors (14%).", source: "NWS Central Region Service Assessment, Joplin, Missouri, Tornado, May 22, 2011" },
      ],
    },
    {
      heading: "Moore, Oklahoma, 2003, 2013 and 2024",
      blocks: [
        { kind: "p", text: "The May 20, 2013 tornado began near Newcastle in McClain County and crossed Moore. It was rated EF5, with a 13.85-mile path 1,900 yards wide, 24 deaths, 212 injuries and $2.0 billion in property loss. Moore had been hit by an F4 on May 8, 2003, with $370 million in property loss and 134 injuries, and was hit again by an EF3 on November 3, 2024, with $16 million." },
        { kind: "quote", text: "On Sunday evening, May 19, an EF4 tornado struck near Shawnee, OK, and on Monday, May 20, an EF5 tornado struck Moore, OK.", source: "NWS Service Assessment, May 2013 Oklahoma Tornadoes and Flash Flooding" },
        { kind: "p", text: "Eleven days later, the May 31 tornado near El Reno, rated EF3 in the database, was 4,576 yards wide, the widest path in the set, and killed eight people." },
        { kind: "quote", text: "This outbreak of severe weather resulted in 47 direct fatalities and caused billions of dollars in damage to central Oklahoma.", source: "NWS Service Assessment, May 2013 Oklahoma Tornadoes and Flash Flooding" },
      ],
    },
    {
      heading: "December 2021: Mayfield and the mid-South",
      blocks: [
        { kind: "p", text: "On December 10 and 11, 2021, 18 EF2-plus tornadoes crossed Kentucky, Tennessee, Arkansas and Missouri and killed 83 people in those states. The Kentucky segment of the Mayfield tornado was rated EF4, with a path of 166.41 miles, 2,600 yards wide, 57 deaths and 515 injuries. Neither the SPC database nor NCEI's county entries give a property loss above zero for it." },
        { kind: "quote", text: "The economic impact of the tornadoes and associated severe weather was estimated at over $4.3 Billion. One tornado had a path length of 165.6 miles, which became the longest tracked December tornado on record.", source: "NWS Joint Regional Service Assessment, December 10-11, 2021" },
        { kind: "quote", text: "The tornadoes of December 10th brought to light the need for increased outreach to local businesses, particularly large warehouse buildings where their large footprint and open nature of their buildings leave those working inside more susceptible to injury in severe weather.", source: "WFO St. Louis after-action review, quoted in the NWS Joint Regional Service Assessment, December 10-11, 2021" },
      ],
    },
    {
      heading: "2025 and 2026",
      blocks: [
        { kind: "p", text: "In 2025 the eight states recorded 104 EF2-plus tornadoes, 59 deaths and $1.77 billion in property loss. The St. Louis tornado of May 16 carries $1.60 billion, the largest property loss in the set since Moore. On the same day an EF4 began in Russell County, Kentucky, and tracked 60.08 miles, killing 18 people. The March 14 to 15 outbreak produced 37 EF2-plus tornadoes in Missouri, Arkansas, Mississippi and Alabama." },
        { kind: "quote", text: "U.S. SCS activity caused $68 billion and $52 billion in economic and insured loss, respectively, in 2025.", source: "Aon, 2026 Climate and Catastrophe Insight" },
        { kind: "p", text: "Aon lists the March 2025 outbreak at $8.0 billion and the May 2025 outbreak at $6.0 billion in insured losses, nominal. From January to August 2026, NCEI Storm Events lists 25 EF2-plus tornadoes in the eight states, 19 of them in Oklahoma, Kansas, Missouri and Arkansas, including an EF4 at Enid in Garfield County, Oklahoma, on April 23." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Share of the year's EF2+ tornado state segments in Mississippi, Alabama, Tennessee and Kentucky (line) and the number of EF2+ tornadoes in the eight states (bars). NOAA SPC tornado database, 2000 to 2025; NCEI Storm Events, January to August 2026.",
  lineLabel: "Share east of the Mississippi",
  barLabel: "EF2+ tornadoes",
  unit: "%",
  sources: [
    { label: "NOAA Storm Prediction Center, 1950-2025 tornado database", detail: "1950-2025_all_tornadoes.csv from spc.noaa.gov/wcm. Rows for 2000 to 2025 in the eight states rated 2 or higher: single-state tornadoes and the state segments of multistate tornadoes, so a tornado that crosses a state line appears once per state with that state's rating, length, deaths and loss. Ratings before February 1, 2007 are on the original Fujita scale; the database stores both in one field. Property loss is given in millions of dollars before 2007 and in dollars after, and is converted to dollars; a zero is treated as no figure given. County names are from the Census Bureau's 2020 county list; start-point place names are from the nearest NCEI Storm Events segment" },
    { label: "NOAA NCEI Storm Events Database, 2026", detail: "StormEvents_details file for 2026 (version of November 19, 2026, covering January to August). Tornado county segments in the eight states were joined into one tornado per state where one segment ends where the next begins; the tornado's rating is the highest of its segments and its property loss the sum of those given" },
    { label: "NWS service assessments", detail: "Joplin, Missouri, Tornado, May 22, 2011 (NWS Central Region); May 2013 Oklahoma Tornadoes and Flash Flooding; and the Joint Regional Service Assessment of the December 10-11, 2021 tornado outbreak (NWS Central and Southern Regions, June 2023). Quoted; their figures are not used in the series" },
    { label: "Aon, 2026 Climate and Catastrophe Insight", detail: "Pages on the 2025 U.S. catastrophe review, the 2025 U.S. event tables and the costliest severe convective storm events since 1900. Insured loss figures are for whole storm systems, including hail and wind, and are not comparable with the tornado property loss in the database" },
  ],
};
