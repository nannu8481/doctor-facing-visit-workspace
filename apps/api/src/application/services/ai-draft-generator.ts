import type { PatientRecord } from "../../domain/models/patient.js";
import type { SoapDraft, SoapNote } from "../../domain/models/note.js";

export type GenerateDraftInput = {
  draftId: string;
  visitId: string;
  transcript: string;
  patient: PatientRecord;
};

export interface AiDraftGenerator {
  generate(input: GenerateDraftInput): Promise<SoapDraft>;
}

export const isValidSoapNote = (value: unknown): value is SoapNote => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Record<string, unknown>;

  return (
    typeof candidate.subjective === "string" &&
    typeof candidate.objective === "string" &&
    typeof candidate.assessment === "string" &&
    typeof candidate.plan === "string"
  );
};

