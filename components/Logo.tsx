import { AudioLines } from "lucide-react";

export default function Logo() {
  return (
    <span className="flex items-center gap-2 font-display text-xl font-bold tracking-tight">
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <AudioLines className="size-5" aria-hidden="true" />
      </span>
      MediAssist
    </span>
  );
}
