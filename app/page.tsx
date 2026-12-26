import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Logo from "@/components/Logo";
import { NoteFields } from "@/components/Note";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { DOCTORS } from "@/lib/doctors";
import { SESSIONS_PER_DAY, TURNS_PER_SESSION } from "@/lib/limits";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const steps = [
  ["Say what is wrong", "Talk or type, in your own words. The specialist asks one question at a time."],
  ["Answer a few questions", "When it started, how bad it is, what you have already taken."],
  ["Take the note with you", "Print the summary or keep it open at your appointment. Delete it whenever you like."],
];

const limits = [
  "It does not diagnose you or prescribe anything.",
  "It can be wrong. A clinician decides, not this site.",
  "It is not for emergencies. Call your local emergency number.",
];

const example = {
  chiefComplaint: "",
  summary: "",
  symptoms: ["Knee pain on stairs", "Stiffness in the morning"],
  duration: "3 days, since a long hike",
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
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
        <Logo />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button asChild variant="outline">
            <Link href="/dashboard" prefetch={false}>
              Open app
            </Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5">
        <section className="grid items-center gap-12 py-12 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div>
            <h1 className="text-5xl font-extrabold leading-[0.98] tracking-tight md:text-7xl">
              Say what is wrong. Walk in with notes.
            </h1>
            <p className="mt-6 max-w-md text-lg text-muted-foreground">
              MediAssist is a free AI that asks about your symptoms and writes them up for your
              doctor. It is not a doctor itself.
            </p>
            <Button asChild size="lg" className="mt-8">
              <Link href="/dashboard" prefetch={false}>
                Start a consultation
              </Link>
            </Button>
            <p className="mt-4 font-mono text-xs text-muted-foreground">
              {SESSIONS_PER_DAY} a day · {TURNS_PER_SESSION} messages each
              <br />
              Runs on free services, so it can sometimes be slow.
            </p>
          </div>

          <figure aria-label="Example of a conversation becoming a visit note">
            <p className="ml-auto max-w-sm rounded-2xl rounded-br-sm bg-primary p-4 text-primary-foreground">
              My <mark className="mark text-foreground">knee hurts on stairs</mark> and it is{" "}
              <mark className="mark text-foreground">stiff in the morning</mark>. Started{" "}
              <mark className="mark text-foreground">three days ago</mark>.
            </p>
            <div className="mt-4 -rotate-1 rounded-xl border bg-card p-5 shadow-xl">
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <p className="font-display text-xl font-bold">Visit note</p>
                <p className="font-mono text-xs text-muted-foreground">Example</p>
              </div>
              <NoteFields report={example} />
            </div>
          </figure>
        </section>

        <section className="border-t py-16">
          <h2 className="text-3xl font-bold">How it goes</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {steps.map(([title, text], index) => (
              <li key={title}>
                <span className="font-mono text-sm text-primary">Step {index + 1}</span>
                <h3 className="mt-2 text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="border-t py-16">
          <h2 className="text-3xl font-bold">Ten specialists to choose from</h2>
          <ul className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
            {DOCTORS.map((doctor) => (
              <li key={doctor.id} className="flex items-center gap-4">
                <Image
                  src={doctor.image}
                  alt=""
                  width={56}
                  height={56}
                  className="size-14 shrink-0 rounded-full object-cover"
                />
                <div>
                  <h3 className="font-semibold">AI {doctor.specialist}</h3>
                  <p className="text-sm text-muted-foreground">{doctor.description}</p>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="mb-16 rounded-2xl bg-secondary p-8 md:p-10">
          <h2 className="text-3xl font-bold">What it will not do</h2>
          <ul className="mt-5 space-y-2 text-lg">
            {limits.map((limit) => (
              <li key={limit}>{limit}</li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
