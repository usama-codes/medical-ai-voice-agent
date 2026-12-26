import type { Report } from "@/lib/consultation";

const SEVERITIES = ["mild", "moderate", "severe"] as const;

function Row({ label, values }: { label: string; values: string[] }) {
  if (!values.length) return null;
  return (
    <div className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
      <dt className="font-semibold text-muted-foreground">{label}</dt>
      <dd>
        {values.map((value) => (
          <p key={value} className="first-letter:uppercase">
            {value}
          </p>
        ))}
      </dd>
    </div>
  );
}

/** The visit summary: the thing a consultation produces, drawn the same way everywhere. */
export function NoteFields({ report }: { report: Report }) {
  const level = SEVERITIES.findIndex((severity) => severity === report.severity);
  return (
    <dl className="divide-y border-y">
      <Row label="Symptoms" values={report.symptoms} />
      <Row label="Duration" values={[report.duration]} />
      <div className="grid gap-1 py-3 sm:grid-cols-[11rem_1fr] sm:gap-4">
        <dt className="font-semibold text-muted-foreground">Severity</dt>
        <dd className="flex items-center gap-3">
          {level >= 0 && (
            <span aria-hidden="true" className="flex gap-1">
              {SEVERITIES.map((severity, index) => (
                <span
                  key={severity}
                  className={`h-2 w-7 rounded-full border border-primary ${index <= level ? "bg-primary" : ""}`}
                />
              ))}
            </span>
          )}
          <span className="capitalize">{report.severity}</span>
        </dd>
      </div>
      <Row label="Medicines mentioned" values={report.medicationsMentioned} />
      <Row label="Next steps" values={report.recommendations} />
    </dl>
  );
}
