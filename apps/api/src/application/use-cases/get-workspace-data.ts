import { SYNTHETIC_PATIENT } from "../../domain/models/patient.js";
import type { UserRole } from "../../domain/models/role.js";
import type { AuditRepository } from "../../domain/repositories/audit-repository.js";
import type { NoteRepository } from "../../domain/repositories/note-repository.js";

const buildPatientView = (userRole: UserRole) => {
  if (userRole === "doctor") {
    return {
      ...SYNTHETIC_PATIENT,
      accessLevel: "full" as const,
      redactionNotice: null
    };
  }

  return {
    id: SYNTHETIC_PATIENT.id,
    name: "M. Thompson",
    age: SYNTHETIC_PATIENT.age,
    sex: SYNTHETIC_PATIENT.sex,
    problemList: [],
    medications: [],
    allergies: [],
    relevantHistory: "Restricted to clinical roles.",
    previousNote: "Restricted to clinical roles.",
    accessLevel: "limited" as const,
    redactionNotice:
      "Clinical context is redacted for non-clinical users. Backend data minimization is enforced server-side."
  };
};

export class GetWorkspaceDataUseCase {
  constructor(
    private readonly noteRepository: NoteRepository,
    private readonly auditRepository: AuditRepository
  ) {}

  async execute(userRole: UserRole) {
    const canViewClinicalData = userRole === "doctor";
    const [notes, auditEvents] = await Promise.all([
      this.noteRepository.listByPatientId(SYNTHETIC_PATIENT.id),
      this.auditRepository.listByPatientId(SYNTHETIC_PATIENT.id)
    ]);

    return {
      patient: buildPatientView(userRole),
      visitHistory: canViewClinicalData ? notes : [],
      recentAuditEvents: canViewClinicalData ? auditEvents.slice(0, 10) : [],
      access: {
        role: userRole,
        canViewClinicalData,
        canViewAuditTrail: canViewClinicalData,
        canGenerateAiNotes: canViewClinicalData,
        canSaveClinicalNotes: canViewClinicalData
      }
    };
  }
}
