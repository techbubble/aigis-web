// The investor folder's sections, in order, with the accent each uses for
// its kicker, tile and tab. Colors match the site palette.
export const INVESTOR_SECTIONS = [
  { href: "/investor/vision", title: "Vision", color: "#1769ff" },
  { href: "/investor/deck", title: "Deck", color: "#8b3dff" },
  { href: "/investor/safe", title: "SAFE", color: "#10b981" },
  { href: "/investor/payment", title: "Payment", color: "#ff8a00" },
] as const;

export const sectionColor = (title: (typeof INVESTOR_SECTIONS)[number]["title"]) => INVESTOR_SECTIONS.find((s) => s.title === title)!.color;
