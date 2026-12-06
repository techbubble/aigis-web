import { ENTRIES } from "./gallery";

// Long-form landing pages for gallery stories, one file per story under
// src/lib/gallery/. Every figure was computed from the story's own files or
// is quoted from its reports; the source is named next to each one.

export type Highlight = { value: string; label: string; detail: string };
export type Rank = { place: string; value: number };
export type Block =
  | { kind: "p"; text: string }
  | { kind: "quote"; text: string; source: string }
  | { kind: "chart" }
  | { kind: "ranks"; title: string; leaders: Rank[]; laggards: Rank[]; note: string };
export type Section = { heading: string; blocks: Block[] };

export type Story = {
  id: string; // matches the sample id
  kicker: string;
  headline: string;
  dek: string;
  dataThrough: string;
  readMinutes: number;
  highlights: Highlight[];
  sections: Section[];
  // The story's chart: a line value per period and a bar count per period.
  series: { label: string; median: number; falling: number }[];
  seriesNote: string;
  // Legend and annotation wording.
  lineLabel?: string; // "Median year-over-year change"
  barLabel?: string; // "Metros falling"
  unit?: string; // suffix for line values, default "%"
  explore: string[];
  sources: { label: string; detail: string }[];
};

export const STORIES: Story[] = [];

STORIES.push(...ENTRIES.map((e) => e.story));

export function storyById(id: string) {
  return STORIES.find((s) => s.id === id) ?? null;
}
