import type { Metadata } from "next";
import Link from "next/link";
import { FileText, Mic, ShieldCheck } from "lucide-react";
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
        <section className="border-b bg-surface">
          <div className="mx-auto max-w-6xl px-5 py-10">
            <div className="mx-auto mb-8 max-w-2xl text-center">
              <h1 className="text-4xl font-semibold tracking-tight md:text-[2.75rem] md:leading-tight">
                Be ready for your doctor&rsquo;s appointment
              </h1>
              <p className="mt-3 text-lg text-muted-foreground">
                Talk or type through your symptoms with an AI health assistant and get a clear
                summary to take with you.
              </p>
            </div>
            <SymptomChecker />
          </div>
        </section>

        <section id="how-it-works" className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-semibold">How it works</h2>
          <ol className="mt-8 grid gap-5 md:grid-cols-3">
            {steps.map(([Icon, title, text], index) => (
              <li key={title} className="rounded-2xl border bg-card p-6">
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                    <Icon className="size-6" aria-hidden="true" />
                  </span>
                  <span aria-hidden="true" className="font-display text-5xl text-primary/25">
                    {index + 1}
                  </span>
                </div>
                <h3 className="mt-5 text-xl font-semibold">{title}</h3>
                <p className="mt-2 text-muted-foreground">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="bg-surface">
          <div className="mx-auto grid max-w-6xl items-start gap-10 px-5 py-16 lg:grid-cols-[1fr_2fr]">
            <div>
              <h2 className="text-3xl font-semibold">What your doctor sees</h2>
              <p className="mt-3 text-muted-foreground">
                A short summary in plain language. It records what you said and does not diagnose.
              </p>
            </div>
            <figure className="overflow-hidden rounded-2xl border bg-card">
              <figcaption className="flex items-baseline justify-between gap-3 bg-deep px-6 py-4 text-white">
                <span className="font-display text-xl font-semibold">Visit summary</span>
                <span className="text-sm text-white/75">Example</span>
              </figcaption>
              <div className="px-6 py-2 [&>dl]:border-y-0">
                <NoteFields report={example} />
              </div>
            </figure>
          </div>
        </section>

        <section id="specialists" className="mx-auto max-w-6xl px-5 py-16">
          <h2 className="text-3xl font-semibold">Specialists</h2>
          <p className="mt-2 text-muted-foreground">
            Each is an AI that asks the questions suited to its area.
          </p>
          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-5">
            {DOCTORS.map((doctor) => (
              <li
                key={doctor.id}
                className="flex flex-col items-center rounded-2xl border bg-card px-3 py-6 text-center"
              >
                <SpecialtyIcon specialist={doctor.specialist} />
                <h3 className="mt-3 font-semibold leading-snug">{doctor.specialist}</h3>
                <p className="mt-1 text-sm leading-snug text-muted-foreground">{doctor.description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section id="questions" className="border-t">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 py-16 lg:grid-cols-[1fr_2fr]">
            <h2 className="text-3xl font-semibold">Common questions</h2>
            <div className="divide-y border-y">
              {questions.map(([question, answer]) => (
                <details key={question} className="py-4">
                  <summary className="cursor-pointer font-semibold">{question}</summary>
                  <p className="mt-2 text-muted-foreground">{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-deep text-white">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-10">
            <h2 className="text-2xl font-semibold">Have an appointment coming up?</h2>
            <Button asChild size="lg" className="border-white bg-white text-[#0b3a3e] hover:bg-white/90">
              <Link href="#symptom-checker">Start with the body map</Link>
            </Button>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
