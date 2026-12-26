import type { Report } from "@/lib/consultation";

/** The visit note: the thing a consultation produces, drawn the same way everywhere. */
export function NoteFields({ report }: { report: Report }) {
  const rows: [string, string[]][] = [
    ["Symptoms", report.symptoms],
    ["Duration", [report.duration]],
    ["Severity", [report.severity]],
    ["Medicines mentioned", report.medicationsMentioned],
    ["Next steps", report.recommendations],
  ];

  return (
    <dl className="divide-y border-y">
      {rows.map(([label, values]) =>
        values.length ? (
          <div key={label} className="grid gap-1 py-3 sm:grid-cols-[10rem_1fr] sm:gap-4">
            <dt className="font-mono text-xs text-muted-foreground sm:pt-1">{label}</dt>
            <dd>
              {values.map((value) => (
                <p key={value} className="first-letter:uppercase">
                  {value}
                </p>
              ))}
            </dd>
          </div>
        ) : null
      )}
    </dl>
  );
}
