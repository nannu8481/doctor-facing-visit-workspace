import type { UserRole } from "./role.js";

export type AuditEventType =
  | "AI_DRAFT_GENERATED"
  | "FINAL_NOTE_SAVED"
  | "UNAUTHORIZED_ACCESS_ATTEMPT"
  | "AI_GENERATION_FAILURE"
  | "NOTE_DISCARDED";

export type AuditEventOutcome = "success" | "failure";

export type AuditEvent = {
  eventId: string;
  timestamp: string;
  eventType: AuditEventType;
  patientId: string;
  visitId: string | null;
  userRole: UserRole;
  successFailure: AuditEventOutcome;
  shortDescription: string;
};

