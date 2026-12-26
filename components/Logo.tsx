import { HeartPulse } from "lucide-react";

export default function Logo() {
  return (
    <span className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
      <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <HeartPulse className="size-5" aria-hidden="true" />
      </span>
      MediAssist
    </span>
  );
}
