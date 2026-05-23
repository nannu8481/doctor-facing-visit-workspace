import type { AiDraftGenerator, GenerateDraftInput } from "../../application/services/ai-draft-generator.js";
import type { SoapDraft } from "../../domain/models/note.js";

export class MockDraftGenerator implements AiDraftGenerator {
  constructor(
    private readonly modelLabel = "synthetic-fallback",
    private readonly warningPrefix = "Mock fallback was used because live AI was unavailable."
  ) {}

  async generate(input: GenerateDraftInput): Promise<SoapDraft> {
    return {
      draftId: input.draftId,
      visitId: input.visitId,
      patientId: input.patient.id,
      transcript: input.transcript,
      generatedAt: new Date().toISOString(),
      generator: "mock",
      model: this.modelLabel,
      warning: `${this.warningPrefix} AI draft requires clinician review and editing before final save.`,
      soap: {
        subjective:
          "Patient reports intermittent dizziness over the past week, worse when standing quickly, along with inconsistent home blood pressure monitoring and some fatigue. She denies chest pain, syncope, or recent medication changes.",
        objective:
          "Synthetic transcript suggests elevated home blood pressure readings, no acute distress described, and medication adherence is generally good though lifestyle adherence may be variable. No formal vitals or exam findings were supplied in the transcript.",
        assessment:
          "Hypertension remains suboptimally controlled. Dizziness may be related to blood pressure fluctuations, hydration status, or less likely medication effect. Diabetes and hyperlipidemia remain chronic comorbidities requiring continued follow-up.",
        plan:
          "Review blood pressure log, reinforce hydration and slow position changes, continue current medications pending clinician judgment, consider orthostatic vitals and labs if symptoms persist, and arrange close follow-up for hypertension management."
      }
    };
  }
}
