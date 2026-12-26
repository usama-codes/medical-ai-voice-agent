export type Doctor = {
  id: number;
  specialist: string;
  description: string;
  image: string;
  focus: string;
  keywords: string[];
};

export const DOCTORS: Doctor[] = [
  {
    id: 1,
    specialist: "General Physician",
    description: "Everyday health concerns and common symptoms.",
    image: "/doctor1.webp",
    focus: "Ask about the main symptom, when it started and how bad it is.",
    keywords: ["fever", "cold", "flu", "cough", "tired", "fatigue", "headache", "nausea", "dizzy"],
  },
  {
    id: 2,
    specialist: "Pediatrician",
    description: "Children's health, from babies to teenagers.",
    image: "/doctor2.webp",
    focus: "The patient is a child and you are usually speaking with a parent. Ask the child's age early.",
    keywords: ["child", "baby", "kid", "infant", "toddler", "son", "daughter"],
  },
  {
    id: 3,
    specialist: "Dermatologist",
    description: "Skin problems such as rashes, acne and infections.",
    image: "/doctor3.webp",
    focus: "Ask where on the skin it is, what it looks like and whether it itches, hurts or spreads.",
    keywords: ["skin", "rash", "acne", "itch", "itchy", "itching", "eczema", "mole", "hives"],
  },
  {
    id: 4,
    specialist: "Psychologist",
    description: "Mental health and emotional wellbeing.",
    image: "/doctor4.webp",
    focus: "Be warm and unhurried. Ask how the person has been feeling and how it affects sleep and daily life.",
    keywords: ["stress", "anxiety", "anxious", "depressed", "depression", "panic", "sleep", "insomnia", "mood", "mental"],
  },
  {
    id: 5,
    specialist: "Nutritionist",
    description: "Healthy eating and weight management.",
    image: "/doctor5.webp",
    focus: "Ask about goals, typical meals, allergies and existing conditions.",
    keywords: ["diet", "weight", "nutrition", "eating", "obesity", "appetite", "vitamin"],
  },
  {
    id: 6,
    specialist: "Cardiologist",
    description: "Heart health and blood pressure.",
    image: "/doctor6.webp",
    focus: "Ask about chest discomfort, breathlessness, palpitations and known blood pressure problems.",
    keywords: ["heart", "chest", "palpitation", "palpitations", "pressure", "cholesterol"],
  },
  {
    id: 7,
    specialist: "ENT Specialist",
    description: "Ear, nose and throat problems.",
    image: "/doctor7.webp",
    focus: "Ask which of ear, nose or throat is affected, and about hearing, swallowing and fever.",
    keywords: ["ear", "nose", "throat", "sinus", "tonsil", "hearing", "sneeze", "sneezing"],
  },
  {
    id: 8,
    specialist: "Orthopedic",
    description: "Bones, joints and muscles.",
    image: "/doctor8.webp",
    focus: "Ask where the pain is, whether there was an injury and which movements make it worse.",
    keywords: ["bone", "joint", "muscle", "knee", "back", "shoulder", "ankle", "wrist", "sprain", "fracture"],
  },
  {
    id: 9,
    specialist: "Gynecologist",
    description: "Women's reproductive and hormonal health.",
    image: "/doctor9.webp",
    focus: "Be respectful and gentle. Ask about cycle timing and possible pregnancy only where relevant.",
    keywords: ["period", "periods", "pregnant", "pregnancy", "menstrual", "pelvic", "ovary", "menopause"],
  },
  {
    id: 10,
    specialist: "Dentist",
    description: "Teeth, gums and oral hygiene.",
    image: "/doctor10.webp",
    focus: "Ask which tooth or area hurts, and about swelling, sensitivity and bleeding gums.",
    keywords: ["tooth", "teeth", "gum", "gums", "dental", "toothache", "jaw"],
  },
];

export function getDoctor(id: unknown) {
  return DOCTORS.find((doctor) => doctor.id === id);
}

/** Ranks specialists by whole-word keyword matches, so no AI call is spent on this. */
export function suggestDoctors(notes: string, count = 3): Doctor[] {
  const words = new Set(notes.toLowerCase().match(/[a-z]+/g) ?? []);
  const ranked = DOCTORS.map((doctor) => ({
    doctor,
    score: doctor.keywords.filter((keyword) => words.has(keyword)).length,
  }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.doctor);

  // The General Physician is always offered.
  if (!ranked.includes(DOCTORS[0])) ranked.splice(count - 1, 0, DOCTORS[0]);
  return ranked.slice(0, count);
}
