import type { MarkerStyle } from "../types";

// Each gallery story gets its own basemap and marker color so the stories
// (and their covers) are recognizable at a glance. Applied to the bundled
// dataset; a creator's saved Studio look still wins.
export const LOOKS: Record<string, { theme: string; marker: Partial<MarkerStyle> }> = {
  "housing-markets": { theme: "arctic", marker: { color: "#f43f5e" } },
  "rents-vs-prices": { theme: "inkwash", marker: { color: "#7c3aed" } },
  "new-supply": { theme: "fresco", marker: { color: "#ea580c" } },
  "mortgage-stress": { theme: "parchment", marker: { color: "#b91c1c" } },
  "insurance-retreat": { theme: "blueprint", marker: { color: "#fbbf24" } },
  migration: { theme: "arctic", marker: { color: "#0ea5e9" } },
  "data-centers-grid": { theme: "noir", marker: { color: "#22d3ee" } },
  "interconnection-queue": { theme: "midnight", marker: { color: "#facc15" } },
  "electricity-prices": { theme: "terracotta", marker: { color: "#fb923c" } },
  "solar-battery": { theme: "inkwash", marker: { color: "#f59e0b" } },
  "ev-charging": { theme: "forest", marker: { color: "#4ade80" } },
  "business-formation": { theme: "fresco", marker: { color: "#059669" } },
  "border-freight": { theme: "parchment", marker: { color: "#0f766e" } },
  "tariffs-imports": { theme: "blueprint", marker: { color: "#f472b6" } },
  "port-volumes": { theme: "midnight", marker: { color: "#38bdf8" } },
  "factory-boom": { theme: "arctic", marker: { color: "#16a34a" } },
  "ai-adoption": { theme: "neon", marker: { color: "#e879f9" } },
  "state-ai-laws": { theme: "inkwash", marker: { color: "#8b3dff" } },
  "federal-ai-money": { theme: "noir", marker: { color: "#a78bfa" } },
  "ai-talent": { theme: "arctic", marker: { color: "#7c3aed" } },
  "chip-export-controls": { theme: "neon", marker: { color: "#22d3ee" } },
};
