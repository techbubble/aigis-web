import type { Metadata } from "next";
import { Explorer } from "@/components/Explorer";
import { demoBrief, demoDataset } from "@/lib/demo/package";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Live Phase I ESA demo · Telligis",
  description: "Read-only sample Phase I ESA package with ASTM search radii, cited REC briefing, and click-to-source PDF pages.",
};

export default function DemoPage() {
  const dataset = demoDataset();
  return (
    <Explorer
      dataset={dataset}
      defaultTheme="arctic"
      mode="view"
      editable={false}
      user={null}
      library={[]}
      demoBrief={demoBrief()}
    />
  );
}
