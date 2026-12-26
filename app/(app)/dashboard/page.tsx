"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import IntakeForm, { type Intake } from "@/components/IntakeForm";
import ReportDialog from "@/components/ReportDialog";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import type { Consultation } from "@/lib/consultation";
import { INTAKE_KEY } from "@/lib/site";

export default function Dashboard() {
  const router = useRouter();
  const [intake, setIntake] = useState<Intake>({ notes: "", doctorId: null });
  const [starting, setStarting] = useState(false);
  const [history, setHistory] = useState<Consultation[] | null>(null);

  // Pick up what was typed on the home page before signing in.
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
        <h1 className="mb-4 text-3xl font-black tracking-tight">New intake form</h1>
        <IntakeForm
          value={intake}
          onChange={setIntake}
          onSubmit={start}
          busy={starting}
          submitLabel="Start the questions"
        />
      </section>

      <section>
        <h2 className="mb-4 text-2xl font-black text-primary">Your visit notes</h2>
        {history === null ? (
          <p className="text-muted-foreground">Loading…</p>
        ) : history.length === 0 ? (
          <p className="text-muted-foreground">
            No notes yet. Fill in the form above to write your first one.
          </p>
        ) : (
          <ul className="sheet">
            {history.map((item) => (
              <li
                key={item.sessionId}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b-[1.5px] px-4 py-3 last:border-b-0"
              >
                <p className="typed w-24 text-sm">{new Date(item.createdOn).toLocaleDateString()}</p>
                <div className="min-w-0 flex-1">
                  <p className="font-bold">{item.specialist}</p>
                  {item.notes && <p className="typed truncate text-sm">{item.notes}</p>}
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
