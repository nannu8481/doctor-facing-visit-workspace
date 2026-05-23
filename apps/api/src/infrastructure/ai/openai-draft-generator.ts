import { AiGenerationError } from "../../application/errors/ai-generation-error.js";
import {
  isValidSoapNote,
  type AiDraftGenerator,
  type GenerateDraftInput
} from "../../application/services/ai-draft-generator.js";
import { env } from "../../config/env.js";
import type { SoapDraft } from "../../domain/models/note.js";

type OpenAiChatCompletionResponse = {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
};

const SOAP_SCHEMA = {
  name: "soap_note",
  strict: true,
  schema: {
    type: "object",
    additionalProperties: false,
    properties: {
      subjective: { type: "string" },
      objective: { type: "string" },
      assessment: { type: "string" },
      plan: { type: "string" }
    },
    required: ["subjective", "objective", "assessment", "plan"]
  }
} as const;

export class OpenAiDraftGenerator implements AiDraftGenerator {
  async generate(input: GenerateDraftInput): Promise<SoapDraft> {
    if (!env.OPENAI_API_KEY) {
      throw new AiGenerationError("OPENAI_API_KEY is missing.");
    }

    const response = await fetch(`${env.OPENAI_API_BASE_URL}/chat/completions`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${env.OPENAI_API_KEY}`
      },
      body: JSON.stringify({
        model: env.OPENAI_MODEL,
        temperature: 0.2,
        messages: [
          {
            role: "system",
            content:
              "You are assisting a doctor with a synthetic consultation. Return valid JSON only. Create a concise SOAP draft. Mark uncertainty when the transcript lacks objective details. Never state that the draft is final clinical documentation."
          },
          {
            role: "user",
            content: JSON.stringify({
              instruction:
                "Generate a SOAP note draft for clinician review using only the supplied synthetic patient context and synthetic transcript.",
              patient: {
                name: input.patient.name,
                age: input.patient.age,
                sex: input.patient.sex,
                problemList: input.patient.problemList,
                medications: input.patient.medications,
                allergies: input.patient.allergies,
                relevantHistory: input.patient.relevantHistory,
                previousNote: input.patient.previousNote
              },
              transcript: input.transcript
            })
          }
        ],
        response_format: {
          type: "json_schema",
          json_schema: SOAP_SCHEMA
        }
      })
    });

    if (!response.ok) {
      throw new AiGenerationError(`OpenAI request failed with status ${response.status}.`);
    }

    const payload = (await response.json()) as OpenAiChatCompletionResponse;
    const content = payload.choices?.[0]?.message?.content;

    if (!content) {
      throw new AiGenerationError("AI response did not contain note content.");
    }

    let parsed: unknown;

    try {
      parsed = JSON.parse(content);
    } catch {
      throw new AiGenerationError("AI response was not valid JSON.");
    }

    if (!isValidSoapNote(parsed)) {
      throw new AiGenerationError("AI response did not match the expected SOAP schema.");
    }

    return {
      draftId: input.draftId,
      visitId: input.visitId,
      patientId: input.patient.id,
      transcript: input.transcript,
      generatedAt: new Date().toISOString(),
      generator: "openai",
      model: env.OPENAI_MODEL,
      warning: "AI draft requires clinician review and editing before final save.",
      soap: parsed
    };
  }
}

