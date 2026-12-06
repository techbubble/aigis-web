// What each plan includes. Prices are shown on /pricing; there is no billing
// yet, so a plan is set on the organization by the Telligis admin (/admin).

export type Plan = "free" | "pro";

export type Feature =
  | "notes" // Post-it notes on maps, private or shared with the team
  | "design" // map themes, markers and default views in Studio
  | "research" // live, cited outside research in briefings and answers
  | "unlimitedStories";

export const PLANS: Record<Plan, { name: string; seats: number; stories: number; features: Feature[] }> = {
  free: { name: "Free", seats: 3, stories: 3, features: [] },
  pro: { name: "Pro", seats: 5, stories: Infinity, features: ["notes", "design", "research", "unlimitedStories"] },
};

// Proposed list prices, monthly, in US dollars.
export const PRICE = { proMonthly: 499, extraSeatMonthly: 99 };

export const FEATURE_LABEL: Record<Feature, string> = {
  notes: "Notes on the map",
  design: "Map design",
  research: "Outside research",
  unlimitedStories: "Unlimited stories",
};

export function hasFeature(plan: Plan | null | undefined, f: Feature): boolean {
  return PLANS[plan ?? "free"].features.includes(f);
}

export function seatLimit(plan: Plan, extraSeats: number): number {
  return PLANS[plan].seats + (plan === "pro" ? extraSeats : 0);
}

export const INDUSTRIES = [
  "Commercial brokerage",
  "Investment management / private equity",
  "REIT",
  "Lending / debt",
  "Development",
  "Asset and property management",
  "Appraisal and valuation",
  "Corporate real estate",
  "Insurance",
  "Research and data",
  "Government / economic development",
  "Other",
] as const;
