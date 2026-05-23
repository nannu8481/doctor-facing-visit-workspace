import type { AuditEvent } from "../../domain/models/audit.js";
import type { AuditRepository } from "../../domain/repositories/audit-repository.js";
import { JsonFileStore } from "./json-file-store.js";

export class JsonAuditRepository implements AuditRepository {
  constructor(private readonly store: JsonFileStore) {}

  async record(event: AuditEvent): Promise<void> {
    const data = await this.store.read();
    data.auditEvents.push(event);
    await this.store.write(data);
  }

  async listByPatientId(patientId: string): Promise<AuditEvent[]> {
    const data = await this.store.read();

    return data.auditEvents
      .filter((event) => event.patientId === patientId)
      .sort((left, right) => right.timestamp.localeCompare(left.timestamp));
  }
}

