import { AuthorizationError } from "../errors/authorization-error.js";
import { ValidationError } from "../errors/validation-error.js";
import { AuditService } from "../services/audit-service.js";
import type { SoapNote } from "../../domain/models/note.js";
import { SYNTHETIC_PATIENT } from "../../domain/models/patient.js";
import type { UserRole } from "../../domain/models/role.js";
import type { NoteRepository } from "../../domain/repositories/note-repository.js";

type SaveFinalNoteRequest = {
  draftId?: string | null;
  visitId: string;
  transcript: string;
  soap: SoapNote;
  userRole: UserRole;
};

const assertSoap = (soap: SoapNote) => {
  const sections = [
    soap.subjective,
    soap.objective,
    soap.assessment,
    soap.plan
  ];

  if (sections.some((value) => !value.trim())) {
    throw new ValidationError("All SOAP sections must be completed before saving.");
  }
};

export class SaveFinalNoteUseCase {
  constructor(
    private readonly noteRepository: NoteRepository,
    private readonly auditService: AuditService
  ) {}

  async execute(request: SaveFinalNoteRequest) {
    if (request.userRole !== "doctor") {
      await this.auditService.record({
        eventType: "UNAUTHORIZED_ACCESS_ATTEMPT",
        patientId: SYNTHETIC_PATIENT.id,
        visitId: request.visitId,
        userRole: request.userRole,
        successFailure: "failure",
        shortDescription: "Non-clinical user attempted to save a final clinical note."
      });
      throw new AuthorizationError();
    }

    if (!request.visitId.trim()) {
      throw new ValidationError("Visit ID is required to save the final note.");
    }

    if (!request.transcript.trim()) {
      throw new ValidationError("Transcript is required to save the final note.");
    }

    assertSoap(request.soap);

    const timestamp = new Date().toISOString();
    const note = await this.noteRepository.create({
      id: crypto.randomUUID(),
      patientId: SYNTHETIC_PATIENT.id,
      visitId: request.visitId,
      createdAt: timestamp,
      updatedAt: timestamp,
      finalizedByRole: request.userRole,
      aiAssisted: Boolean(request.draftId),
      sourceDraftId: request.draftId ?? null,
      transcript: request.transcript.trim(),
      soap: {
        subjective: request.soap.subjective.trim(),
        objective: request.soap.objective.trim(),
        assessment: request.soap.assessment.trim(),
        plan: request.soap.plan.trim()
      }
    });

    await this.auditService.record({
      eventType: "FINAL_NOTE_SAVED",
      patientId: SYNTHETIC_PATIENT.id,
      visitId: request.visitId,
      userRole: request.userRole,
      successFailure: "success",
      shortDescription: "Clinician finalized and saved a visit note."
    });

    return note;
  }
}

