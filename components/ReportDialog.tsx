"use client";

import { NoteFields } from "@/components/Note";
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

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="secondary" size="sm">
          View note
        </Button>
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-black text-primary">
            {consultation.specialist} visit note
          </DialogTitle>
          <DialogDescription>
            {new Date(consultation.createdOn).toLocaleDateString()} · Written by AI from your
            conversation. It may be wrong and is not a diagnosis.
          </DialogDescription>
        </DialogHeader>
        <div className="sheet">
          <div className="box">
            <p className="box-label">Main complaint</p>
            <p className="typed text-lg font-bold">{report.chiefComplaint}</p>
            <p className="typed mt-2">{report.summary}</p>
          </div>
          <NoteFields report={report} />
        </div>
        <Button variant="outline" onClick={() => window.print()}>
          Print
        </Button>
      </DialogContent>
    </Dialog>
  );
}
