import type { AuditEventType } from "../../domain/models/audit.js";
import type { UserRole } from "../../domain/models/role.js";
import type { AuditRepository } from "../../domain/repositories/audit-repository.js";

type RecordAuditInput = {
  eventType: AuditEventType;
  patientId: string;
  visitId: string | null;
  userRole: UserRole;
  successFailure: "success" | "failure";
  shortDescription: string;
};

export class AuditService {
  constructor(private readonly auditRepository: AuditRepository) {}

  async record(input: RecordAuditInput): Promise<void> {
    await this.auditRepository.record({
      eventId: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      ...input
    });
  }
}

