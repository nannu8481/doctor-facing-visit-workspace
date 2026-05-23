import type { AiDraftGenerator, GenerateDraftInput } from "../../application/services/ai-draft-generator.js";
import type { SoapDraft } from "../../domain/models/note.js";

export class ResilientDraftGenerator implements AiDraftGenerator {
  constructor(
    private readonly primary: AiDraftGenerator,
    private readonly fallback: AiDraftGenerator
  ) {}

  async generate(input: GenerateDraftInput): Promise<SoapDraft> {
    try {
      return await this.primary.generate(input);
    } catch {
      return this.fallback.generate(input);
    }
  }
}
