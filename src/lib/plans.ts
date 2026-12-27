// What each plan includes. Prices are shown on /pricing; there is no billing
// yet, so a plan is set on the organization by the Telligis admin (/admin).
// Firm plans target $500–$1,500/mo. Per-report work is $150–$250/report.

export type Plan = "free" | "solo" | "pro";
export const PLAN_IDS: Plan[] = ["free", "solo", "pro"];
export const toPlan = (v: unknown): Plan => (PLAN_IDS.includes(v as Plan) ? (v as Plan) : "free");

export type Feature =
  | "stories" // Phase I packages built from the firm's own files
  | "share" // links to the firm's packages, organization documents, the organization package
  | "notes" // Post-it notes on maps, private or shared with the team
  | "design" // map themes, markers and default views in Studio
  | "research"; // live, cited outside research in briefings and answers

// Free is evaluation only: one seat, no packages from the firm's files.
// Solo is one analyst with up to three private Phase I packages.
// Pro is a consultancy team with sharing, notes, map design and research.
export const PLANS: Record<Plan, { name: string; seats: number; stories: number; features: Feature[] }> = {
  free: { name: "Free", seats: 1, stories: 0, features: [] },
  solo: { name: "Solo", seats: 1, stories: 3, features: ["stories"] },
  pro: { name: "Pro", seats: 5, stories: Infinity, features: ["stories", "share", "notes", "design", "research"] },
};

// List prices, monthly, in US dollars. Per-report pricing is $150–$250.
export const PRICE = { soloMonthly: 500, proMonthly: 1500, extraSeatMonthly: 99, reportMin: 150, reportMax: 250 };

export const FEATURE_LABEL: Record<Feature, string> = {
  stories: "Phase I packages from your files",
  share: "Sharing with your team",
  notes: "Notes on the map",
  design: "Map design",
  research: "Outside research",
};

export function hasFeature(plan: Plan | null | undefined, f: Feature): boolean {
  return PLANS[plan ?? "free"].features.includes(f);
}

export function seatLimit(plan: Plan, extraSeats: number): number {
  return PLANS[plan].seats + (plan === "pro" ? extraSeats : 0);
}

export const INDUSTRIES = [
  "Environmental consulting",
  "Engineering consulting",
  "Phase I ESA / due diligence",
  "Remediation / Phase II",
  "Industrial hygiene",
  "Geotechnical",
  "Other",
] as const;
