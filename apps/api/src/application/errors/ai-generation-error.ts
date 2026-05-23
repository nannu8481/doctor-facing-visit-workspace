import { AppError } from "./app-error.js";

export class AiGenerationError extends AppError {
  constructor(message = "AI draft generation failed.") {
    super(message, 502, true);
  }
}

