export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://medical-ai-voice-agent-sable.vercel.app"
).replace(/\/$/, "");

export const SITE_NAME = "MediAssist";
export const SITE_DESCRIPTION =
  "Free AI health assistant: talk or type through your symptoms with an AI specialist and get a written summary to take to a real doctor.";
export const INTAKE_KEY = "mediassist-intake";
