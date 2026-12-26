import type { Report } from "@/lib/consultation";

const SEVERITIES = ["mild", "moderate", "severe"] as const;

function Box({ label, values, className = "" }: { label: string; values: string[]; className?: string }) {
  if (!values.length) return null;
  return (
    <div className={`box ${className}`}>
      <p className="box-label">{label}</p>
      {values.map((value) => (
        <p key={value} className="typed">
          {value}
        </p>
      ))}
    </div>
  );
}

/** The visit note: the thing a consultation produces, drawn the same way everywhere. */
export function NoteFields({ report }: { report: Report }) {
  return (
    <div>
      <Box label="Symptoms" values={report.symptoms} />
      <Box label="How long" values={[report.duration]} />
      <div className="box">
        <p className="box-label">How bad</p>
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {SEVERITIES.map((level) => (
            <li key={level} className="flex items-center gap-2 capitalize">
              <span aria-hidden="true" className="tick" data-checked={report.severity === level} />
              <span className={report.severity === level ? "typed" : "text-muted-foreground"}>
                {level}
                {report.severity === level && <span className="sr-only"> (selected)</span>}
              </span>
            </li>
          ))}
        </ul>
      </div>
      <Box label="Medicines mentioned" values={report.medicationsMentioned} />
      <Box label="Next steps" values={report.recommendations} />
    </div>
  );
}
