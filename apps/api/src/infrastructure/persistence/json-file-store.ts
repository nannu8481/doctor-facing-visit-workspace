import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

import { env } from "../../config/env.js";
import type { AuditEvent } from "../../domain/models/audit.js";
import type { FinalizedVisitNote } from "../../domain/models/note.js";

type DatabaseShape = {
  notes: FinalizedVisitNote[];
  auditEvents: AuditEvent[];
};

const EMPTY_STORE: DatabaseShape = {
  notes: [],
  auditEvents: []
};

export class JsonFileStore {
  private readonly absoluteFilePath: string;

  constructor() {
    this.absoluteFilePath = path.resolve(process.cwd(), env.STORE_FILE_PATH);
  }

  async read(): Promise<DatabaseShape> {
    try {
      const content = await readFile(this.absoluteFilePath, "utf8");
      const parsed = JSON.parse(content) as Partial<DatabaseShape>;

      return {
        notes: parsed.notes ?? [],
        auditEvents: parsed.auditEvents ?? []
      };
    } catch (error) {
      const nodeError = error as NodeJS.ErrnoException;

      if (nodeError.code === "ENOENT") {
        await this.write(EMPTY_STORE);
        return EMPTY_STORE;
      }

      throw error;
    }
  }

  async write(store: DatabaseShape): Promise<void> {
    await mkdir(path.dirname(this.absoluteFilePath), { recursive: true });
    await writeFile(this.absoluteFilePath, JSON.stringify(store, null, 2), "utf8");
  }
}

