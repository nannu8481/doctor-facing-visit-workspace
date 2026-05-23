import type { PatientRecord } from "../../../types/workspace";

type PatientSummaryPanelProps = {
  patient: PatientRecord;
};

const PatientSummaryPanel = ({ patient }: PatientSummaryPanelProps) => {
  return (
    <section className="panel">
      <div className="panel__header">
        <p className="panel__eyebrow">Patient Context</p>
        <h2>{patient.name}</h2>
        <p>
          {patient.age} years old • {patient.sex}
        </p>
      </div>

      <div className="detail-grid">
        <div>
          <h3>Problem list</h3>
          {patient.problemList.length > 0 ? (
            <ul className="tag-list">
              {patient.problemList.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="muted-copy">Restricted</p>
          )}
        </div>

        <div>
          <h3>Medications</h3>
          {patient.medications.length > 0 ? (
            <ul className="stack-list">
              {patient.medications.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="muted-copy">Restricted</p>
          )}
        </div>

        <div>
          <h3>Allergies</h3>
          {patient.allergies.length > 0 ? (
            <ul className="stack-list">
              {patient.allergies.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="muted-copy">Restricted</p>
          )}
        </div>

        <div>
          <h3>Relevant history</h3>
          <p>{patient.relevantHistory}</p>
        </div>
      </div>

      {patient.redactionNotice ? (
        <div className="warning-banner">
          <p>{patient.redactionNotice}</p>
        </div>
      ) : null}

      <div className="note-callout">
        <h3>Previous note</h3>
        <p>{patient.previousNote}</p>
      </div>
    </section>
  );
};

export { PatientSummaryPanel };
