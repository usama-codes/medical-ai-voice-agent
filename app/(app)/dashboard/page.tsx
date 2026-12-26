"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import IntakeForm, { type Intake } from "@/components/IntakeForm";
import ReportDialog from "@/components/ReportDialog";
import SpecialtyIcon from "@/components/SpecialtyIcon";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Consultation } from "@/lib/consultation";
import { INTAKE_KEY } from "@/lib/site";

export default function Dashboard() {
  const router = useRouter();
  const [intake, setIntake] = useState<Intake>({ notes: "", doctorId: null });
  const [starting, setStarting] = useState(false);
  const [history, setHistory] = useState<Consultation[] | null>(null);

  // Pick up what was chosen on the home page before signing in.
  useEffect(() => {
    const saved = sessionStorage.getItem(INTAKE_KEY);
    if (saved) setIntake(JSON.parse(saved));
  }, []);

  useEffect(() => {
    api<Consultation[]>("/api/sessions")
      .then(setHistory)
      .catch((error) => {
        setHistory([]);
        toast.error(error.message);
      });
  }, []);

  async function start(notes: string, doctorId: number) {
    setStarting(true);
    try {
      const { sessionId } = await api<{ sessionId: string }>("/api/sessions", "POST", {
        doctorId,
        notes,
      });
      sessionStorage.removeItem(INTAKE_KEY);
      router.push(`/dashboard/consult/${sessionId}`);
    } catch (error) {
      toast.error((error as Error).message);
      setStarting(false);
    }
  }

  async function remove(sessionId: string) {
    if (!window.confirm("Delete this consultation permanently?")) return;
    try {
      await api(`/api/sessions/${sessionId}`, "DELETE");
      setHistory((items) => items?.filter((item) => item.sessionId !== sessionId) ?? null);
    } catch (error) {
      toast.error((error as Error).message);
    }
  }

  return (
    <div className="space-y-12">
      <section>
        <h1 className="mb-4 text-3xl font-bold">New consultation</h1>
        <IntakeForm
          value={intake}
          onChange={setIntake}
          onSubmit={start}
          busy={starting}
        />
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-bold">Your visit summaries</h2>
        {history === null ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : history.length === 0 ? (
          <p className="text-muted-foreground">
            No summaries yet. Start a consultation above to get your first one.
          </p>
        ) : (
          <ul className="divide-y rounded-xl border bg-card">
            {history.map((item) => (
              <li
                key={item.sessionId}
                className="flex flex-wrap items-center gap-3 p-4"
              >
                <SpecialtyIcon specialist={item.specialist} />
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{item.specialist}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {new Date(item.createdOn).toLocaleDateString()}
                    {item.notes && ` · ${item.notes}`}
                  </p>
                </div>
                {item.report ? (
                  <ReportDialog consultation={item} />
                ) : (
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/dashboard/consult/${item.sessionId}`}>Continue</Link>
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Delete consultation"
                  onClick={() => remove(item.sessionId)}
                >
                  <Trash2 />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
