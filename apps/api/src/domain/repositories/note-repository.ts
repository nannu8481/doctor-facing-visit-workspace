import type { FinalizedVisitNote } from "../models/note.js";

export interface NoteRepository {
  listByPatientId(patientId: string): Promise<FinalizedVisitNote[]>;
  create(note: FinalizedVisitNote): Promise<FinalizedVisitNote>;
}

