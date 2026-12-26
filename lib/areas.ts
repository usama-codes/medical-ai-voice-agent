/** Places a person can point at, and who should ask about each. */
export type Area = {
  id: string;
  label: string;
  doctorId: number;
  example: string;
  /** Position on the body drawing, in percent. Areas without one are not a body part. */
  spot?: [x: number, y: number];
};

export const AREAS: Area[] = [
  { id: "head", label: "Head", doctorId: 1, example: "I have had a headache since yesterday", spot: [50, 6] },
  { id: "ent", label: "Ear, nose or throat", doctorId: 7, example: "My throat hurts when I swallow", spot: [61, 10] },
  { id: "teeth", label: "Teeth or jaw", doctorId: 10, example: "A back tooth aches when I chew", spot: [50, 14] },
  { id: "chest", label: "Chest or heart", doctorId: 6, example: "My heart sometimes races", spot: [56, 27] },
  { id: "stomach", label: "Stomach", doctorId: 1, example: "My stomach hurts after eating", spot: [50, 39] },
  { id: "pelvis", label: "Periods or pelvis", doctorId: 9, example: "My period is late", spot: [50, 49] },
  { id: "skin", label: "Skin", doctorId: 3, example: "I have an itchy rash on my arm", spot: [24, 42] },
  { id: "joints", label: "Joints or muscles", doctorId: 8, example: "My knee hurts when I climb stairs", spot: [59, 73] },
  { id: "mind", label: "Mood or sleep", doctorId: 4, example: "I have not been sleeping well" },
  { id: "food", label: "Food or weight", doctorId: 5, example: "I want to eat better" },
  { id: "child", label: "A child's health", doctorId: 2, example: "My daughter has had a fever since last night" },
  { id: "other", label: "Something else", doctorId: 1, example: "I have been feeling tired lately" },
];
