import type { MarkerStyle } from "../types";

// Each gallery story gets its own basemap and marker color so the stories
// (and their covers) are recognizable at a glance. Applied to the bundled
// dataset; a creator's saved Studio look still wins.
export const LOOKS: Record<string, { theme: string; marker: Partial<MarkerStyle> }> = {
  "us-catastrophes": { theme: "terracotta", marker: { color: "#dc2626" } },
  "florida-hurricanes": { theme: "midnight", marker: { color: "#22d3ee" } },
  "louisiana-hurricanes": { theme: "parchment", marker: { color: "#b91c1c" } },
  "houston-flood": { theme: "blueprint", marker: { color: "#22d3ee" } },
  "texas-hail": { theme: "neon", marker: { color: "#f472b6" } },
  "colorado-front-range": { theme: "arctic", marker: { color: "#c026d3" } },
  "tornadoes-oklahoma-to-kentucky": { theme: "noir", marker: { color: "#facc15" } },
  "california-wildfire": { theme: "forest", marker: { color: "#ea580c" } },
};
