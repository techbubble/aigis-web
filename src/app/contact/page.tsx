import type { Metadata } from "next";
import { SiteHeader } from "@/components/SiteHeader";
import { clientSession, getSession } from "@/lib/tenancy";
import { ContactForm } from "./ContactForm";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Contact · Telligis", description: "Contact Telligis about firm plans, Enterprise terms, per-report pricing, or support for environmental consulting firms." };

export default async function ContactPage({ searchParams }: { searchParams: Promise<{ topic?: string }> }) {
  const s = await getSession();
  const { topic } = await searchParams;
  return (
    <main className="flex-1 overflow-x-hidden">
      <div className="relative">
        <div className="absolute inset-0 grid-bg" />
        <SiteHeader user={clientSession(s)} />
        <section className="relative z-10 mx-auto max-w-2xl px-6 pb-6 pt-8 md:pt-14">
          <h1 className="text-4xl font-semibold tracking-tight md:text-6xl">Contact</h1>
          <p className="mt-5 text-lg leading-relaxed text-mist md:text-xl">Firm plans, Enterprise terms, per-report pricing and support. Replies come by email.</p>
        </section>
      </div>
      <section className="mx-auto max-w-2xl px-6 pb-24 pt-4">
        <ContactForm email={s?.user.email ?? ""} company={s?.org?.name ?? ""} topic={topic ?? ""} />
      </section>
    </main>
  );
}
