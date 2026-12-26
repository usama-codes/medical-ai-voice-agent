import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="border-t px-6 py-8 text-center text-sm text-muted-foreground">
      <p className="mx-auto max-w-2xl">
        MediAssist is an educational project, not a medical device or a doctor. It does not diagnose
        or treat anything. In an emergency, call your local emergency number.
      </p>
      <p className="mt-3 flex justify-center gap-6">
        <Link href="/privacy" className="underline underline-offset-4">
          Privacy
        </Link>
        <a
          href="https://github.com/usama-codes/medical-ai-voice-agent"
          className="underline underline-offset-4"
        >
          Source code
        </a>
      </p>
    </footer>
  );
}
