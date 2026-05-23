import { existsSync } from "node:fs";
import path from "node:path";

import dotenv from "dotenv";

const candidateEnvPaths = [
  path.resolve(process.cwd(), ".env"),
  path.resolve(process.cwd(), "../../.env")
];

for (const envPath of candidateEnvPaths) {
  if (existsSync(envPath)) {
    dotenv.config({ path: envPath, override: false });
  }
}

const env = {
  PORT: Number(process.env.PORT ?? 4000),
  CLIENT_ORIGIN: process.env.CLIENT_ORIGIN ?? "http://localhost:5173",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY ?? "",
  OPENAI_MODEL: process.env.OPENAI_MODEL ?? "gpt-4o-mini",
  OPENAI_API_BASE_URL: process.env.OPENAI_API_BASE_URL ?? "https://api.openai.com/v1",
  AI_PROVIDER: process.env.AI_PROVIDER ?? "mock",
  STORE_FILE_PATH: process.env.STORE_FILE_PATH ?? "data/store.json"
};

export { env };
