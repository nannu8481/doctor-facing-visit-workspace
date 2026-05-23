import type { FinalizedVisitNote } from "../../domain/models/note.js";
import type { NoteRepository } from "../../domain/repositories/note-repository.js";
import { JsonFileStore } from "./json-file-store.js";

export class JsonNoteRepository implements NoteRepository {
  constructor(private readonly store: JsonFileStore) {}

  async listByPatientId(patientId: string): Promise<FinalizedVisitNote[]> {
    const data = await this.store.read();

    return data.notes
      .filter((note) => note.patientId === patientId)
      .sort((left, right) => right.createdAt.localeCompare(left.createdAt));
  }

  async create(note: FinalizedVisitNote): Promise<FinalizedVisitNote> {
    const data = await this.store.read();
    data.notes.push(note);
    await this.store.write(data);

    return note;
  }
}

