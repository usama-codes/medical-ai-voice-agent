import {
  Apple,
  Baby,
  Bone,
  Brain,
  Ear,
  HeartPulse,
  ScanFace,
  Smile,
  Stethoscope,
  Venus,
} from "lucide-react";

const ICONS: Record<string, typeof Ear> = {
  "General Physician": Stethoscope,
  Pediatrician: Baby,
  Dermatologist: ScanFace,
  Psychologist: Brain,
  Nutritionist: Apple,
  Cardiologist: HeartPulse,
  "ENT Specialist": Ear,
  Orthopedic: Bone,
  Gynecologist: Venus,
  Dentist: Smile,
};

export default function SpecialtyIcon({ specialist }: { specialist: string }) {
  const Icon = ICONS[specialist] ?? Stethoscope;
  return (
    <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-secondary text-primary">
      <Icon className="size-5" aria-hidden="true" />
    </span>
  );
}
