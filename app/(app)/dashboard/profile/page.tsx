"use client";

import { UserProfile } from "@clerk/nextjs";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";

export default function Profile() {
  async function deleteAll() {
    if (!window.confirm("Delete all your consultations and summaries permanently?")) return;
    try {
      await api("/api/sessions", "DELETE");
      toast.success("All consultations deleted.");
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <div className="flex flex-col items-center gap-8">
      <h1 className="text-3xl font-bold">Profile</h1>
      <UserProfile routing="hash" />
      <section className="w-full max-w-xl rounded-2xl border p-6">
        <h2 className="text-lg font-semibold">Your health data</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Delete your consultations here before deleting your account.
        </p>
        <Button variant="destructive" className="mt-4" onClick={deleteAll}>
          Delete all consultations
        </Button>
      </section>
    </div>
  );
}
