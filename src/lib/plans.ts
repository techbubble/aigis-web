// What each plan includes. Prices are shown on /pricing; there is no billing
// yet, so a plan is set on the organization by the Telligis admin (/admin).

export type Plan = "free" | "solo" | "pro";
export const PLAN_IDS: Plan[] = ["free", "solo", "pro"];
export const toPlan = (v: unknown): Plan => (PLAN_IDS.includes(v as Plan) ? (v as Plan) : "free");

export type Feature =
  | "stories" // stories built from your own files
  | "share" // links to your own stories, organization documents, the organization story
  | "notes" // Post-it notes on maps, private or shared with the team
  | "design" // map themes, markers and default views in Studio
  | "research"; // live, cited outside research in briefings and answers

// Free reads the public loss reports. Solo is one person with up to three
// private stories. Pro is a team.
export const PLANS: Record<Plan, { name: string; seats: number; stories: number; features: Feature[] }> = {
  free: { name: "Free", seats: 1, stories: 0, features: [] },
  solo: { name: "Solo", seats: 1, stories: 3, features: ["stories"] },
  pro: { name: "Pro", seats: 5, stories: Infinity, features: ["stories", "share", "notes", "design", "research"] },
};

// Proposed list prices, monthly, in US dollars.
export const PRICE = { soloMonthly: 49, proMonthly: 499, extraSeatMonthly: 99 };

export const FEATURE_LABEL: Record<Feature, string> = {
  stories: "Your own stories",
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
  "Carrier",
  "Managing general agent (MGA)",
  "Wholesale broker",
  "Retail broker or agency",
  "Reinsurer or reinsurance broker",
  "Claims and adjusting",
  "Risk management (corporate)",
  "Catastrophe modeling and analytics",
  "Insurance-linked securities",
  "Lending / debt",
  "Government / regulator",
  "Other",
] as const;
