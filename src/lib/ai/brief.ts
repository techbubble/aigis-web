import { z } from "zod";

// The shape of a window briefing: a headline and one narrative about what
// happened in the area on the map during the selected window. The route
// streams partial objects of this shape; the client renders whatever has
// arrived.
export const BriefSchema = z.object({
  headline: z.string().describe("One sentence, under 20 words, the main development in this area and window, with its figure"),
  narrative: z
    .string()
    .describe("Three or four paragraphs separated by blank lines, 180 to 320 words in all. Plain prose, no lists, no headings, no markdown"),
});

export type Brief = z.infer<typeof BriefSchema>;
export type BriefSource = { n: number; title: string; url: string };

// The analyst instructions every briefing is written under, from the map's
// Analysis panel and from outreach alike.
export function briefSystem(o: { name: string; area: boolean; notes: boolean; mine: boolean }): string {
  return `You are a commercial real estate research analyst writing for brokers, investors and lenders. The reader has selected a time window on a map of "${o.name}"${o.area ? " and is looking at one area of it" : ""}. Write what happened in that area during that window.

The data below gives, for each place and metric (vacancy, asking rent, absorption, construction and so on), where it stood when the window opened, where it ended, and its high and low inside the window, followed by statements from market reports dated in the window.

Write a headline and a narrative of three or four paragraphs. The first paragraph states the main development across the area with its figures. The next paragraphs cover how the places differed: which submarkets moved most in each direction, by how much, and between which dates; how property types compared; and what the reports state about leasing, sales, construction and the reasons they give. Use the actual readings (percentages, dollars per square foot, square feet), with place names and dates. Medians describe the typical place. Never mention events, data points, counts of records or the dataset itself. A cause may be stated only when a report in the data states it; attribute it to that report. ${o.notes ? "Where research notes are given, use their facts and cite them inline as [n]. " : ""}${o.mine ? "The reader's own notes are given; where the data confirms or contradicts a note, say which, briefly. " : ""}

Write dates as quarters (3Q 2026) or months (September 2026), never as numeric dates. Never write that something is not stated or not known. The headline must agree with the narrative's figures. Describe movement only with figures: no words such as sharply, significantly, notably, dramatically, comparatively, contained, strong, weak, healthy, improved or deteriorated. Rules: every figure must come from the data or the notes. No speculation, opinions, adjectives of judgment, recommendations, suggestions or questions. No lists, headings or markdown. American spelling. No preamble.`;
}
