import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FileText, Mic, ShieldAlert, Stethoscope } from "lucide-react";
import Logo from "@/components/Logo";
import SiteFooter from "@/components/SiteFooter";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { DOCTORS } from "@/lib/doctors";
import { SESSIONS_PER_DAY, TURNS_PER_SESSION } from "@/lib/limits";
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from "@/lib/site";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const features = [
  {
    icon: Mic,
    title: "Talk or type",
    text: "Speak and hear the reply read back to you, or type instead.",
  },
  {
    icon: Stethoscope,
    title: "Ten specialist styles",
    text: "Describe the problem and get a suggested specialist, from skin and teeth to sleep and stress.",
  },
  {
    icon: FileText,
    title: "A summary for your doctor",
    text: "Each conversation ends with symptoms, duration and next steps you can print or delete.",
  },
  {
    icon: ShieldAlert,
    title: "Careful by design",
    text: "No prescriptions or diagnoses, and urgent warning signs are answered with advice to get emergency help.",
  },
];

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
      <header className="flex items-center justify-between border-b px-6 py-4">
        <Logo />
        <div className="flex items-center gap-3">
          <ThemeToggle />
          <Button asChild>
            <Link href="/dashboard" prefetch={false}>Open app</Link>
          </Button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6">
        <section className="py-20 text-center">
          <h1 className="text-4xl font-bold tracking-tight md:text-6xl">
            Talk through your symptoms with an AI health assistant
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            MediAssist asks the questions, gives general guidance and writes up the conversation, so
            you arrive at your appointment prepared. It is free, and it is not a doctor.
          </p>
          <Button asChild size="lg" className="mt-8">
            <Link href="/dashboard" prefetch={false}>Start a free consultation</Link>
          </Button>
          <p className="mt-3 text-sm text-muted-foreground">
            {SESSIONS_PER_DAY} consultations a day, {TURNS_PER_SESSION} messages each.
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Everything runs on free services, so replies and summaries can sometimes be slow.
          </p>
        </section>

        <section aria-label="What it does" className="grid gap-4 pb-16 sm:grid-cols-2">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border bg-card p-6">
              <Icon className="size-6 text-primary" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-semibold">{title}</h2>
              <p className="mt-1 text-muted-foreground">{text}</p>
            </div>
          ))}
        </section>

        <section className="pb-20">
          <h2 className="text-2xl font-bold">Specialists</h2>
          <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-5">
            {DOCTORS.map((doctor) => (
              <li key={doctor.id} className="rounded-2xl border bg-card p-4 text-center">
                <Image
                  src={doctor.image}
                  alt=""
                  width={96}
                  height={96}
                  className="mx-auto size-24 rounded-full object-cover"
                />
                <h3 className="mt-3 font-semibold">{doctor.specialist}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{doctor.description}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
