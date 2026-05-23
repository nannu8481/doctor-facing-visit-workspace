import type { FinalizedVisitNote } from "../../../types/workspace";

type VisitHistoryPanelProps = {
  notes: FinalizedVisitNote[];
};

const VisitHistoryPanel = ({ notes }: VisitHistoryPanelProps) => {
  return (
    <section className="panel">
      <div className="panel__header">
        <p className="panel__eyebrow">Visit History</p>
        <h2>Saved clinician-finalized notes</h2>
        <p>Only final notes appear here. Raw AI drafts are not treated as visit history.</p>
      </div>

      {notes.length === 0 ? (
        <div className="empty-state">
          <p>No finalized notes have been saved yet.</p>
        </div>
      ) : (
        <div className="timeline">
          {notes.map((note) => (
            <article key={note.id} className="timeline-card">
              <div className="timeline-card__meta">
                <strong>{new Date(note.createdAt).toLocaleString()}</strong>
                <span>Visit ID: {note.visitId}</span>
                <span>{note.aiAssisted ? "AI-assisted draft reviewed by clinician" : "Manual note"}</span>
              </div>
              <div className="timeline-card__sections">
                <p>
                  <strong>Subjective:</strong> {note.soap.subjective}
                </p>
                <p>
                  <strong>Objective:</strong> {note.soap.objective}
                </p>
                <p>
                  <strong>Assessment:</strong> {note.soap.assessment}
                </p>
                <p>
                  <strong>Plan:</strong> {note.soap.plan}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};

export { VisitHistoryPanel };

