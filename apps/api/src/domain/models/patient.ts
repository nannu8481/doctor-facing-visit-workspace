export type PatientRecord = {
  id: string;
  name: string;
  age: number;
  sex: string;
  problemList: string[];
  medications: string[];
  allergies: string[];
  relevantHistory: string;
  previousNote: string;
};

export const SYNTHETIC_PATIENT: PatientRecord = {
  id: "patient-synth-001",
  name: "Maya Thompson",
  age: 57,
  sex: "Female",
  problemList: [
    "Type 2 diabetes mellitus",
    "Hypertension",
    "Hyperlipidemia",
    "Intermittent knee osteoarthritis pain"
  ],
  medications: [
    "Metformin 1000 mg twice daily",
    "Lisinopril 20 mg daily",
    "Atorvastatin 20 mg nightly",
    "Acetaminophen 500 mg as needed for knee pain"
  ],
  allergies: ["Penicillin (rash)", "Shellfish (hives)"],
  relevantHistory:
    "Last A1c was 7.4% three months ago. Blood pressure has been borderline elevated at prior two visits. No history of cardiovascular event.",
  previousNote:
    "Previous follow-up note: patient reported good medication adherence, mild dietary lapses during travel, no hypoglycemia, and increasing bilateral knee discomfort after prolonged standing."
};

