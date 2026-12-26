"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ReportDialog from "@/components/ReportDialog";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api";
import type { Consultation } from "@/lib/consultation";
import { DOCTORS, suggestDoctors } from "@/lib/doctors";
import { MAX_NOTES_LENGTH } from "@/lib/limits";

export default function Dashboard() {
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [starting, setStarting] = useState<number | null>(null);
  const [history, setHistory] = useState<Consultation[] | null>(null);
  const suggested = notes.trim() ? suggestDoctors(notes) : [];
  const doctors = suggested.length
    ? [...suggested, ...DOCTORS.filter((doctor) => !suggested.includes(doctor))]
    : DOCTORS;

  useEffect(() => {
    api<Consultation[]>("/api/sessions")
      .then(setHistory)
      .catch((error) => {
        setHistory([]);
        toast.error(error.message);
      });
  }, []);

  async function start(doctorId: number) {
    setStarting(doctorId);
    try {
      const { sessionId } = await api<{ sessionId: string }>("/api/sessions", "POST", {
        doctorId,
        notes,
      });
      router.push(`/dashboard/consult/${sessionId}`);
    } catch (error) {
      toast.error((error as Error).message);
      setStarting(null);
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
        <h1 className="text-3xl font-bold">Start a consultation</h1>
        <label htmlFor="notes" className="mt-4 block text-sm font-medium">
          What is bothering you? (optional, used to suggest a specialist)
        </label>
        <Textarea
          id="notes"
          value={notes}
          maxLength={MAX_NOTES_LENGTH}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="For example: a headache and fever since yesterday"
          className="mt-2"
        />
        <ul className="mt-6 grid gap-3 sm:grid-cols-2">
          {doctors.map((doctor) => (
            <li key={doctor.id}>
              <button
                type="button"
                onClick={() => start(doctor.id)}
                disabled={starting !== null}
                className="flex w-full cursor-pointer items-center gap-4 rounded-2xl border bg-card p-4 text-left hover:border-primary disabled:cursor-wait"
              >
                <Image
                  src={doctor.image}
                  alt=""
                  width={64}
                  height={64}
                  className="size-16 shrink-0 rounded-full object-cover"
                />
                <span className="flex-1">
                  <span className="flex flex-wrap items-center gap-2 font-semibold">
                    {doctor.specialist}
                    {suggested.includes(doctor) && (
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs text-primary">
                        Suggested
                      </span>
                    )}
                  </span>
                  <span className="text-sm text-muted-foreground">{doctor.description}</span>
                </span>
                {starting === doctor.id && <Loader2 className="size-5 animate-spin" />}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section>
        <h2 className="text-2xl font-bold">Your consultations</h2>
        {history === null ? (
          <p className="mt-4 text-muted-foreground">Loading…</p>
        ) : history.length === 0 ? (
          <p className="mt-4 text-muted-foreground">Nothing yet.</p>
        ) : (
          <ul className="mt-4 divide-y rounded-2xl border bg-card">
            {history.map((item) => (
              <li key={item.sessionId} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{item.specialist}</p>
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
