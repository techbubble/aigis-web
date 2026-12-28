import type { Metadata } from "next";
import { Explorer } from "@/components/Explorer";
import { demoBrief, demoDataset } from "@/lib/demo/package";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Live demo · Telligis",
  description: "Walk through a sample Chicago property. See spills, tanks, and past dry cleaning on a timeline map, then click any finding to open the source page.",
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
