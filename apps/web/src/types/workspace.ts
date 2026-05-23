export type UserRole = "doctor" | "non-clinical";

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
  accessLevel: "full" | "limited";
  redactionNotice: string | null;
};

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

export type AuditEvent = {
  eventId: string;
  timestamp: string;
  eventType: string;
  patientId: string;
  visitId: string | null;
  userRole: UserRole;
  successFailure: "success" | "failure";
  shortDescription: string;
};

export type WorkspaceResponse = {
  patient: PatientRecord;
  visitHistory: FinalizedVisitNote[];
  recentAuditEvents: AuditEvent[];
  access: {
    role: UserRole;
    canViewClinicalData: boolean;
    canViewAuditTrail: boolean;
    canGenerateAiNotes: boolean;
    canSaveClinicalNotes: boolean;
  };
};
