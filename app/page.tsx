import type { Metadata } from "next";
import Link from "next/link";
import { Check, FileText, Mic, ShieldCheck } from "lucide-react";
import EmergencyBar from "@/components/EmergencyBar";
import { NoteFields } from "@/components/Note";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import SpecialtyIcon from "@/components/SpecialtyIcon";
import SymptomChecker from "@/components/SymptomChecker";
import { Button } from "@/components/ui/button";
import { DOCTORS } from "@/lib/doctors";
import { SESSIONS_PER_DAY, TURNS_PER_SESSION } from "@/lib/limits";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const promises = ["Free to use", "Speak or type", "Delete your data any time"];

const steps = [
  [Mic, "Describe your symptoms", "Speak or type in your own words. The assistant asks one follow-up question at a time."],
  [FileText, "Get a visit summary", "Your symptoms, how long you have had them and what you have taken, on one page."],
  [ShieldCheck, "Take it to your doctor", "Print it or show it on your phone. A clinician makes the diagnosis."],
] as const;

const questions = [
  ["Is this a real doctor?", "No. It is an AI that asks questions and writes up your answers. It does not diagnose or prescribe, and it can be wrong."],
  ["What does it cost?", `Nothing. You can start ${SESSIONS_PER_DAY} consultations a day, with ${TURNS_PER_SESSION} answers in each.`],
  ["Why is it sometimes slow?", "Everything here runs on free services, so replies can take longer at busy times."],
  ["Who can see what I write?", "Your summaries are tied to your account. Messages are processed by free AI services that may log them, so leave out names and other identifying details."],
];

const example = {
  chiefComplaint: "",
  summary: "",
  symptoms: ["Knee pain on stairs", "Stiffness in the morning"],
  duration: "3 days",
  severity: "moderate" as const,
  medicationsMentioned: ["Ibuprofen"],
  recommendations: ["Rest the knee", "See a clinician if it does not improve"],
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
      <EmergencyBar />
      <SiteHeader />
      <main>
        <section className="bg-surface">
          <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-12 lg:grid-cols-2 lg:py-16">
            <div>
              <h1 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">
                Be ready for your doctor&rsquo;s appointment
              </h1>
              <p className="mt-4 max-w-lg text-xl text-muted-foreground">
                Talk through your symptoms with an AI health assistant and get a clear summary to
                take with you.
              </p>
              <ul className="mt-6 space-y-2 text-lg">
                {promises.map((promise) => (
                  <li key={promise} className="flex items-center gap-2">
                    <Check className="size-5 text-primary" aria-hidden="true" />
                    {promise}
                  </li>
                ))}
              </ul>
              <Button asChild variant="outline" size="lg" className="mt-8">
                <Link href="#how-it-works">How it works</Link>
              </Button>
            </div>
            <SymptomChecker />
          </div>
        </section>

        <section id="specialists" className="mx-auto max-w-6xl px-5 py-14">
          <h2 className="text-3xl font-bold">Specialists</h2>
          <p className="mt-1 text-lg text-muted-foreground">
            Each is an AI that asks the questions suited to its area.
          </p>
          <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {DOCTORS.map((doctor) => (
              <li key={doctor.id} className="rounded-lg border bg-card p-4">
                <SpecialtyIcon specialist={doctor.specialist} />
                <h3 className="mt-3 font-bold">{doctor.specialist}</h3>
                <p className="text-sm text-muted-foreground">{doctor.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="how-it-works" className="bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 lg:grid-cols-2">
            <div>
              <h2 className="text-3xl font-bold">How it works</h2>
              <ol className="mt-6 space-y-6">
                {steps.map(([Icon, title, text]) => (
                  <li key={title} className="flex gap-4">
                    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h3 className="text-lg font-bold">{title}</h3>
                      <p className="text-muted-foreground">{text}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <figure className="rounded-xl border bg-card p-5">
              <figcaption className="mb-3 flex items-baseline justify-between gap-3">
                <span className="text-xl font-bold">Visit summary</span>
                <span className="text-sm text-muted-foreground">Example</span>
              </figcaption>
              <NoteFields report={example} />
            </figure>
          </div>
        </section>

        <section id="questions" className="mx-auto max-w-3xl px-5 py-14">
          <h2 className="text-3xl font-bold">Common questions</h2>
          <div className="mt-6 divide-y border-y">
            {questions.map(([question, answer]) => (
              <details key={question} className="py-4">
                <summary className="cursor-pointer text-lg font-semibold">{question}</summary>
                <p className="mt-2 text-muted-foreground">{answer}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
