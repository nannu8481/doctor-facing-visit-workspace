import type { AuditEvent } from "../models/audit.js";

export interface AuditRepository {
  record(event: AuditEvent): Promise<void>;
  listByPatientId(patientId: string): Promise<AuditEvent[]>;
}

