"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Consultation } from "@/lib/consultation";

export default function ReportDialog({ consultation }: { consultation: Consultation }) {
  const report = consultation.report;
  if (!report) return null;

  const lists: [string, string[]][] = [
    ["Symptoms", report.symptoms],
    ["Medicines mentioned", report.medicationsMentioned],
    ["Next steps", report.recommendations],
  ];

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">
          View summary
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{consultation.specialist} summary</DialogTitle>
          <DialogDescription>
            Written by AI from your conversation. It may be wrong and is not a diagnosis.
          </DialogDescription>
        </DialogHeader>
        <p className="font-semibold">{report.chiefComplaint}</p>
        <p>{report.summary}</p>
        <p className="text-sm text-muted-foreground">
          Duration: {report.duration} · Severity: {report.severity}
        </p>
        {lists.map(([heading, items]) =>
          items.length ? (
            <section key={heading}>
              <h3 className="font-semibold">{heading}</h3>
              <ul className="list-disc pl-5">
                {items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>
          ) : null
        )}
        <Button variant="outline" onClick={() => window.print()}>
          Print
        </Button>
      </DialogContent>
    </Dialog>
  );
}
