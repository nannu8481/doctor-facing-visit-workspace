import { AiGenerationError } from "../errors/ai-generation-error.js";
import { AuthorizationError } from "../errors/authorization-error.js";
import { ValidationError } from "../errors/validation-error.js";
import type { AiDraftGenerator } from "../services/ai-draft-generator.js";
import { AuditService } from "../services/audit-service.js";
import { SYNTHETIC_PATIENT } from "../../domain/models/patient.js";
import type { UserRole } from "../../domain/models/role.js";

type GenerateSoapDraftRequest = {
  transcript: string;
  userRole: UserRole;
  visitId?: string;
};

export class GenerateSoapDraftUseCase {
  constructor(
    private readonly aiDraftGenerator: AiDraftGenerator,
    private readonly auditService: AuditService
  ) {}

  async execute(request: GenerateSoapDraftRequest) {
    if (request.userRole !== "doctor") {
      await this.auditService.record({
        eventType: "UNAUTHORIZED_ACCESS_ATTEMPT",
        patientId: SYNTHETIC_PATIENT.id,
        visitId: request.visitId ?? null,
        userRole: request.userRole,
        successFailure: "failure",
        shortDescription: "Non-clinical user attempted to generate an AI SOAP draft."
      });
      throw new AuthorizationError();
    }

    const transcript = request.transcript.trim();

    if (transcript.length < 20) {
      throw new ValidationError("Please provide a more complete consultation transcript.");
    }

    const draftId = crypto.randomUUID();
    const visitId = request.visitId?.trim() || crypto.randomUUID();

    try {
      const draft = await this.aiDraftGenerator.generate({
        draftId,
        visitId,
        transcript,
        patient: SYNTHETIC_PATIENT
      });

      await this.auditService.record({
        eventType: "AI_DRAFT_GENERATED",
        patientId: SYNTHETIC_PATIENT.id,
        visitId,
        userRole: request.userRole,
        successFailure: "success",
        shortDescription: `AI draft generated using ${draft.generator}:${draft.model}.`
      });

      return draft;
    } catch (error) {
      await this.auditService.record({
        eventType: "AI_GENERATION_FAILURE",
        patientId: SYNTHETIC_PATIENT.id,
        visitId,
        userRole: request.userRole,
        successFailure: "failure",
        shortDescription: "AI draft generation failed or returned malformed content."
      });

      if (error instanceof AiGenerationError) {
        throw error;
      }

      throw new AiGenerationError();
    }
  }
}

