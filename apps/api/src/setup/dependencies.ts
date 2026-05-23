import { GenerateSoapDraftUseCase } from "../application/use-cases/generate-soap-draft.js";
import { GetWorkspaceDataUseCase } from "../application/use-cases/get-workspace-data.js";
import { SaveFinalNoteUseCase } from "../application/use-cases/save-final-note.js";
import { DiscardDraftUseCase } from "../application/use-cases/discard-draft.js";
import { env } from "../config/env.js";
import { MockDraftGenerator } from "../infrastructure/ai/mock-draft-generator.js";
import { OpenAiDraftGenerator } from "../infrastructure/ai/openai-draft-generator.js";
import { ResilientDraftGenerator } from "../infrastructure/ai/resilient-draft-generator.js";
import { JsonAuditRepository } from "../infrastructure/persistence/json-audit-repository.js";
import { JsonFileStore } from "../infrastructure/persistence/json-file-store.js";
import { JsonNoteRepository } from "../infrastructure/persistence/json-note-repository.js";
import { AuditService } from "../application/services/audit-service.js";

export const createAppDependencies = () => {
  const store = new JsonFileStore();
  const noteRepository = new JsonNoteRepository(store);
  const auditRepository = new JsonAuditRepository(store);
  const auditService = new AuditService(auditRepository);
  const aiDraftGenerator =
    env.AI_PROVIDER === "openai"
      ? new ResilientDraftGenerator(
          new OpenAiDraftGenerator(),
          new MockDraftGenerator(
            "synthetic-fallback",
            "Live OpenAI generation was unavailable, so the system used a deterministic mock fallback."
          )
        )
      : new MockDraftGenerator();

  return {
    getWorkspaceDataUseCase: new GetWorkspaceDataUseCase(noteRepository, auditRepository),
    generateSoapDraftUseCase: new GenerateSoapDraftUseCase(aiDraftGenerator, auditService),
    saveFinalNoteUseCase: new SaveFinalNoteUseCase(noteRepository, auditService),
    discardDraftUseCase: new DiscardDraftUseCase(auditService)
  };
};

export type AppDependencies = ReturnType<typeof createAppDependencies>;
