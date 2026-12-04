import type { Metadata } from "next";
import { About } from "@/components/about/About";
import { currentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Telligis",
  description: "Problem, solution, market and technology: how Telligis turns documents into geographic intelligence.",
};

export default async function AboutPage() {
  const user = await currentUser();
  return <About user={user && { email: user.email, name: user.name }} />;
}
