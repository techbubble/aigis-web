import type { Sample } from "../samples";
import type { Story } from "../stories";

// Structure counts below were computed from california_wildfire_structures_fair_plan.csv,
// built for this story from CAL FIRE's Damage Inspection (DINS) database
// (POSTFIRE_MASTER_DATA_SHARE, data.ca.gov, modified February 4, 2026): every
// structure inspected as destroyed (>50%) or damaged (affected, minor or major)
// in fires that started from 2017 to 2025, aggregated to fire x community x
// structure group. Community is the 2024 Census place containing the structure,
// or the unincorporated part of its county. "Commercial structures" is DINS'
// Nonresidential Commercial and Mixed Commercial/Residential categories
// (commercial buildings, schools, churches, hospitals and mixed-use buildings);
// multifamily residences are counted as residential.
// FAIR Plan figures come from the California FAIR Plan's 5-year policies-in-force
// and total-insured-value reports (county, all lines; ZIP code, commercial line),
// as of September 30 of 2022 to 2026. Commercial county totals are sums of the
// ZIP code figures, using the FAIR Plan's own ZIP-to-county assignment from its
// policies-by-category tables; their statewide sums equal the published totals.
// Insured-loss and claims figures are quoted from the California Department of
// Insurance's July 2026 Palisades and Eaton claims table, its January 2025 FAIR
// Plan fact sheet, and Aon's Q1 2025 Global Catastrophe Recap.

export const sample: Sample = {
  id: "california-wildfire",
  title: "California Wildfire Losses",
  tagline: "CAL FIRE damage inspections by fire and community, with FAIR Plan policies and insured losses",
  blurb: "Structures destroyed and damaged in 309 California wildfires from 2017 to 2025, including the Tubbs, Camp, Woolsey, Glass, Dixie, Eaton and Palisades fires, by community, with commercial structures counted separately. Includes California FAIR Plan policies in force by county from 2022 to 2026, the Department of Insurance's Palisades and Eaton claims figures and Aon's Q1 2025 catastrophe recap.",
  files: [
    "california_wildfire_structures_fair_plan.csv",
    "cdi_palisades_eaton_insured_losses_july_2026.pdf",
    "cdi_residential_insurance_fair_plan_fact_sheet_2025.pdf",
    "aon_global_catastrophe_recap_q1_2025.pdf",
  ],
  sources: [
    { label: "Structures destroyed and damaged by fire and community, CAL FIRE DINS, 2017 to 2025, with FAIR Plan policies by county, 2022 to 2026", kind: "table" },
    { label: "California Department of Insurance, Insured Losses from the 2025 Palisades and Eaton Wildfires, July 2026", kind: "pdf" },
    { label: "California Department of Insurance, Summary on Residential Insurance Policies and the FAIR Plan, January 2025", kind: "pdf" },
    { label: "Aon, Q1 2025 Global Catastrophe Recap", kind: "pdf" },
  ],
  accent: "#ea580c",
  theme: "forest",
  topic: "Wildfire",
  cover: "/samples/california-wildfire/cover.jpg",
};

// Structures destroyed per year by fires that started that year, in
// thousands, and commercial structures destroyed, CAL FIRE DINS.
const SERIES: Story["series"] = [
  ["2017", 10.9, 192], ["2018", 22.7, 664], ["2019", 0.6, 19], ["2020", 9.5, 708],
  ["2021", 3.2, 176], ["2022", 0.8, 8], ["2023", 0.1, 1], ["2024", 1.6, 19], ["2025", 16.5, 324],
].map(([label, median, falling]) => ({ label: label as string, median: median as number, falling: falling as number }));

export const story: Story = {
  id: "california-wildfire",
  kicker: "Wildfire · California · 309 fires in 230 communities · 2017 to 2025",
  headline: "California wildfires destroyed 65,873 structures from 2017 to 2025, including 2,111 commercial structures",
  dek: "CAL FIRE inspectors recorded 65,873 structures destroyed and 6,924 damaged in fires that started from 2017 to 2025. The Camp Fire destroyed 18,804, including 502 commercial structures in Paradise. The January 2025 Eaton and Palisades fires destroyed 16,264, and insurers had paid $1.81 billion on 2,990 commercial property claims from the two fires by July 2026. California FAIR Plan commercial policies rose from 7,302 in September 2022 to 20,544 in September 2026. Data are CAL FIRE damage inspections, FAIR Plan policy reports and Department of Insurance claims figures.",
  dataThrough: "September 2026",
  readMinutes: 6,
  highlights: [
    { value: "2,111", label: "Commercial structures destroyed", detail: "Commercial buildings, schools, churches and mixed-use buildings destroyed in California wildfires that started from 2017 to 2025, with 421 more damaged; 1,589 were single-story commercial buildings" },
    { value: "18,804", label: "Camp Fire, 2018", detail: "Structures destroyed by the Camp Fire in Butte County, 539 of them commercial; 14,346 of the destroyed structures, including 502 commercial, were in Paradise" },
    { value: "$1.81B", label: "Palisades and Eaton commercial claims", detail: "Paid on 2,990 commercial property claims from the January 2025 Palisades and Eaton fires as of July 2026, per the California Department of Insurance; residential property claims were paid $23.41 billion" },
    { value: "20,544", label: "FAIR Plan commercial policies", detail: "California FAIR Plan commercial policies in force on September 30, 2026, up from 7,302 in 2022; their total insured value rose from $8.1 billion to $45.5 billion" },
  ],
  sections: [
    {
      heading: "Structures destroyed by California wildfires, 2017 to 2025",
      blocks: [
        { kind: "p", text: "CAL FIRE's Damage Inspection program records every structure its teams find damaged or destroyed inside a wildfire's perimeter. For fires that started from 2017 to 2025, it recorded 65,873 structures destroyed and 6,924 damaged in 309 fires. Of the destroyed structures, 45,445 were residences, 18,317 were outbuildings and other minor structures and 2,111 were commercial structures." },
        { kind: "p", text: "Three years account for most of the total. Fires that started in 2018, led by the Camp, Woolsey and Carr fires, destroyed 22,701 structures. Fires in 2025 destroyed 16,512, and fires in 2017, led by the Tubbs, Nuns, Thomas and Atlas fires, destroyed 10,922. Fires that started in 2020 destroyed 9,494 structures and the most commercial structures of any year, 708, led by the Glass Fire and the CZU Lightning Complex." },
        { kind: "chart" },
        { kind: "p", text: "The Camp Fire, which started on November 8, 2018, in Butte County, destroyed 18,804 structures and damaged 754. In Paradise it destroyed 14,346 structures: 10,687 residences, 3,157 outbuildings and 502 commercial structures. It destroyed 2,647 structures in Magalia. The Tubbs Fire in October 2017 destroyed 5,656 structures, 2,995 of them in Santa Rosa, and 730 in Larkfield-Wikiup." },
      ],
    },
    {
      heading: "Commercial structures",
      blocks: [
        { kind: "p", text: "DINS counts commercial buildings, schools, churches, hospitals and mixed commercial and residential buildings as commercial. Of the 2,111 commercial structures destroyed from 2017 to 2025, 1,589 were single-story commercial buildings, 171 were multistory commercial buildings, 190 were schools, 46 were churches, 114 were mixed-use buildings and one was a hospital. Commercial structures were destroyed in 65 of the 309 fires." },
        { kind: "p", text: "The Camp Fire destroyed the most, 539, followed by the Glass Fire in Napa and Sonoma counties in September 2020 with 363. The Glass Fire destroyed 314 commercial structures in unincorporated Napa County, more than the 114 residences it destroyed there. The CZU Lightning Complex in Santa Cruz and San Mateo counties destroyed 174, the Palisades Fire 161, the Eaton Fire 158 and the Dixie Fire 146, including 69 in Greenville." },
        { kind: "p", text: "In January 2025 the Eaton Fire destroyed 9,419 structures and damaged 1,076. In Altadena it destroyed 9,186, including 148 commercial structures, and damaged 913. The Palisades Fire destroyed 6,845 and damaged 975: 5,463 destroyed in Pacific Palisades, including 115 commercial, 721 in Malibu and 375 in Topanga. Schools accounted for 46 of Eaton's destroyed commercial structures and 51 of Palisades'." },
      ],
    },
    {
      heading: "Insured losses from the Palisades and Eaton fires",
      blocks: [
        { kind: "p", text: "The California Department of Insurance collects claims from insurers by fire and line of business. As of July 2026, insurers had paid $1,277,651,337 on 1,724 commercial property claims from the Palisades Fire and $535,377,840 on 1,266 from the Eaton Fire. Residential property claims numbered 15,890 for Palisades, paid $15.56 billion, and 22,847 for Eaton, paid $7.85 billion. Commercial property in the Department's table includes apartment and condominium buildings and homeowners associations as well as commercial multi-peril and fire policies." },
        { kind: "quote", text: "These high losses resulted primarily from California wildfires, which contributed approximately $37.5 billion, or 71 percent of the total insured losses.", source: "Aon, Q1 2025 Global Catastrophe Recap" },
        { kind: "p", text: "Aon put preliminary insured losses at $20.0 billion for the Palisades Fire and $17.5 billion for the Eaton Fire, and preliminary economic losses at $27.5 billion and $25.0 billion." },
        { kind: "quote", text: "As of February 9, the FAIR Plan has received 3,469 claims related to the Palisades Fire and 1,325 claims related to the Eaton Fire, according to the California Department of Insurance (DOI). Between both events, damage to residential structures makes up 97 percent of all claims, while the remaining 3 percent account for commercial claims.", source: "Aon, Q1 2025 Global Catastrophe Recap" },
      ],
    },
    {
      heading: "California FAIR Plan policies by county, 2022 to 2026",
      blocks: [
        { kind: "p", text: "The California FAIR Plan writes fire coverage for property owners who cannot find it in the voluntary market. Its policies in force across residential, commercial and businessowners lines rose from 273,346 on September 30, 2022, to 686,376 on September 30, 2026, and their total insured value from $210.3 billion to $760.3 billion. Commercial policies rose from 7,302 to 20,718 in September 2025 and were 20,544 in September 2026." },
        { kind: "p", text: "Los Angeles County had 162,012 FAIR Plan policies in September 2026, up from 84,681 in 2022. Its commercial policies rose from 3,158 to 7,212 in September 2025, after the Eaton and Palisades fires, and were 6,784 a year later, with $13.9 billion of total insured value. Riverside County's policies rose from 12,054 to 68,340 and San Diego County's from 16,009 to 64,555." },
        {
          kind: "ranks",
          title: "Change in FAIR Plan commercial policies in force, September 2022 to September 2026",
          leaders: [
            { place: "Alameda", value: 391.0 },
            { place: "San Francisco", value: 296.5 },
            { place: "San Diego", value: 285.3 },
            { place: "Nevada", value: 273.4 },
          ],
          laggards: [
            { place: "Napa", value: 64.4 },
            { place: "Butte", value: 100.0 },
            { place: "Calaveras", value: 113.0 },
            { place: "Los Angeles", value: 114.8 },
          ],
          note: "Percent change in commercial-line FAIR Plan policies in force, counties with at least 100 on September 30, 2022. County totals are sums of FAIR Plan ZIP code figures.",
        },
        { kind: "quote", text: "After the large wildfires of 2018 and 2019, the proportion of FAIR Plan policies in counties with more homes exposed to wildfire quickly outpaced the statewide growth in FAIR plan.", source: "California Department of Insurance, Summary on Residential Insurance Policies and the FAIR Plan, January 2025" },
        { kind: "p", text: "The Department's fact sheet counts residential policies only. In the ten counties with the highest share of structures at high fire risk, new and renewed FAIR Plan residential policies rose from 4,315 in 2018 to 65,389 in 2023, while new and renewed voluntary-market policies fell from 186,711 to 132,328." },
      ],
    },
  ],
  series: SERIES,
  seriesNote: "Structures destroyed by California wildfires that started each year, in thousands (line), and commercial structures destroyed (bars). CAL FIRE Damage Inspection (DINS) records, 2017 to 2025.",
  lineLabel: "Structures destroyed",
  barLabel: "Commercial structures destroyed",
  unit: "K",
  sources: [
    { label: "CAL FIRE, Damage Inspection (DINS) Data", detail: "Structure-level inspection records from the POSTFIRE_MASTER_DATA_SHARE feature service, downloaded from data.ca.gov (gis.data.cnra.ca.gov item 994d3dc4569640caadbbc3198d5a3da1), last modified February 4, 2026. Records for fires that started from 2017 to 2025 with damage of affected, minor, major or destroyed were counted; no-damage and inaccessible records were left out. Structures were grouped as commercial (Nonresidential Commercial and Mixed Commercial/Residential), residential (single and multiple residence) and outbuildings and other (minor structures, infrastructure, agriculture). DINS may not identify every structure a fire affected" },
    { label: "U.S. Census Bureau, 2024 TIGER/Line places and counties", detail: "Each structure was assigned to the Census place (city, town or census-designated place) containing its coordinates, or to the unincorporated part of its county. Structures in the city of Los Angeles that DINS lists in Pacific Palisades are shown as Pacific Palisades. Map points for FAIR Plan rows are county internal points" },
    { label: "California FAIR Plan, Key Statistics and Data", detail: "5-year policies in force and total insured value by county (residential, commercial and businessowners lines) and by ZIP code (commercial line), as of September 30, 2022 to 2026, published October 2026 at cfpnet.com. ZIP codes were assigned to counties using the FAIR Plan's policies-by-category tables as of September 30, 2026, and, for five ZIP codes with policies that are not in those tables, the Census ZIP code tabulation area with the most land in the county" },
    { label: "California Department of Insurance", detail: "Insured Losses from the 2025 Palisades and Eaton Wildfires as of July 2026 (residential property, commercial property and auto claims, claims with payment and amount paid by fire), from the LA County Wildfire Claims Tracker; and Summary on Residential Insurance Policies and the FAIR Plan, published January 13, 2025" },
    { label: "Aon, Q1 2025 Global Catastrophe Recap", detail: "Preliminary insured and economic loss estimates for the Palisades and Eaton fires and FAIR Plan claim counts as of February 2025. Quoted, not used in the series" },
  ],
};
