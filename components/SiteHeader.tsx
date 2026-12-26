import Link from "next/link";
import Logo from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";

const links = [
  ["/#specialists", "Specialists"],
  ["/#how-it-works", "How it works"],
  ["/#questions", "Questions"],
  ["/privacy", "Privacy"],
];

export default function SiteHeader() {
  return (
    <header className="border-b bg-background">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href="/">
          <Logo />
        </Link>
        <nav aria-label="Main" className="hidden gap-7 font-semibold md:flex">
          {links.map(([href, label]) => (
            <Link key={href} href={href} className="hover:text-primary">
              {label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Button asChild>
            <Link href="/dashboard" prefetch={false}>
              Sign in
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
