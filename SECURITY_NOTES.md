# SECURITY_NOTES

## 1. What MVP-level security controls did you implement?

- Backend-only enforcement for clinical actions using `x-user-role`
- Backend data minimization so non-clinical users do not receive full clinical context
- Unauthorized attempts return `403`
- Unauthorized attempts are written to the audit log
- AI API key stays server-side and is never exposed to the browser
- CORS is restricted to a configured frontend origin
- Basic request validation for transcript, visit ID, and SOAP sections
- Explicit draft-versus-final separation in the data flow
- If live AI is unavailable, the backend falls back to a deterministic mock draft while clearly labeling that fallback in the response

## 2. What is intentionally not production-ready?

- Mocked role handling instead of real authentication and authorization
- JSON-file persistence instead of a hardened transactional datastore
- No encryption at rest or in transit configuration inside this prototype
- No rate limiting, CSRF strategy, session management, or WAF controls
- No formal clinical-content review workflow beyond a single clinician step

## 3. What would you add before using real patient data?

- Real identity, authentication, and RBAC
- Strong tenant and patient access scoping
- Encrypted database and encrypted backups
- Full audit-log immutability strategy
- Secrets manager integration
- Centralized monitoring, alerting, and incident response
- Legal, compliance, privacy, retention, and clinical-safety review

## 4. How would you handle audit logs in production?

- Write them to an append-oriented datastore or logging pipeline
- Make them tamper-evident or immutable
- Separate operational logs from audit logs
- Add actor identifiers, request IDs, IP metadata, and reason codes
- Restrict audit-log access and monitor for abnormal access patterns

## 5. How would you prevent AI-generated draft content from becoming final clinical documentation without clinician review?

- Keep AI output in a draft state only
- Require an authenticated clinician action to finalize
- Record who reviewed and finalized the note
- Add an explicit attestation step before final sign-off
- Prevent direct persistence of raw AI draft output as a finalized note

## 6. How would you handle secrets, access control, logging, monitoring, backups, and incident response in production?

- Secrets: use a managed secrets store and key rotation
- Access control: enforce authenticated RBAC with least privilege
- Logging: central structured logs with PHI-safe redaction policies
- Monitoring: metrics, tracing, uptime checks, anomaly alerts
- Backups: encrypted scheduled backups with restore testing
- Incident response: runbooks, on-call ownership, containment and notification procedures

## 7. If multiple doctors could access the same patient, what would need to change?

- Add real user identity and per-user attribution
- Add optimistic locking or versioning for note edits
- Add note status transitions such as draft, in-review, finalized, addendum
- Prevent silent overwrites with conflict handling
- Expand audit detail around who changed what and when

## 8. If multiple clinics used the system, what would need to change?

- Add tenant isolation to every domain model and query
- Enforce tenant-aware authorization in the backend
- Separate or partition data storage by tenant strategy
- Add tenant-specific configuration, audit access, and retention rules
- Revisit deployment, observability, billing, and support boundaries for multi-tenancy
