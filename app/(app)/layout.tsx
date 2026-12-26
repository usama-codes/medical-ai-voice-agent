import { ClerkProvider } from "@clerk/nextjs";
import type { Metadata } from "next";

export const metadata: Metadata = { robots: { index: false } };

export default function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <ClerkProvider
      appearance={{
        variables: { colorPrimary: "#0b5d4a", fontFamily: "inherit", borderRadius: "0.125rem" },
        // The app is free. Hide the plan screen Clerk adds when billing is on.
        elements: { navbarButton__billing: { display: "none" } },
      }}
    >
      {children}
    </ClerkProvider>
  );
}
