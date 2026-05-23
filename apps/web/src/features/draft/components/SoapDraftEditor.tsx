import type { SoapDraft, SoapNote } from "../../../types/workspace";

type SoapDraftEditorProps = {
  draft: SoapDraft | null;
  editedSoap: SoapNote;
  canSave: boolean;
  isSaving: boolean;
  onChange: (field: keyof SoapNote, value: string) => void;
  onSave: () => void;
  onDiscard: () => void;
};

const SoapDraftEditor = ({
  draft,
  editedSoap,
  canSave,
  isSaving,
  onChange,
  onSave,
  onDiscard
}: SoapDraftEditorProps) => {
  return (
    <section className="panel">
      <div className="panel__header">
        <p className="panel__eyebrow">Draft vs Final</p>
        <h2>Clinician review workspace</h2>
        <p>
          AI output is a draft only. The editable fields below must be reviewed
          and, if needed, corrected before saving a final note.
        </p>
      </div>

      {draft ? (
        <>
          <div className="draft-meta">
            <span>Draft ID: {draft.draftId}</span>
            <span>Visit ID: {draft.visitId}</span>
            <span>
              Generator: {draft.generator} / {draft.model}
            </span>
          </div>

          <p className="warning-banner">{draft.warning}</p>

          <div className="soap-grid">
            <label className="field-block">
              <span>Subjective</span>
              <textarea
                value={editedSoap.subjective}
                onChange={(event) => onChange("subjective", event.target.value)}
                rows={6}
              />
            </label>

            <label className="field-block">
              <span>Objective</span>
              <textarea
                value={editedSoap.objective}
                onChange={(event) => onChange("objective", event.target.value)}
                rows={6}
              />
            </label>

            <label className="field-block">
              <span>Assessment</span>
              <textarea
                value={editedSoap.assessment}
                onChange={(event) => onChange("assessment", event.target.value)}
                rows={6}
              />
            </label>

            <label className="field-block">
              <span>Plan</span>
              <textarea
                value={editedSoap.plan}
                onChange={(event) => onChange("plan", event.target.value)}
                rows={6}
              />
            </label>
          </div>

          <div className="actions-row">
            <button
              type="button"
              className="primary-button"
              onClick={onSave}
              disabled={!canSave || isSaving}
            >
              {isSaving ? "Saving Final Note..." : "Save Final Note"}
            </button>
            <button type="button" className="secondary-button" onClick={onDiscard}>
              Discard Draft
            </button>
            {!canSave ? (
              <p className="hint-text">
                Non-clinical users cannot save final clinical notes.
              </p>
            ) : null}
          </div>
        </>
      ) : (
        <div className="empty-state">
          <p>No active draft yet. Generate a SOAP note draft to start clinician review.</p>
        </div>
      )}
    </section>
  );
};

export { SoapDraftEditor };

