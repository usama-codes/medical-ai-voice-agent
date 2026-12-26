import type { Metadata } from "next";
import Link from "next/link";
import Logo from "@/components/Logo";
import SiteFooter from "@/components/SiteFooter";

export const metadata: Metadata = {
  title: "Privacy",
  description: "What MediAssist stores, who processes it and how to delete it.",
  alternates: { canonical: "/privacy" },
};

const sections = [
  [
    "What is stored",
    "Your name and email from sign-in, the note you write before a consultation, the text of the conversation and its summary. Voice recordings are sent for transcription and are not stored by MediAssist.",
  ],
  [
    "Who processes it",
    "Clerk handles sign-in, Neon hosts the database and Vercel hosts the site. Your messages are sent to AI models through Groq or OpenRouter. Free services may log what they receive or use it for training, so do not include your name, address or anything else that identifies you.",
  ],
  [
    "Voice",
    "When you use the microphone, the recording is sent to Groq to be turned into text. Replies are read aloud by your browser. Type instead if you would rather not send audio.",
  ],
  [
    "Deleting your data",
    "Delete a single consultation from your dashboard, or all of them from your profile. Your account can be deleted from the same page.",
  ],
];

export default function Privacy() {
  return (
    <>
      <header className="border-b px-6 py-4">
        <Link href="/">
          <Logo />
        </Link>
      </header>
      <main className="mx-auto max-w-2xl px-6 py-12">
        <h1 className="text-3xl font-bold">Privacy</h1>
        {sections.map(([heading, body]) => (
          <section key={heading} className="mt-8">
            <h2 className="text-xl font-semibold">{heading}</h2>
            <p className="mt-2 text-muted-foreground">{body}</p>
          </section>
        ))}
      </main>
      <SiteFooter />
    </>
  );
}
