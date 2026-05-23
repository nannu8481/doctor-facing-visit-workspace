# Doctor Visit Workspace Assignment

A focused doctor-facing visit workspace built for the technical assignment brief.

This prototype is intentionally scoped to one predefined synthetic patient and one narrow workflow:

1. Review patient context
2. Paste a synthetic consultation transcript
3. Generate an AI-assisted SOAP draft
4. Edit the draft as a clinician
5. Save a clinician-finalized note
6. Review visit history
7. Record audit events for sensitive actions

## Tech stack

- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + TypeScript
- Persistence: JSON file storage
- AI integration: backend-only OpenAI API integration with a mock fallback

## Project structure

```text
apps/
  api/
    data/
    src/
      application/
      config/
      domain/
      infrastructure/
      presentation/
      setup/
  web/
    src/
      app/
      features/
      pages/
      services/
      styles/
      types/
```

## Architecture summary

### Backend

The backend is organized into explicit layers:

- `domain`: core models such as patient, SOAP note, audit event, and user role
- `application`: use cases and application-specific errors
- `infrastructure`: JSON-file persistence and AI providers
- `presentation`: Express routes, middleware, and controllers
- `setup`: dependency wiring

This keeps the assignment logic centered on use cases instead of embedding everything in routes.

### Frontend

The frontend is organized by features and product areas:

- patient context
- role selector
- transcript input
- SOAP draft editor
- visit history
- audit trail

The page coordinates API calls and local draft-editing state, while feature components stay presentation-focused.

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment files

Backend:

```bash
cp apps/api/.env.example apps/api/.env
```

Optional frontend env:

```bash
cp apps/web/.env.example apps/web/.env
```

### 3. Start the apps

In separate terminals:

```bash
npm run dev:api
npm run dev:web
```

Frontend default URL:

- `http://localhost:5173`

Backend default URL:

- `http://localhost:4000`

## Environment variables

Backend variables live in `apps/api/.env`:

- `PORT`: API port
- `CLIENT_ORIGIN`: allowed frontend origin
- `AI_PROVIDER`: `mock` or `openai`
- `OPENAI_API_KEY`: required when `AI_PROVIDER=openai`
- `OPENAI_MODEL`: OpenAI model name
- `OPENAI_API_BASE_URL`: defaults to OpenAI API base URL
- `STORE_FILE_PATH`: JSON persistence file path

Frontend variables live in `apps/web/.env`:

- `VITE_API_BASE_URL`: backend API base URL

## Assignment features

### Predefined synthetic patient

One synthetic patient record is hardcoded in the backend domain model and returned by the workspace endpoint.

### Backend role enforcement

The frontend role selector is only a demo input. Real enforcement happens in the backend via the `x-user-role` header and use-case checks.

Doctor can:

- generate AI SOAP drafts
- save final clinical notes
- discard drafts

Non-clinical user cannot:

- generate AI SOAP drafts
- save final clinical notes
- discard clinical drafts

Unauthorized attempts return `403` and are also written to the audit log.

In addition, workspace data is now minimized by role:

- `doctor` receives full patient context, visit history, and audit trail
- `non-clinical` receives only limited demographics plus a redaction notice
- sensitive clinical context is not merely hidden in the UI, it is withheld by the backend response itself

Relevant files:

- `apps/api/src/presentation/http/middleware/request-context.ts`
- `apps/api/src/application/use-cases/generate-soap-draft.ts`
- `apps/api/src/application/use-cases/save-final-note.ts`
- `apps/api/src/application/use-cases/discard-draft.ts`
- `apps/api/src/application/use-cases/get-workspace-data.ts`

### Audit logging

Audit events are stored in the same JSON persistence layer as visit notes.

Recorded events:

- `AI_DRAFT_GENERATED`
- `FINAL_NOTE_SAVED`
- `UNAUTHORIZED_ACCESS_ATTEMPT`
- `AI_GENERATION_FAILURE`
- `NOTE_DISCARDED`

Audit fields:

- `eventId`
- `timestamp`
- `eventType`
- `patientId`
- `visitId`
- `userRole`
- `successFailure`
- `shortDescription`

Relevant files:

- `apps/api/src/domain/models/audit.ts`
- `apps/api/src/application/services/audit-service.ts`
- `apps/api/src/infrastructure/persistence/json-audit-repository.ts`

### Draft versus final note handling

This distinction is intentionally explicit:

- AI generation returns a `SoapDraft`
- visit history persists only `FinalizedVisitNote`
- the frontend labels AI output as a draft and requires clinician review/editing before save
- saved visit history displays clinician-finalized notes only

The raw AI draft is not treated as final documentation by the backend data model.

Relevant files:

- `apps/api/src/domain/models/note.ts`
- `apps/web/src/features/draft/components/SoapDraftEditor.tsx`
- `apps/web/src/features/history/components/VisitHistoryPanel.tsx`

### AI integration

The AI call happens only in the backend.

- `AI_PROVIDER=mock` gives a deterministic local fallback so the assignment can run without an API key
- `AI_PROVIDER=openai` uses a real OpenAI backend call
- when `AI_PROVIDER=openai` is enabled, the backend now falls back to a deterministic mock draft if the live provider is unavailable or returns an error
- AI output is requested in structured JSON format and then validated before use
- malformed or missing responses surface as errors and trigger an audit event

Relevant file:

- `apps/api/src/infrastructure/ai/openai-draft-generator.ts`
- `apps/api/src/infrastructure/ai/resilient-draft-generator.ts`

## Persistence choice

I used JSON-file persistence because the assignment explicitly allows lightweight storage and the product scope is one patient plus visit history and audit events. This keeps the prototype easy to inspect during review while still persisting data across restarts.

Stored data file:

- `apps/api/data/store.json`

## API overview

### `GET /api/v1/workspace`

Returns:

- patient context
- saved visit history
- recent audit events

### `POST /api/v1/drafts/generate`

Body:

```json
{
  "transcript": "synthetic consultation transcript",
  "visitId": "optional-existing-visit-id"
}
```

### `POST /api/v1/notes`

Body:

```json
{
  "draftId": "optional-draft-id",
  "visitId": "visit-id",
  "transcript": "synthetic consultation transcript",
  "soap": {
    "subjective": "...",
    "objective": "...",
    "assessment": "...",
    "plan": "..."
  }
}
```

### `POST /api/v1/drafts/discard`

Body:

```json
{
  "draftId": "draft-id",
  "visitId": "visit-id"
}
```

## AI tool usage note

### 1. Which AI tools I used

- ChatGPT / Codex

### 2. What parts they helped with

- scaffolding and restructuring the monorepo
- generating initial backend and frontend boilerplate
- refining the folder structure into explicit layers and feature modules
- drafting README and security-notes content

### 3. What I manually reviewed, changed, or rejected

- reworked the starter scaffold into assignment-specific domain and use-case boundaries
- reviewed backend authorization placement to ensure it was enforced server-side
- adjusted the draft-versus-final note model so only finalized notes persist in visit history
- validated that audit events are emitted on both authorized and unauthorized paths
- reviewed the AI integration approach to keep the API key backend-only
- trimmed unused implementation ideas and avoided building unrelated clinic-management workflows

### 4. Any parts I am not fully confident about

- OpenAI model support details can evolve, so a different configured model may need adjustment if strict structured-output behavior changes
- JSON-file persistence is correct for the assignment but would need stronger concurrency and durability guarantees for a real deployment

## Verification completed

The following checks were run successfully:

- `npm run build`
- `GET /api/v1/workspace`
- unauthorized `POST /api/v1/drafts/generate` as `non-clinical` returned `403` and created an audit event
- authorized doctor draft generation
- clinician-edited final note save
- visit-history persistence after save
- audit-log persistence for draft generation and final note save

## Known limitations

- Single predefined synthetic patient only
- No authentication system beyond mocked role context
- No database transactions or concurrent-write protection beyond simple file writes
- No automated test suite in this timeboxed submission
- No production-grade secrets management, monitoring, backup, or incident tooling
- Mock AI is the default local mode unless OpenAI credentials are configured

## Submission checklist

- Source code
- README with setup instructions
- `.env.example` files
- architecture explanation
- backend role-enforcement explanation
- audit logging explanation
- draft-versus-final explanation
- AI-tool usage note
- `SECURITY_NOTES.md`
- known limitations
