import { AuthorizationError } from "../errors/authorization-error.js";
import { ValidationError } from "../errors/validation-error.js";
import { AuditService } from "../services/audit-service.js";
import { SYNTHETIC_PATIENT } from "../../domain/models/patient.js";
import type { UserRole } from "../../domain/models/role.js";

type DiscardDraftRequest = {
  draftId: string;
  visitId: string;
  userRole: UserRole;
};

export class DiscardDraftUseCase {
  constructor(private readonly auditService: AuditService) {}

  async execute(request: DiscardDraftRequest) {
    if (request.userRole !== "doctor") {
      await this.auditService.record({
        eventType: "UNAUTHORIZED_ACCESS_ATTEMPT",
        patientId: SYNTHETIC_PATIENT.id,
        visitId: request.visitId || null,
        userRole: request.userRole,
        successFailure: "failure",
        shortDescription: "Non-clinical user attempted to discard a clinical draft."
      });
      throw new AuthorizationError();
    }

    if (!request.draftId.trim() || !request.visitId.trim()) {
      throw new ValidationError("Draft ID and visit ID are required to discard a draft.");
    }

    await this.auditService.record({
      eventType: "NOTE_DISCARDED",
      patientId: SYNTHETIC_PATIENT.id,
      visitId: request.visitId,
      userRole: request.userRole,
      successFailure: "success",
      shortDescription: "Doctor discarded an AI-generated SOAP draft without saving."
    });

    return { discarded: true };
  }
}

