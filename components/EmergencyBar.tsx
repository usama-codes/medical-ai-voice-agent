import { Phone } from "lucide-react";

export default function EmergencyBar() {
  return (
    <p className="flex items-center justify-center gap-2 bg-[#0d3055] px-4 py-1.5 text-center text-sm text-white">
      <Phone className="size-3.5 shrink-0" aria-hidden="true" />
      Medical emergency? Call your local emergency number. Do not use this site.
    </p>
  );
}
