import type { Metadata } from "next";
import Link from "next/link";
import HomeIntake from "@/components/HomeIntake";
import Logo from "@/components/Logo";
import { NoteFields } from "@/components/Note";
import SiteFooter from "@/components/SiteFooter";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SESSIONS_PER_DAY, TURNS_PER_SESSION } from "@/lib/limits";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const example = {
  chiefComplaint: "",
  summary: "",
  symptoms: ["Knee pain on stairs", "Stiffness in the morning"],
  duration: "3 days",
  severity: "moderate" as const,
  medicationsMentioned: ["Ibuprofen"],
  recommendations: [],
};

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: SITE_NAME,
  url: SITE_URL,
  description: SITE_DESCRIPTION,
  applicationCategory: "HealthApplication",
  operatingSystem: "Any",
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

export default function Home() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between px-5 py-4">
        <Logo />
        <div className="flex items-center gap-4">
          <Link href="/dashboard" prefetch={false} className="font-semibold underline underline-offset-4">
            Your notes
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-5xl gap-x-12 gap-y-10 px-5 py-6 lg:grid-cols-[1fr_18rem]">
        <div className="min-w-0">
          <h1 className="text-4xl font-black leading-[1.05] tracking-tight md:text-5xl">
            Fill this in before you see your doctor.
          </h1>
          <p className="mb-6 mt-3 max-w-xl text-lg">
            An AI asks follow-up questions, by voice or text, and writes your answers up as a one
            page note.
          </p>
          <HomeIntake />
        </div>

        <aside className="space-y-8 lg:pt-2">
          <figure>
            <figcaption className="mb-2 font-bold">What you take with you (example)</figcaption>
            <div className="sheet text-sm">
              <NoteFields report={example} />
            </div>
          </figure>

          <div className="border-[1.5px] border-destructive p-4">
            <h2 className="font-bold text-destructive">Not for emergencies</h2>
            <p className="mt-1 text-sm">
              Chest pain, trouble breathing, heavy bleeding or thoughts of harming yourself: call
              your local emergency number now.
            </p>
          </div>

          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>It does not diagnose or prescribe, and it can be wrong.</li>
            <li>
              {SESSIONS_PER_DAY} consultations a day, {TURNS_PER_SESSION} answers each.
            </li>
            <li>It runs on free services, so it can sometimes be slow.</li>
          </ul>
        </aside>
      </main>
      <SiteFooter />
    </>
  );
}
