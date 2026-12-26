import { HeartPulse } from "lucide-react";

export default function Logo() {
  return (
    <span className="flex items-center gap-2 text-xl font-bold">
      <HeartPulse className="size-7 text-primary" aria-hidden="true" />
      <span>
        <span className="text-primary">Medi</span>Assist
      </span>
    </span>
  );
}
