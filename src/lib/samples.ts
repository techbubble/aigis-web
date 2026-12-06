import { ENTRIES } from "./gallery";
import { PHOTOS } from "./gallery/photos";

export type Sample = {
  id: string;
  title: string;
  tagline: string;
  blurb: string;
  files: string[];
  // What the files are, in words a visitor reads on the landing page.
  sources: { label: string; kind: "table" | "pdf" }[];
  questions: string[];
  accent: string;
  theme: string;
  // Gallery tile: topic chip and a cover image of the story's map.
  topic: string;
  cover: string;
};

export const SAMPLES: Sample[] = [];

SAMPLES.push(...ENTRIES.map((e) => e.sample));
for (const s of SAMPLES) if (PHOTOS[s.id]) s.cover = `/samples/${s.id}/photo.jpg`;

export function sampleById(id: string) {
  return SAMPLES.find((s) => s.id === id) ?? null;
}
