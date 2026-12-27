import Link from "next/link";
import Logo from "@/components/Logo";

const columns = [
  {
    title: "MediAssist",
    links: [
      ["/#specialists", "Specialists"],
      ["/#how-it-works", "How it works"],
      ["/#questions", "Common questions"],
    ],
  },
  {
    title: "Your account",
    links: [
      ["/dashboard", "Your visit summaries"],
      ["/privacy", "Privacy"],
      ["https://github.com/usama-codes/medical-ai-voice-agent", "Source code"],
    ],
  },
  {
    title: "Feedback",
    links: [
      [
        "https://github.com/usama-codes/medical-ai-voice-agent/issues/new?template=bug_report.yml",
        "Report a problem",
      ],
      [
        "https://github.com/usama-codes/medical-ai-voice-agent/issues/new?template=suggestion.yml",
        "Suggest an idea",
      ],
    ],
  },
];

export default function SiteFooter() {
  return (
    <footer className="border-t bg-surface">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-3 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="sm:col-span-3 md:col-span-1">
          <Logo />
          <p className="mt-3 max-w-md text-sm text-muted-foreground">
            MediAssist is an educational project, not a medical device or a doctor. It does not
            diagnose or treat anything. In an emergency, call your local emergency number.
          </p>
        </div>
        {columns.map((column) => (
          <nav key={column.title} aria-label={column.title}>
            <p className="font-bold">{column.title}</p>
            <ul className="mt-2 space-y-1.5 text-sm">
              {column.links.map(([href, label]) => (
                <li key={href}>
                  <Link href={href} prefetch={false} className="text-muted-foreground hover:text-primary">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
