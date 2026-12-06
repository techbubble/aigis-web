import type { Metadata } from "next";
import { About } from "@/components/about/About";
import { clientSession, getSession } from "@/lib/tenancy";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Telligis",
  description: "Problem, solution, market and technology: how Telligis turns documents into geographic intelligence.",
};

export default async function AboutPage() {
  const user = clientSession(await getSession());
  return <About user={user} />;
}
