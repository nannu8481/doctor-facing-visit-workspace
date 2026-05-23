type TranscriptPanelProps = {
  transcript: string;
  isBusy: boolean;
  canGenerate: boolean;
  onChange: (value: string) => void;
  onGenerate: () => void;
};

const TranscriptPanel = ({
  transcript,
  isBusy,
  canGenerate,
  onChange,
  onGenerate
}: TranscriptPanelProps) => {
  return (
    <section className="panel">
      <div className="panel__header">
        <p className="panel__eyebrow">Transcript Input</p>
        <h2>Synthetic consultation transcript</h2>
        <p>
          Paste a synthetic transcript, then generate an AI-assisted SOAP draft
          for clinician review.
        </p>
      </div>

      <textarea
        className="workspace-textarea"
        value={transcript}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Paste the consultation transcript here..."
        rows={12}
      />

      <div className="actions-row">
        <button
          type="button"
          className="primary-button"
          onClick={onGenerate}
          disabled={!canGenerate || isBusy}
        >
          {isBusy ? "Generating Draft..." : "Generate SOAP Note"}
        </button>
        {!canGenerate ? (
          <p className="hint-text">
            Non-clinical users cannot generate AI notes.
          </p>
        ) : null}
      </div>
    </section>
  );
};

export { TranscriptPanel };

