export type SoapNote = {
  subjective: string;
  objective: string;
  assessment: string;
  plan: string;
};

export type SoapDraft = {
  draftId: string;
  visitId: string;
  patientId: string;
  transcript: string;
  generatedAt: string;
  generator: "openai" | "mock";
  model: string;
  soap: SoapNote;
  warning: string;
};

export type FinalizedVisitNote = {
  id: string;
  patientId: string;
  visitId: string;
  createdAt: string;
  updatedAt: string;
  finalizedByRole: string;
  aiAssisted: boolean;
  sourceDraftId: string | null;
  transcript: string;
  soap: SoapNote;
};

