import type { MarkerStyle } from "../types";

// Each gallery story gets its own basemap and marker color so the stories
// (and their covers) are recognizable at a glance. Applied to the bundled
// dataset; a creator's saved Studio look still wins.
export const LOOKS: Record<string, { theme: string; marker: Partial<MarkerStyle> }> = {
  "santa-clara-county": { theme: "terracotta", marker: { color: "#a3e635" } },
  "san-mateo-county": { theme: "forest", marker: { color: "#e879f9" } },
  "office-vacancy-metros": { theme: "arctic", marker: { color: "#2563eb" } },
  "industrial-metros": { theme: "parchment", marker: { color: "#c2410c" } },
  "bank-cre-exposure": { theme: "midnight", marker: { color: "#fbbf24" } },
  "shopping-center-metros": { theme: "fresco", marker: { color: "#0f766e" } },
  "maricopa-county": { theme: "parchment", marker: { color: "#6d28d9" } },
  "los-angeles-county": { theme: "inkwash", marker: { color: "#db2777" } },
  "loudoun-county": { theme: "blueprint", marker: { color: "#7c3aed" } },
  "dallas-county": { theme: "fresco", marker: { color: "#0891b2" } },
  "san-francisco-county": { theme: "arctic", marker: { color: "#dc2626" } },
  "alameda-county": { theme: "noir", marker: { color: "#fb7185" } },
  "manhattan": { theme: "inkwash", marker: { color: "#ca8a04" } },
  "middlesex-county": { theme: "arctic", marker: { color: "#16a34a" } },
  "king-county": { theme: "forest", marker: { color: "#e11d48" } },
};
