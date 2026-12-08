import type { Sample } from "../samples";
import type { Story } from "../stories";

// Every count and dollar figure below was computed from
// houston_flood_nfip_claims.csv, which aggregates all 191,105 National Flood
// Insurance Program claims with a year of loss from 2000 to 2026 in Harris,
// Fort Bend, Montgomery, Galveston and Brazoria counties in OpenFEMA's NFIP
// Redacted Claims dataset (NfipClaims v3, downloaded December 7, 2026). Rows
// are one ZIP code's claims in one county for one of 13 named flood events
// with 1,000 or more claims in the five counties, or one county's claims for
// all other flood losses in a year, split into residential and commercial
// (non-residential occupancy types 4, 6, 17, 18 and 19). Paid amounts are the
// sums of amounts paid on building, contents and increased cost of compliance
// coverage. Quotes are from the Harris County Flood Control District's
// Hurricane Harvey flood report, the National Weather Service Houston/Galveston
// office's Hurricane Beryl county impact narratives, Aon Benfield's 2017
// Weather, Climate & Catastrophe Insight annual report and Aon's Q3 2024
// Global Catastrophe Recap.

export const sample: Sample = {
  id: "houston-flood",
  title: "Houston Flood Claims",
  tagline: "NFIP flood claims by ZIP code and event, with Harris County Flood Control District, NWS and Aon reports",
  blurb: "191,105 National Flood Insurance Program claims in Harris, Fort Bend, Montgomery, Galveston and Brazoria counties from 2000 to 2026, by ZIP code and flood event, with commercial (non-residential) claims as their own category: Tropical Storm Allison, Hurricane Ike, the Tax Day 2016 flood, Hurricane Harvey, Tropical Storm Imelda, Hurricane Beryl and others. Includes the Harris County Flood Control District's Harvey report, the NWS Houston/Galveston Beryl county impacts and two Aon catastrophe reports.",
  files: [
    "houston_flood_nfip_claims.csv",
    "hcfcd_hurricane_harvey_flood_report_2017.pdf",
    "nws_houston_hurricane_beryl_county_impacts_2024.pdf",
    "aon_weather_climate_catastrophe_insight_2017.pdf",
    "aon_global_catastrophe_recap_q3_2024.pdf",
  ],
  sources: [
    { label: "NFIP flood claims by ZIP code and event, OpenFEMA, 2000 to 2026", kind: "table" },
    { label: "Harris County Flood Control District, Hurricane Harvey storm and flood report, June 2018", kind: "pdf" },
    { label: "National Weather Service Houston/Galveston, Hurricane Beryl county impacts, 2024", kind: "pdf" },
    { label: "Aon Benfield, 2017 Weather, Climate & Catastrophe Insight", kind: "pdf" },
    { label: "Aon, Q3 2024 Global Catastrophe Recap", kind: "pdf" },
  ],
  accent: "#0891b2",
  theme: "blueprint",
  topic: "Flood",
  cover: "/samples/houston-flood/cover.jpg",
};

// NFIP paid per year of loss across the five counties, $ millions (line), and
// commercial (non-residential) claims per year (bars).
const SERIES: Story["series"] = [
  ["2000", 2.0, 26], ["2001", 966.8, 1016], ["2002", 99.7, 357], ["2003", 42.9, 202], ["2004", 3.9, 27],
  ["2005", 5.9, 62], ["2006", 70.2, 229], ["2007", 33.3, 123], ["2008", 1803.4, 2632], ["2009", 159.9, 226],
  ["2010", 3.7, 46], ["2011", 0.3, 10], ["2012", 24.3, 85], ["2013", 7.5, 32], ["2014", 5.3, 41],
  ["2015", 410.0, 487], ["2016", 613.3, 619], ["2017", 7237.6, 4088], ["2018", 7.8, 49], ["2019", 330.0, 407],
  ["2020", 11.6, 50], ["2021", 10.5, 58], ["2022", 3.3, 11], ["2023", 4.1, 14], ["2024", 112.6, 260],
  ["2025", 1.6, 5], ["2026", 3.6, 10],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "houston-flood",
  kicker: "Flood · Harris, Fort Bend, Montgomery, Galveston and Brazoria counties · 2000 to 2026",
  headline: "Hurricane Harvey accounts for $7.2 billion of the $12.0 billion in NFIP flood claims paid in the Houston area since 2000",
  dek: "The National Flood Insurance Program paid $11.98 billion on 191,105 claims in Harris, Fort Bend, Montgomery, Galveston and Brazoria counties with losses from 2000 to 2026. Hurricane Harvey's 69,071 claims account for $7.21 billion, or 60.2%. Harvey, Hurricane Ike and Tropical Storm Allison together account for 83.2%. Commercial (non-residential) buildings filed 11,172 claims and were paid $999.7 million, 8.3% of the total. Data are OpenFEMA's NFIP claims by ZIP code and event, with reports from the Harris County Flood Control District, the National Weather Service and Aon.",
  dataThrough: "October 2026",
  readMinutes: 6,
  highlights: [
    { value: "$11.98B", label: "NFIP paid, 2000 to 2026", detail: "Paid on 191,105 flood claims in the five counties, 157,645 of them with a payment; Harris County accounts for $8.20 billion on 126,544 claims" },
    { value: "$7.21B", label: "Hurricane Harvey", detail: "Paid on 69,071 claims from Harvey in 220 ZIP codes, 60.2% of all NFIP payments in the five counties since 2000; $5.37 billion of it in Harris County" },
    { value: "$999.7M", label: "Commercial claims", detail: "Paid on 11,172 claims on non-residential buildings since 2000, 8.3% of the total; $466.2 million of it from Harvey and $235.4 million from Ike" },
    { value: "27.6%", label: "Beryl commercial share", detail: "Share of the $57.3 million paid on Hurricane Beryl's 2,324 claims that went to non-residential buildings, the highest of the 13 named events" },
  ],
  sections: [
    {
      heading: "Flood claims in five counties, 2000 to 2026",
      blocks: [
        { kind: "p", text: "OpenFEMA's NFIP claims file lists 191,105 flood claims with a year of loss from 2000 to 2026 in Harris, Fort Bend, Montgomery, Galveston and Brazoria counties. The program paid $11.98 billion on them for building, contents and increased cost of compliance coverage. Harris County had 126,544 claims and $8.20 billion paid, Galveston County 37,756 claims and $2.27 billion, Brazoria County 12,157 claims and $547.2 million, Montgomery County 8,188 claims and $521.8 million, and Fort Bend County 6,460 claims and $440.3 million." },
        { kind: "p", text: "Three storms account for 83.2% of the money. Hurricane Harvey in August 2017 accounts for $7.21 billion on 69,071 claims, Hurricane Ike in September 2008 for $1.79 billion on 38,257 claims, and Tropical Storm Allison in June 2001 for $961.3 million on 25,922 claims. In 12 of the 27 years, payments were below $10 million." },
        { kind: "chart" },
        { kind: "p", text: "Commercial buildings, the NFIP's non-residential occupancy types, filed 11,172 of the claims and were paid $999.7 million, of which $727.4 million was for buildings and $271.6 million for contents. Harris County accounts for 7,638 commercial claims and $703.4 million, Galveston County for 2,392 claims and $233.2 million." },
      ],
    },
    {
      heading: "Hurricane Harvey, August 2017",
      blocks: [
        { kind: "p", text: "Harvey produced 69,071 NFIP claims in 220 ZIP codes across the five counties, with $7.21 billion paid. Harris County had 48,993 of the claims and $5.37 billion. Galveston County had 8,712 claims and $830.8 million, Brazoria County 5,036 claims and $404.8 million, Fort Bend County 3,929 claims and $363.3 million and Montgomery County 2,401 claims and $247.8 million. Thirteen ZIP codes had 1,000 or more Harvey claims each." },
        { kind: "p", text: "ZIP code 77096 in Houston had the most paid, $421.5 million on 2,516 claims, followed by 77079 in Houston with $393.9 million on 1,727 claims and 77539 in Dickinson with $317.8 million on 2,584 claims. Commercial claims from Harvey numbered 4,014 and were paid $466.2 million, 6.5% of the storm's total. ZIP code 77060 in Houston had the most commercial paid, $22.4 million on 102 claims." },
        { kind: "quote", text: "Of the 154,170 homes flooded, 55,570 or 36% had flood insurance policies in effect just prior to the onset of Harvey on August 24, 2017.", source: "Harris County Flood Control District, Immediate Report Final, Hurricane Harvey Storm and Flood Information, June 2018" },
        { kind: "quote", text: "Thousands of commercial structures and businesses were flooded with varying degrees of damage and inundation.", source: "Harris County Flood Control District, Immediate Report Final, Hurricane Harvey Storm and Flood Information, June 2018" },
        { kind: "quote", text: "Given much of the damage was water-related and just 15 percent of homeowners in Harris County, Texas had active NFIP policies in place at the time of landfall, just USD30 billion out of the estimated USD100 billion economic toll was covered by insurance.", source: "Aon Benfield, 2017 Weather, Climate & Catastrophe Insight" },
      ],
    },
    {
      heading: "Allison, Ike and the Galveston coast",
      blocks: [
        { kind: "p", text: "Tropical Storm Allison produced 25,922 claims and $961.3 million in payments. Harris County had 22,390 of the claims and $871.0 million. The Harris County Flood Control District's Harvey report lists 73,000 homes flooded in Harris County in Allison and 154,170 in Harvey." },
        { kind: "p", text: "Hurricane Ike's claims were concentrated on the coast. Galveston County had 22,370 of Ike's 38,257 claims and $1.33 billion of its $1.79 billion. Commercial claims made up 13.2% of Ike's payments, $235.4 million on 2,571 claims, and $175.7 million of that was in Galveston County. ZIP code 77550 in the city of Galveston had 569 commercial Ike claims and $91.4 million paid, the most commercial paid for any ZIP code in a single event. Across all events since 2000, 77550 had 746 commercial claims and $97.6 million paid." },
      ],
    },
    {
      heading: "Commercial claims by event",
      blocks: [
        { kind: "p", text: "The commercial share of payments varied by event. It was 27.6% for Hurricane Beryl in 2024 and 6.5% for Harvey. Average payments per paid claim were higher for commercial buildings than for residential ones in Harvey, Ike and Beryl: $168,669 against $120,057 for residential claims in Harvey, $129,270 against $55,354 in Ike, and $125,197 against $31,679 in Beryl." },
        {
          kind: "ranks",
          title: "Commercial share of NFIP payments, by named event",
          leaders: [
            { place: "Hurricane Beryl, 2024", value: 27.6 },
            { place: "October 2002 flooding", value: 19.1 },
            { place: "Hurricane Claudette, 2003", value: 16.5 },
            { place: "September 2002 flooding", value: 13.9 },
          ],
          laggards: [
            { place: "May 2016 flooding", value: 4.4 },
            { place: "Hurricane Harvey, 2017", value: 6.5 },
            { place: "April 2009 flooding", value: 6.6 },
            { place: "Memorial Day 2015 flooding", value: 7.9 },
          ],
          note: "Percent of each event's NFIP payments in the five counties made on non-residential buildings. The 13 named events with 1,000 or more claims, 2000 to 2026.",
        },
        { kind: "p", text: "ZIP code 77060 in Houston had $56.0 million in commercial payments on 321 claims across all events, second to 77550 in Galveston. It had the most commercial paid of any ZIP code in Allison, $7.2 million, in the Tax Day 2016 flood, $17.4 million, and in Harvey, $22.4 million." },
      ],
    },
    {
      heading: "Tax Day, Memorial Day, Imelda and Beryl",
      blocks: [
        { kind: "p", text: "The Memorial Day flood of May 2015 produced 6,125 claims and $377.8 million in payments, $370.3 million of it in Harris County. ZIP code 77096 had 1,095 of the claims and $160.2 million. The Tax Day flood of April 2016 produced 7,959 claims and $452.9 million, 7,290 of the claims in Harris County. Tropical Storm Imelda in September 2019 produced 5,212 claims and $271.7 million, with 1,033 claims and $75.0 million in Montgomery County." },
        { kind: "p", text: "Hurricane Beryl made landfall on July 8, 2024. It produced 2,324 NFIP claims in the five counties, 1,437 of them with a payment, and $57.3 million paid. Harris County had 1,269 claims and $39.8 million, and Galveston County 608 claims and $9.2 million. Commercial claims numbered 179 and were paid $15.9 million; ZIP code 77506 in Pasadena had $3.6 million on 9 commercial claims." },
        { kind: "quote", text: "Power outages peaked at around 2.7 million people with over a million people still without power 4 days after the event.", source: "National Weather Service Houston/Galveston, County Impacts Associated with Hurricane Beryl (2024), Harris County" },
        { kind: "quote", text: "Storm surge values of 4 to 6 feet AGL were found along Coastal Harris with a max value of 8 feet AGL near La Porte.", source: "National Weather Service Houston/Galveston, County Impacts Associated with Hurricane Beryl (2024), Harris County" },
        { kind: "quote", text: "Hurricane Beryl resulted in approximately $3.6 billion in industry impacts", source: "Aon, Q3 2024 Global Catastrophe Recap" },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "NFIP payments on flood claims in Harris, Fort Bend, Montgomery, Galveston and Brazoria counties by year of loss, $ millions (line), and the number of claims on non-residential buildings by year of loss (bars). OpenFEMA NFIP Redacted Claims, 2000 to October 2026.",
  lineLabel: "NFIP paid, $ millions",
  barLabel: "Commercial claims",
  unit: "M",
  sources: [
    { label: "FEMA, OpenFEMA NFIP Redacted Claims (NfipClaims v3)", detail: "All 191,105 claims with a county code of 48201, 48157, 48339, 48167 or 48039 and a year of loss from 2000 to 2026, downloaded December 7, 2026 from fema.gov/api/open/v3/NfipClaims. Aggregated by reported ZIP code, county and FEMA flood event name for the 13 events with 1,000 or more claims, and by county and year for all other losses, including claims without a valid ZIP code. Commercial claims are occupancy types 4, 6, 17, 18 and 19 (non-residential). Paid is the sum of amounts paid on building, contents and increased cost of compliance claims, before recoveries. Claims include those closed without payment. Points are the average of the claims' coordinates, which FEMA rounds to one decimal place" },
    { label: "Event names", detail: "FEMA's names are kept for storms. FEMA's 'Flooding' and 'Heavy rains' (2002), 'Tropical Storm Paul' (2006), 'Spring Storm' (2009), 'Early summer storms' (2015), 'Spring severe storms' (2016) and 'Early summer severe storms' (2016) are shown as September 2002, October 2002, October 2006, April 2009, Memorial Day 2015, Tax Day 2016 and May 2016 flooding, after their most common date of loss" },
    { label: "Harris County Flood Control District, Immediate Report Final, Hurricane Harvey Storm and Flood Information", detail: "Memorandum of June 4, 2018 by Jeff Lindner, director of hydrologic operations, and Steve Fitzgerald, chief engineer. House flooding estimates for Harvey and earlier floods and flood insurance figures for Harris County are quoted" },
    { label: "National Weather Service Houston/Galveston, County Impacts Associated with Hurricane Beryl (2024)", detail: "County narratives, issued July 12, 2024. Quoted for Harris County" },
    { label: "Aon Benfield, 2017 Weather, Climate & Catastrophe Insight, and Aon, Q3 2024 Global Catastrophe Recap", detail: "Industry and economic loss estimates for Harvey and Beryl, quoted. Aon figures cover all affected areas and are not used in the calculations" },
  ],
};
