"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DOCTORS, suggestDoctors } from "@/lib/doctors";
import { MAX_NOTES_LENGTH } from "@/lib/limits";

export type Intake = { notes: string; doctorId: number | null };

/**
 * The intake sheet used on the home page and the dashboard. The specialist ticks
 * itself from what is typed, until the person ticks one.
 */
export default function IntakeForm({
  value,
  onChange,
  onSubmit,
  submitLabel,
  busy = false,
}: {
  value: Intake;
  onChange: (intake: Intake) => void;
  onSubmit: (notes: string, doctorId: number) => void;
  submitLabel: string;
  busy?: boolean;
}) {
  const [touched, setTouched] = useState(false);
  const suggested = value.notes.trim() ? suggestDoctors(value.notes, 2)[0] : undefined;
  const selected = (touched || value.doctorId ? value.doctorId : suggested?.id) ?? DOCTORS[0].id;

  return (
    <form
      className="sheet"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(value.notes, selected);
      }}
    >
      <div className="box">
        <label htmlFor="notes" className="box-label">
          1. Reason for your visit
        </label>
        <textarea
          id="notes"
          className="ruled typed"
          rows={3}
          value={value.notes}
          maxLength={MAX_NOTES_LENGTH}
          onChange={(event) => onChange({ ...value, notes: event.target.value })}
          placeholder="My knee hurts when I climb stairs"
        />
      </div>

      <fieldset className="box">
        <legend className="box-label">2. Who should ask the questions?</legend>
        <div className="grid gap-x-6 sm:grid-cols-2">
          {DOCTORS.map((doctor) => (
            <label key={doctor.id} className="flex cursor-pointer items-start gap-3 py-2">
              <input
                type="radio"
                name="specialist"
                className="tick"
                checked={selected === doctor.id}
                onChange={() => {
                  setTouched(true);
                  onChange({ ...value, doctorId: doctor.id });
                }}
              />
              <span>
                <span className="font-semibold">{doctor.specialist}</span>
                {suggested?.id === doctor.id && <span className="typed ml-2 text-sm">suggested</span>}
                <span className="block text-sm text-muted-foreground">{doctor.description}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 p-4">
        <Button type="submit" size="lg" disabled={busy}>
          {busy ? "Opening…" : submitLabel}
        </Button>
        <p className="text-sm text-muted-foreground">Free. You sign in so your notes stay yours.</p>
      </div>
    </form>
  );
}
