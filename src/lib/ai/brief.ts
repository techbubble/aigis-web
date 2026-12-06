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
