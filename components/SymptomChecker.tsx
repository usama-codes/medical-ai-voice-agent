"use client";

import { useState } from "react";
import SpecialtyIcon from "@/components/SpecialtyIcon";
import { Button } from "@/components/ui/button";
import { AREAS } from "@/lib/areas";
import { getDoctor } from "@/lib/doctors";
import { MAX_NOTES_LENGTH } from "@/lib/limits";
import { INTAKE_KEY } from "@/lib/site";

function Body() {
  return (
    <svg
      viewBox="0 0 200 400"
      aria-hidden="true"
      className="h-full w-full fill-primary/10 stroke-primary/50 [stroke-linejoin:round] [stroke-width:1.5]"
    >
      <ellipse cx="100" cy="36" rx="23" ry="29" />
      <path d="M90 62C90 74 86 78 74 82C60 86 52 94 50 108L44 150L34 196C31 205 30 216 36 218C42 219 45 212 46 204L61 158L69 122L73 158C73 172 68 188 68 204L73 290L76 368C75 377 66 383 70 388H88C93 385 91 376 91 368L95 290L98 222Q100 216 102 222L105 290L109 368C109 376 107 385 112 388H130C134 383 125 377 124 368L127 290L132 204C132 188 127 172 127 158L131 122L139 158L154 204C155 212 158 219 164 218C170 216 169 205 166 196L156 150L150 108C148 94 140 86 126 82C114 78 110 74 110 62Q100 69 90 62Z" />
    </svg>
  );
}

/** Point at where it hurts, add a line, and the right specialist takes it from there. */
export default function SymptomChecker() {
  const [areaId, setAreaId] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const area = AREAS.find((item) => item.id === areaId);
  const doctor = getDoctor(area?.doctorId ?? 1)!;

  return (
    <form
      id="symptom-checker"
      className="rounded-xl border bg-card p-5 shadow-[0_12px_40px_-20px_rgb(16_36_62/0.35)]"
      onSubmit={(event) => {
        event.preventDefault();
        // Kept in this tab so it survives signing in. It never goes in a URL.
        sessionStorage.setItem(INTAKE_KEY, JSON.stringify({ notes, doctorId: doctor.id }));
        window.location.assign("/dashboard");
      }}
    >
      <h2 className="text-2xl font-bold">Where does it bother you?</h2>
      <p className="text-muted-foreground">Tap the body or choose from the list.</p>

      <div className="mt-4 grid grid-cols-[minmax(0,9rem)_1fr] items-start gap-4 sm:grid-cols-[11rem_1fr]">
        <div className="relative aspect-[1/2]">
          <Body />
          {AREAS.filter((item) => item.spot).map((item) => (
            <button
              key={item.id}
              type="button"
              tabIndex={-1}
              aria-hidden="true"
              title={item.label}
              onClick={() => setAreaId(item.id)}
              style={{ left: `${item.spot![0]}%`, top: `${item.spot![1]}%` }}
              className="group absolute flex size-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center"
            >
              <span
                className={`size-3 rounded-full border-2 border-primary transition-transform group-hover:scale-125 ${
                  areaId === item.id ? "scale-150 bg-primary ring-4 ring-primary/25" : "bg-card"
                }`}
              />
            </button>
          ))}
        </div>

        <div role="group" aria-label="Area" className="flex flex-wrap gap-1.5">
          {AREAS.map((item) => (
            <button
              key={item.id}
              type="button"
              aria-pressed={areaId === item.id}
              onClick={() => setAreaId(item.id)}
              className="cursor-pointer rounded-full border border-input px-3 py-1 text-sm font-semibold transition-colors hover:border-primary aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
            >
              {item.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex items-center gap-3 rounded-lg bg-surface p-3" aria-live="polite">
        <SpecialtyIcon specialist={doctor.specialist} />
        <p className="leading-tight">
          <span className="block font-bold">AI {doctor.specialist}</span>
          <span className="text-sm text-muted-foreground">{doctor.description}</span>
        </p>
      </div>

      <label htmlFor="notes" className="mt-4 block font-semibold">
        Describe it in a line <span className="font-normal text-muted-foreground">(optional)</span>
      </label>
      <textarea
        id="notes"
        rows={2}
        value={notes}
        maxLength={MAX_NOTES_LENGTH}
        onChange={(event) => setNotes(event.target.value)}
        placeholder={area?.example ?? "For example: a headache since yesterday"}
        className="mt-1 w-full rounded-md border border-input bg-background px-3 py-2"
      />
      <Button type="submit" size="lg" className="mt-3 w-full">
        Start consultation
      </Button>
    </form>
  );
}
