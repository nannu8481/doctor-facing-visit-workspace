# Client Implementation Brief

## Project Summary

This submission delivers a focused doctor-facing visit workspace built against the assignment requirements. It is intentionally scoped as a narrow product slice rather than a full EMR, clinic-management suite, or production healthcare platform.

For transparency: this implementation was developed with assistance from Codex (paid version) as an AI coding tool. The tool was used to accelerate scaffolding, code generation, refactoring, and documentation, with the resulting implementation reviewed and shaped to fit the assignment requirements.

The implementation supports:

- one predefined synthetic patient
- review of basic patient context
- transcript entry for a synthetic consultation
- AI-assisted SOAP note draft generation
- clinician review and editing of the draft
- saving of clinician-finalized notes
- persistent visit history
- audit logging for sensitive events
- backend-enforced role restrictions

The solution is designed to demonstrate sound engineering judgment around architecture, security boundaries, data minimization, AI-assisted documentation, and auditability within an MVP/timeboxed context.

## Solution Overview

### Frontend

The frontend is implemented with:

- React
- TypeScript
- Vite

It provides a responsive, doctor-facing workspace with clear sections for:

- role context
- patient summary
- transcript entry
- AI draft generation
- editable SOAP note review
- visit history
- audit trail

The frontend is intentionally thin in terms of authority. It reflects permissions visually, but sensitive actions and sensitive data access are enforced by the backend.

### Backend

The backend is implemented with:

- Node.js
- Express
- TypeScript

It exposes a small HTTP API responsible for:

- serving the patient workspace
- enforcing role-based access rules
- generating AI SOAP drafts
- validating request inputs
- saving finalized notes
- persisting audit events
- minimizing exposed data for non-clinical roles

### Persistence

Persistence uses a lightweight JSON-file store, which is acceptable for the assignment scope and allows:

- multiple saved notes
- persisted audit history
- simple inspection during review

This choice was made intentionally for speed, clarity, and suitability to the assignment's stated allowance for lightweight persistence.

## Architecture

### Backend architecture

The backend follows a layered structure to separate concerns cleanly:

- `domain`
  Contains core entities and repository contracts such as patient data, SOAP notes, audit events, and roles.

- `application`
  Contains use cases, business rules, and application-specific error types.

- `infrastructure`
  Contains implementation details such as JSON-file persistence and AI provider integrations.

- `presentation`
  Contains HTTP routes, controllers, and middleware.

- `setup`
  Contains dependency assembly and application wiring.

This structure keeps business logic out of controllers and makes it easier to evolve the prototype toward more robust infrastructure later.

### Frontend architecture

The frontend is organized by product areas rather than one large page file:

- `features/roles`
- `features/patient`
- `features/transcript`
- `features/draft`
- `features/history`
- `features/audit`

This keeps UI responsibilities clear and makes it easier to extend individual workflow areas without turning the page into a monolith.

## Functional Scope Delivered

### 1. Predefined synthetic patient

The system uses a single predefined synthetic patient record with:

- name
- age
- sex
- problem list
- medications
- allergies
- relevant history
- previous note

### 2. Role handling

Two roles are supported:

- `doctor`
- `non-clinical`

The role is currently demonstrated via request context rather than a full login system, which is appropriate to the assignment scope.

### 3. AI-assisted transcript-to-SOAP workflow

The doctor can:

- paste a synthetic consultation transcript
- request AI generation of a SOAP note draft
- review the returned draft
- edit the content before saving

The generated structure includes:

- Subjective
- Objective
- Assessment
- Plan

### 4. Final note save

The final note saved to persistence is clinician-finalized content, not raw AI output.

### 5. Visit history

Saved final notes persist and appear in visit history for the synthetic patient.

### 6. Audit logging

Audit events are recorded for sensitive actions and failures.

## Frontend Implementation Notes

### UX design goals

The frontend was designed to be:

- clear
- task-oriented
- easy to demonstrate in a review
- explicit about draft-versus-final note status
- responsive on common desktop and mobile widths

### Key frontend behaviors

- A role selector demonstrates how the system behaves for clinical and non-clinical users.
- The patient summary renders either a full or limited view depending on what the backend returns.
- The transcript entry area allows a synthetic consultation transcript to be supplied directly.
- The SOAP draft editor makes AI output clearly editable and not final.
- Status and error banners communicate action outcomes.
- Visit history and audit trail are displayed for authorized clinical access.

### Frontend trust boundary

The frontend does not act as the source of truth for authorization. It reflects capabilities provided by the backend response, but backend checks remain authoritative.

## Backend Implementation Notes

### Role enforcement

Backend authorization is enforced for sensitive actions including:

- AI draft generation
- final note save
- draft discard

Unauthorized attempts:

- return `403 Forbidden`
- are recorded as audit events

### Data minimization

An additional security measure was implemented around workspace access:

- doctors receive full clinical data
- non-clinical users receive limited demographics only
- non-clinical users do not receive full medications, allergies, history, visit history, or audit trail

This minimization is enforced in backend response shaping, not only in frontend rendering.

### Validation and error handling

The backend validates:

- transcript presence and minimum content
- visit ID presence when saving
- SOAP section completeness before final save
- AI output structure before accepting it as a draft

Errors are returned as structured API responses with appropriate status codes.

## AI Integration Approach

### Design principles

The AI integration was designed with the following boundaries:

- AI calls happen only on the backend
- API keys are never exposed to the browser
- AI output is treated as a draft only
- clinician review is required before persistence as final documentation
- malformed AI output is rejected rather than trusted

### Supported modes

The implementation supports:

- `mock` AI mode for offline/demo operation
- `openai` mode for real API-backed generation
- automatic fallback from live OpenAI mode to deterministic mock mode if the provider is unavailable, rate-limited, or returns an error

This allows the prototype to run without blocking on external credentials while still supporting real AI integration where practical.

### Structured output handling

The AI response is requested in a structured format aligned to SOAP sections and then validated before use. If the model returns malformed or incomplete output, the backend raises an error and records an audit event for the failure path.

If live AI is configured but unavailable at runtime, the backend falls back to a deterministic mock draft and returns a clear warning to the UI so the workflow remains usable for demonstration while still making the fallback explicit.

## Security Measures Implemented

The assignment explicitly asked for MVP-level security judgment. The following controls were implemented:

### 1. Backend-only role enforcement for sensitive actions

Clinical actions are not authorized by frontend visibility alone. The backend checks role context before allowing AI generation, note save, or draft discard.

### 2. Unauthorized attempt logging

Sensitive denied actions are recorded in the audit log rather than silently rejected.

### 3. Data minimization by role

Non-clinical users do not receive the same patient payload as doctors. This reduces unnecessary exposure of clinical details.

### 4. Backend-only secret handling

AI credentials are loaded from environment variables and used only server-side.

### 5. Input validation

Basic validation prevents empty or clearly incomplete requests from being processed as valid clinical workflow actions.

### 6. Draft-versus-final separation

AI-generated content is never automatically treated as final documentation.

### 7. Controlled CORS configuration

The API restricts allowed frontend origin via configuration.

### 8. Audit logging of high-sensitivity actions

The system records important security and workflow events in persistence.

## Auditability

The audit log is designed to support simple traceability of sensitive activity.

### Event types currently recorded

- AI draft generated
- final note saved
- unauthorized access attempt
- AI generation failure
- note discarded

### Audit fields captured

- event ID
- timestamp
- event type
- patient ID
- visit ID
- user role
- success/failure outcome
- short description

This provides basic traceability suitable for the assignment and supports walkthrough discussion around security-sensitive workflows.

## Draft Versus Final Clinical Documentation

One of the most important product and safety boundaries in this assignment is the distinction between AI-generated content and clinician-authored final documentation.

This implementation makes that distinction explicit in three ways:

### 1. Data model separation

The system distinguishes between:

- AI draft objects
- finalized visit notes

### 2. UI workflow separation

The draft is displayed as editable content with clear warning language before save.

### 3. Save-path enforcement

Only reviewed and submitted content is persisted as final visit history.

This reduces the risk of AI output being implicitly treated as clinically complete without clinician review.

## Verification Completed

The implementation was verified through:

- successful full build of frontend and backend
- workspace endpoint validation
- unauthorized non-clinical action validation
- authorized doctor AI draft generation
- clinician-edited final note save
- visit history persistence verification
- audit trail persistence verification
- backend data-redaction verification for non-clinical role access

## Known Limitations

This is intentionally an MVP/prototype and not a production healthcare platform.

Current limitations include:

- single synthetic patient only
- mocked role context instead of real authentication
- lightweight JSON-file persistence instead of a hardened database
- no automated test suite in this submission
- no encryption-at-rest layer for persisted note data
- no production-grade monitoring, alerting, backups, or incident-response tooling
- no multi-user concurrency controls
- no multi-clinic or tenant isolation model

## Production Considerations

Before using real patient data, the following would need to be added or redesigned:

- real authentication and role-based access control
- strong patient-to-user access scoping
- encrypted storage and encrypted backups
- immutable or tamper-evident audit logging
- secret manager integration and rotation
- structured operational logging with PHI-safe redaction
- observability, monitoring, alerting, and incident response
- concurrency controls and note versioning
- legal, privacy, compliance, and clinical safety review
- tenant isolation if supporting multiple clinics

## Rationale for Technical Choices

### Why React + TypeScript

This provides a fast, maintainable frontend with clear component boundaries and good developer ergonomics for a timeboxed assignment.

### Why Node.js + Express + TypeScript

This allowed rapid delivery of a clean HTTP API with explicit control over middleware, authorization checks, and integration boundaries.

### Why JSON-file persistence

The assignment permits lightweight persistence, and JSON storage keeps the prototype simple, inspectable, and easy to demonstrate.

### Why backend-mediated AI

This is the correct trust boundary for secret handling and for controlling how AI output is validated before entering the workflow.

## Summary

This submission delivers a focused and working clinical-documentation workflow with:

- clean architecture
- clear backend authority
- practical role restrictions
- backend data minimization
- AI draft handling with clinician review
- persistent visit history
- basic auditability
- clear documentation of MVP versus production boundaries

It is designed to show strong engineering judgment within the assignment scope while staying honest about what would need to change before real-world clinical use.
