import type { AuditEvent } from "../../../types/workspace";

type AuditTrailPanelProps = {
  events: AuditEvent[];
};

const AuditTrailPanel = ({ events }: AuditTrailPanelProps) => {
  return (
    <section className="panel">
      <div className="panel__header">
        <p className="panel__eyebrow">Audit Trail</p>
        <h2>Sensitive action log</h2>
        <p>Recent events show who attempted or completed note-related actions.</p>
      </div>

      {events.length === 0 ? (
        <div className="empty-state">
          <p>No audit events recorded yet.</p>
        </div>
      ) : (
        <ul className="audit-list">
          {events.map((event) => (
            <li key={event.eventId} className="audit-item">
              <div>
                <strong>{event.eventType}</strong>
                <p>{event.shortDescription}</p>
              </div>
              <div className="audit-item__meta">
                <span>{new Date(event.timestamp).toLocaleString()}</span>
                <span>{event.userRole}</span>
                <span className={event.successFailure === "success" ? "status-chip is-success" : "status-chip is-failure"}>
                  {event.successFailure}
                </span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};

export { AuditTrailPanel };

