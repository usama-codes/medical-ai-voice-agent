"use client";

import { useState } from "react";
import IntakeForm, { type Intake } from "@/components/IntakeForm";
import { INTAKE_KEY } from "@/lib/site";

/** Keeps what was typed in this tab, so it survives signing in. It never goes in a URL. */
export default function HomeIntake() {
  const [intake, setIntake] = useState<Intake>({ notes: "", doctorId: null });
  return (
    <IntakeForm
      value={intake}
      onChange={setIntake}
      submitLabel="Continue to the questions"
      onSubmit={(notes, doctorId) => {
        sessionStorage.setItem(INTAKE_KEY, JSON.stringify({ notes, doctorId }));
        window.location.assign("/dashboard");
      }}
    />
  );
}
