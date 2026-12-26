"use client";

import { useState } from "react";
import SpecialtyIcon from "@/components/SpecialtyIcon";
import { Button } from "@/components/ui/button";
import { DOCTORS, suggestDoctors } from "@/lib/doctors";
import { MAX_NOTES_LENGTH } from "@/lib/limits";

export type Intake = { notes: string; doctorId: number | null };

/** The specialist is picked from what is typed, until the person picks one. */
export default function IntakeForm({
  value,
  onChange,
  onSubmit,
  busy,
}: {
  value: Intake;
  onChange: (intake: Intake) => void;
  onSubmit: (notes: string, doctorId: number) => void;
  busy: boolean;
}) {
  const [touched, setTouched] = useState(false);
  const suggested = value.notes.trim() ? suggestDoctors(value.notes, 2)[0] : undefined;
  const selected = (touched || value.doctorId ? value.doctorId : suggested?.id) ?? DOCTORS[0].id;

  return (
    <form
      className="rounded-xl border bg-card p-5"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value.notes, selected);
      }}
    >
      <label htmlFor="notes" className="block font-semibold">
        What is bothering you? <span className="font-normal text-muted-foreground">(optional)</span>
      </label>
      <textarea
        id="notes"
        rows={3}
        value={value.notes}
        maxLength={MAX_NOTES_LENGTH}
        onChange={(event) => onChange({ ...value, notes: event.target.value })}
        placeholder="For example: a headache and fever since yesterday"
        className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2"
      />

      <fieldset className="mt-4">
        <legend className="font-semibold">Choose a specialist</legend>
        <div className="mt-2 grid grid-cols-2 gap-3 md:grid-cols-5">
          {DOCTORS.map((doctor) => (
            <label
              key={doctor.id}
              className="flex cursor-pointer flex-col items-center gap-2 rounded-xl border px-2 py-4 text-center hover:border-primary has-checked:border-primary has-checked:bg-secondary/40 has-checked:ring-1 has-checked:ring-primary has-focus-visible:outline-2 has-focus-visible:outline-ring"
            >
              <input
                type="radio"
                name="specialist"
                className="sr-only"
                checked={selected === doctor.id}
                onChange={() => {
                  setTouched(true);
                  onChange({ ...value, doctorId: doctor.id });
                }}
              />
              <SpecialtyIcon specialist={doctor.specialist} />
              <span className="leading-snug">
                <span className="block font-bold">{doctor.specialist}</span>
                <span className="text-sm text-muted-foreground">
                  {suggested?.id === doctor.id ? "Suggested for you" : doctor.description}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <Button type="submit" size="lg" className="mt-5" disabled={busy}>
        {busy ? "Opening…" : "Start consultation"}
      </Button>
    </form>
  );
}
