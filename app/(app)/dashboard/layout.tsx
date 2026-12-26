import { UserButton } from "@clerk/nextjs";
import Link from "next/link";
import Logo from "@/components/Logo";
import SiteFooter from "@/components/SiteFooter";
import { ThemeToggle } from "@/components/ui/theme-toggle";

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between gap-3 border-b-[1.5px] px-4 py-4 md:px-10">
        <Link href="/dashboard" aria-label="Dashboard">
          <Logo />
        </Link>
        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/dashboard/profile" className="underline underline-offset-4">
            Profile
          </Link>
          <ThemeToggle />
          <UserButton />
        </nav>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 md:px-10">{children}</main>
      <SiteFooter />
    </div>
  );
}
