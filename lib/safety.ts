const EMERGENCY_PATTERNS = [
  /\b(suicid\w*|kill(ing)? myself|end my life|self[- ]harm)/i,
  /\b(can'?t|cannot|unable to|struggling to) breathe\b/i,
  /\bchest (pain|pressure|tightness)\b/i,
  /\b(stroke|heart attack|seizure|unconscious|passed out|overdos\w*)\b/i,
  /\b(severe|heavy|uncontrolled) bleeding\b/i,
];

export const EMERGENCY_REPLY =
  "What you describe could be an emergency. Please stop and contact your local emergency number or go to the nearest emergency department now. If you might harm yourself, call a crisis line or someone you trust right away. I am an AI and cannot help with emergencies.";

export function looksLikeEmergency(text: string) {
  return EMERGENCY_PATTERNS.some((pattern) => pattern.test(text));
}
